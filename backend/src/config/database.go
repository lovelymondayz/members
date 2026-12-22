package config

import (
	"context"
	"fmt"
	"log"
	"net/url"
	"sort"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/migrations"
)

// DB is the shared connection pool.
var DB *pgxpool.Pool

// Connect opens a pgx pool (min 2, max 10 connections).
func Connect(cfg *Config) {
	dsn := fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=disable",
		url.QueryEscape(cfg.DBUser), url.QueryEscape(cfg.DBPass), cfg.DBHost, cfg.DBPort, cfg.DBName)

	pc, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		log.Fatalf("Invalid database config: %v", err)
	}
	pc.MinConns = 2
	pc.MaxConns = 10

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	DB, err = pgxpool.NewWithConfig(ctx, pc)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	if err := DB.Ping(ctx); err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}
	log.Println("Database connected")
}

// Migrate applies embedded *.up.sql files that are not yet recorded in schema_migrations.
func Migrate() {
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	if _, err := DB.Exec(ctx, `CREATE TABLE IF NOT EXISTS schema_migrations (
		version TEXT PRIMARY KEY,
		applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
	)`); err != nil {
		log.Fatalf("Migration bootstrap failed: %v", err)
	}

	entries, err := migrations.FS.ReadDir(".")
	if err != nil {
		log.Fatalf("Reading migrations failed: %v", err)
	}
	names := make([]string, 0, len(entries))
	for _, e := range entries {
		names = append(names, e.Name())
	}
	sort.Strings(names)

	for _, name := range names {
		var applied bool
		if err := DB.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM schema_migrations WHERE version = $1)`, name).Scan(&applied); err != nil {
			log.Fatalf("Migration check failed: %v", err)
		}
		if applied {
			continue
		}
		sqlText, err := migrations.FS.ReadFile(name)
		if err != nil {
			log.Fatalf("Reading %s failed: %v", name, err)
		}
		tx, err := DB.Begin(ctx)
		if err != nil {
			log.Fatalf("Migration %s: begin failed: %v", name, err)
		}
		if _, err := tx.Exec(ctx, string(sqlText)); err != nil {
			_ = tx.Rollback(ctx)
			log.Fatalf("Migration %s failed: %v", name, err)
		}
		if _, err := tx.Exec(ctx, `INSERT INTO schema_migrations (version) VALUES ($1)`, name); err != nil {
			_ = tx.Rollback(ctx)
			log.Fatalf("Migration %s: record failed: %v", name, err)
		}
		if err := tx.Commit(ctx); err != nil {
			log.Fatalf("Migration %s: commit failed: %v", name, err)
		}
		log.Printf("Migration applied: %s", name)
	}
}
