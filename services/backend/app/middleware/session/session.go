package session

import (
	"database/sql"
	"log"
	"server/app/middleware"
	"server/db/models"
	"time"

	"github.com/gofrs/uuid"
)

// func GetUserByEmail(db *sql.DB, email, uuid string) (*models.User, error) {
func GetUserByUUID(db *sql.DB, uuid string) (*models.User, error) {
	user := &models.User{}
	err := db.QueryRow("SELECT uuid, email, password, first_name, last_name, date_of_birth, status, nickname, about FROM users WHERE uuid=?", uuid).Scan(
		&user.UUID,
		&user.Email,
		&user.Password,
		&user.FirstName,
		&user.LastName,
		&user.DateOfBirth,
		&user.Status,
		&user.Nickname,
		&user.About,
	)
	if err != nil {
		return nil, err
	}
	return user, nil
}

func GetUserStatus(db *sql.DB, user string) bool {
	var status string
	err := db.QueryRow("SELECT status FROM users WHERE uuid = ?", user).Scan(&status)
	if err != nil {
		log.Fatalln(err)
	}
	return status == "private"
}

func GetPending(db *sql.DB, user, follower string) bool {
	var pending int
	err := db.QueryRow("SELECT pending FROM followers WHERE user_uuid = ? AND follower_uuid = ?", user, follower).Scan(&pending)
	if err != nil {
		log.Fatalln(err)
	}
	return pending == 1
}

func SetFollowers(db *sql.DB, follow string, follower *models.Follower) (*models.Follower, error) {
	avatar := middleware.GetAvatar(db, follow)

	rows, err := db.Query("SELECT first_name, last_name from users WHERE uuid = ?", follow)
	if err != nil {
		return nil, err
	}

	for rows.Next() {
		rows.Scan(
			&follower.FirstName,
			&follower.LastName,
		)
	}
	follower.UUID = follow
	follower.Avatar = avatar
	return follower, nil
}

func ClearSessions(db *sql.DB, user string) {
	_, err := db.Exec("DELETE FROM sessions WHERE uuid = ?", user)
	if err != nil {
		log.Fatalln(err)
	}
}

func CreateSession(db *sql.DB, user *models.User) {

	ClearSessions(db, user.UUID)

	session := &models.Session{}
	session.UUID = user.UUID
	token, _ := uuid.NewV4()
	session.Token = token.String()
	session.EndLife = time.Now().Add(30 * time.Minute)
	_, err := db.Exec("INSERT INTO sessions (uuid, token, end_life) VALUES (?, ?, ?)", session.UUID, session.Token, session.EndLife)
	if err != nil {
		log.Fatalln(err)
	}
}

func CheckSession(db *sql.DB, s string) bool {
	var session models.Session
	err := db.QueryRow("SELECT uuid, token, end_life FROM sessions WHERE uuid = ?", s).Scan(
		&session.UUID,
		&session.Token,
		&session.EndLife,
	)
	if err != nil {
		return false
	}
	if session.EndLife.Before(time.Now()) {
		return true
	}
	return false
}
