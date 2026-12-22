package repository

import (
	"context"
	"time"
)

const queryTimeout = 10 * time.Second

func dbCtx() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), queryTimeout)
}

func orDefault(v, def string) string {
	if v == "" {
		return def
	}
	return v
}
