package repository

import (
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
)

type StoreRepository struct {
	db *pgxpool.Pool
}

func NewStoreRepository() *StoreRepository {
	return &StoreRepository{db: config.DB}
}

const storeCols = `store_id, admin_id, name, COALESCE(logo_url, ''), COALESCE(address, ''),
	COALESCE(phone, ''), COALESCE(card_color_hex, '#1E40AF'), created_at, updated_at`

func scanStore(row pgx.Row) (*models.Store, error) {
	var s models.Store
	err := row.Scan(&s.StoreID, &s.AdminID, &s.Name, &s.LogoURL, &s.Address, &s.Phone,
		&s.CardColorHex, &s.CreatedAt, &s.UpdatedAt)
	return &s, err
}

func (r *StoreRepository) FindByAdminID(adminID string) (*models.Store, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	return scanStore(r.db.QueryRow(ctx, `SELECT `+storeCols+` FROM stores WHERE admin_id = $1 LIMIT 1`, adminID))
}

func (r *StoreRepository) FindByID(id string) (*models.Store, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	return scanStore(r.db.QueryRow(ctx, `SELECT `+storeCols+` FROM stores WHERE store_id = $1`, id))
}

func (r *StoreRepository) FindAll() ([]models.Store, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	rows, err := r.db.Query(ctx, `SELECT `+storeCols+` FROM stores ORDER BY created_at DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	stores := []models.Store{}
	for rows.Next() {
		s, err := scanStore(rows)
		if err != nil {
			return nil, err
		}
		stores = append(stores, *s)
	}
	return stores, rows.Err()
}

func (r *StoreRepository) Create(store *models.Store) error {
	ctx, cancel := dbCtx()
	defer cancel()
	store.CardColorHex = orDefault(store.CardColorHex, "#1E40AF")
	return r.db.QueryRow(ctx,
		`INSERT INTO stores (admin_id, name, logo_url, address, phone, card_color_hex, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
		 RETURNING store_id, created_at, updated_at`,
		store.AdminID, store.Name, store.LogoURL, store.Address, store.Phone, store.CardColorHex,
	).Scan(&store.StoreID, &store.CreatedAt, &store.UpdatedAt)
}

func (r *StoreRepository) Update(store *models.Store) error {
	ctx, cancel := dbCtx()
	defer cancel()
	return r.db.QueryRow(ctx,
		`UPDATE stores SET admin_id = $2, name = $3, logo_url = $4, address = $5, phone = $6,
		        card_color_hex = $7, updated_at = NOW()
		 WHERE store_id = $1 RETURNING updated_at`,
		store.StoreID, store.AdminID, store.Name, store.LogoURL, store.Address, store.Phone, store.CardColorHex,
	).Scan(&store.UpdatedAt)
}

// Delete removes a store with its invoices (hard) and members (soft), atomically.
func (r *StoreRepository) Delete(id string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()
	if _, err := tx.Exec(ctx, `DELETE FROM invoices WHERE store_id = $1`, id); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE members SET deleted_at = NOW() WHERE store_id = $1 AND deleted_at IS NULL`, id); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM stores WHERE store_id = $1`, id); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// DeleteByAdminID removes the store owned by an admin.
func (r *StoreRepository) DeleteByAdminID(adminID string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := r.db.Exec(ctx, `DELETE FROM stores WHERE admin_id = $1`, adminID)
	return err
}

// Stats returns platform-wide totals.
func (r *StoreRepository) Stats() (stores, members int64, revenue float64, err error) {
	ctx, cancel := dbCtx()
	defer cancel()
	err = r.db.QueryRow(ctx,
		`SELECT (SELECT COUNT(*) FROM stores),
		        (SELECT COUNT(*) FROM members WHERE deleted_at IS NULL),
		        (SELECT COALESCE(SUM(amount), 0)::float8 FROM payments)`,
	).Scan(&stores, &members, &revenue)
	return
}
