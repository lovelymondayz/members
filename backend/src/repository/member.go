package repository

import (
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
)

type MemberRepository struct {
	db *pgxpool.Pool
}

func NewMemberRepository() *MemberRepository {
	return &MemberRepository{db: config.DB}
}

const memberBaseCols = `m.member_id, m.store_id, m.user_id, m.member_code, COALESCE(m.tier, 'standard'),
	m.joined_at, m.created_at, m.updated_at`

// memberRelCols/memberJoin attach user and store display data in one query.
const memberRelCols = memberBaseCols + `, COALESCE(u.name, ''), COALESCE(s.name, ''), COALESCE(s.card_color_hex, '')`

const memberJoin = ` FROM members m
	LEFT JOIN users u ON u.user_id = m.user_id AND u.deleted_at IS NULL
	LEFT JOIN stores s ON s.store_id = m.store_id`

func scanMember(row pgx.Row) (*models.Member, error) {
	var m models.Member
	err := row.Scan(&m.MemberID, &m.StoreID, &m.UserID, &m.MemberCode, &m.Tier, &m.JoinedAt,
		&m.CreatedAt, &m.UpdatedAt, &m.UserName, &m.StoreName, &m.StoreCardColor)
	return &m, err
}

func (r *MemberRepository) list(where string, order string, args ...any) ([]models.Member, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	rows, err := r.db.Query(ctx,
		`SELECT `+memberRelCols+memberJoin+` WHERE m.deleted_at IS NULL`+where+` ORDER BY `+order, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	members := []models.Member{}
	for rows.Next() {
		m, err := scanMember(rows)
		if err != nil {
			return nil, err
		}
		members = append(members, *m)
	}
	return members, rows.Err()
}

func (r *MemberRepository) FindByStoreID(storeID string) ([]models.Member, error) {
	return r.list(" AND m.store_id = $1", "m.created_at", storeID)
}

func (r *MemberRepository) FindAll() ([]models.Member, error) {
	return r.list("", "m.created_at DESC")
}

func (r *MemberRepository) FindByID(id string) (*models.Member, error) {
	return r.FindByIDWithRelations(id)
}

func (r *MemberRepository) FindByIDWithRelations(id string) (*models.Member, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	return scanMember(r.db.QueryRow(ctx,
		`SELECT `+memberRelCols+memberJoin+` WHERE m.member_id = $1 AND m.deleted_at IS NULL`, id))
}

func (r *MemberRepository) Create(member *models.Member) error {
	ctx, cancel := dbCtx()
	defer cancel()
	member.Tier = orDefault(member.Tier, "standard")
	return r.db.QueryRow(ctx,
		`INSERT INTO members (store_id, user_id, member_code, tier, joined_at, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
		 RETURNING member_id, created_at, updated_at`,
		member.StoreID, member.UserID, member.MemberCode, member.Tier, member.JoinedAt,
	).Scan(&member.MemberID, &member.CreatedAt, &member.UpdatedAt)
}

func (r *MemberRepository) Update(member *models.Member) error {
	ctx, cancel := dbCtx()
	defer cancel()
	return r.db.QueryRow(ctx,
		`UPDATE members SET store_id = $2, user_id = $3, member_code = $4, tier = $5,
		        joined_at = $6, updated_at = NOW()
		 WHERE member_id = $1 AND deleted_at IS NULL RETURNING updated_at`,
		member.MemberID, member.StoreID, member.UserID, member.MemberCode, member.Tier, member.JoinedAt,
	).Scan(&member.UpdatedAt)
}

// Delete soft-deletes a member.
func (r *MemberRepository) Delete(id string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := r.db.Exec(ctx, `UPDATE members SET deleted_at = NOW() WHERE member_id = $1 AND deleted_at IS NULL`, id)
	return err
}
