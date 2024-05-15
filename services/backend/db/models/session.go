package models

import "time"

type Session struct {
	UUID    string    `json:"uuid"`
	Token   string    `json:"token"`
	EndLife time.Time `json:"end_life"`
}
