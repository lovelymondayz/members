package repository

import (
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
)

type UserRepository struct {
	db *pgxpool.Pool
}

func NewUserRepository() *UserRepository {
	return &UserRepository{db: config.DB}
}

const userCols = `user_id, role_id, email, COALESCE(password, ''), google_id, name,
	COALESCE(avatar_url, ''), COALESCE(is_active, TRUE), created_at, updated_at`

func scanUser(row pgx.Row) (*models.User, error) {
	var u models.User
	err := row.Scan(&u.UserID, &u.RoleID, &u.Email, &u.Password, &u.GoogleID, &u.Name,
		&u.AvatarURL, &u.IsActive, &u.CreatedAt, &u.UpdatedAt)
	return &u, err
}

func (r *UserRepository) findOne(where string, arg any) (*models.User, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	return scanUser(r.db.QueryRow(ctx,
		`SELECT `+userCols+` FROM users WHERE `+where+` AND deleted_at IS NULL LIMIT 1`, arg))
}

func (r *UserRepository) FindByEmail(email string) (*models.User, error) {
	return r.findOne("email = $1", email)
}

func (r *UserRepository) FindByID(id string) (*models.User, error) {
	return r.findOne("user_id = $1", id)
}

func (r *UserRepository) FindByGoogleID(googleID string) (*models.User, error) {
	return r.findOne("google_id = $1", googleID)
}

func (r *UserRepository) Create(user *models.User) error {
	ctx, cancel := dbCtx()
	defer cancel()
	user.IsActive = true
	return r.db.QueryRow(ctx,
		`INSERT INTO users (role_id, email, password, google_id, name, avatar_url, is_active, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		 RETURNING user_id, created_at, updated_at`,
		user.RoleID, user.Email, user.Password, user.GoogleID, user.Name, user.AvatarURL, user.IsActive,
	).Scan(&user.UserID, &user.CreatedAt, &user.UpdatedAt)
}

func (r *UserRepository) Update(user *models.User) error {
	ctx, cancel := dbCtx()
	defer cancel()
	return r.db.QueryRow(ctx,
		`UPDATE users SET role_id = $2, email = $3, password = $4, google_id = $5, name = $6,
		        avatar_url = $7, is_active = $8, updated_at = NOW()
		 WHERE user_id = $1 AND deleted_at IS NULL
		 RETURNING updated_at`,
		user.UserID, user.RoleID, user.Email, user.Password, user.GoogleID, user.Name, user.AvatarURL, user.IsActive,
	).Scan(&user.UpdatedAt)
}

// Delete soft-deletes a user.
func (r *UserRepository) Delete(id string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := r.db.Exec(ctx, `UPDATE users SET deleted_at = NOW() WHERE user_id = $1 AND deleted_at IS NULL`, id)
	return err
}

func (r *UserRepository) FindByRole(roleID uint) ([]models.User, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	rows, err := r.db.Query(ctx,
		`SELECT `+userCols+` FROM users WHERE role_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC`, roleID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	users := []models.User{}
	for rows.Next() {
		u, err := scanUser(rows)
		if err != nil {
			return nil, err
		}
		users = append(users, *u)
	}
	return users, rows.Err()
}

// CountAll returns the number of non-deleted users.
func (r *UserRepository) CountAll() (int64, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	var n int64
	err := r.db.QueryRow(ctx, `SELECT COUNT(*) FROM users WHERE deleted_at IS NULL`).Scan(&n)
	return n, err
}

// EnsureRole inserts a role if missing.
func (r *UserRepository) EnsureRole(role models.Role) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := r.db.Exec(ctx,
		`INSERT INTO roles (role_id, name, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())
		 ON CONFLICT (role_id) DO NOTHING`, role.RoleID, role.Name)
	return err
}
