package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"server/app/middleware/session"
)

func HandleSession(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}

	db := r.Context().Value("database").(*sql.DB)

	var s struct {
		SessionID string `json:"user"`
	}
	if err := json.NewDecoder(r.Body).Decode(&s); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	res := struct {
		IsExpired bool `json:"is_expired"`
	}{
		IsExpired: true,
	}

	isExpired := session.CheckSession(db, s.SessionID)
	if !isExpired {
		res.IsExpired = false
	}
	json.NewEncoder(w).Encode(res)
}
