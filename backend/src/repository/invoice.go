package repository

import (
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
)

type InvoiceRepository struct {
	db *pgxpool.Pool
}

func NewInvoiceRepository() *InvoiceRepository {
	return &InvoiceRepository{db: config.DB}
}

const invoiceCols = `i.invoice_id, i.store_id, i.member_id, i.invoice_number, i.amount::float8,
	COALESCE(i.description, ''), COALESCE(i.status, 'draft'), i.due_date, i.created_at, i.updated_at`

const invoiceRelCols = invoiceCols + `, COALESCE(u.name, ''), COALESCE(m.member_code, '')`

const invoiceJoin = ` FROM invoices i
	LEFT JOIN members m ON m.member_id = i.member_id AND m.deleted_at IS NULL
	LEFT JOIN users u ON u.user_id = m.user_id AND u.deleted_at IS NULL`

func scanInvoice(row pgx.Row) (*models.Invoice, error) {
	var inv models.Invoice
	err := row.Scan(&inv.InvoiceID, &inv.StoreID, &inv.MemberID, &inv.InvoiceNumber, &inv.Amount,
		&inv.Description, &inv.Status, &inv.DueDate, &inv.CreatedAt, &inv.UpdatedAt,
		&inv.MemberName, &inv.MemberCode)
	return &inv, err
}

func (r *InvoiceRepository) list(where, order string, args ...any) ([]models.Invoice, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	rows, err := r.db.Query(ctx, `SELECT `+invoiceRelCols+invoiceJoin+where+` ORDER BY `+order, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	invoices := []models.Invoice{}
	for rows.Next() {
		inv, err := scanInvoice(rows)
		if err != nil {
			return nil, err
		}
		invoices = append(invoices, *inv)
	}
	return invoices, rows.Err()
}

func (r *InvoiceRepository) FindByStoreID(storeID string) ([]models.Invoice, error) {
	return r.list(" WHERE i.store_id = $1", "i.created_at DESC", storeID)
}

func (r *InvoiceRepository) FindByMemberID(memberID string) ([]models.Invoice, error) {
	return r.list(" WHERE i.member_id = $1", "i.created_at DESC", memberID)
}

func (r *InvoiceRepository) FindAll() ([]models.Invoice, error) {
	return r.list("", "i.created_at DESC")
}

func (r *InvoiceRepository) FindByID(id string) (*models.Invoice, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	inv, err := scanInvoice(r.db.QueryRow(ctx, `SELECT `+invoiceRelCols+invoiceJoin+` WHERE i.invoice_id = $1`, id))
	if err != nil {
		return inv, err
	}
	payments, err := NewPaymentRepository().FindByInvoiceID(id)
	if err != nil {
		return inv, err
	}
	inv.Payments = payments
	return inv, nil
}

func (r *InvoiceRepository) Create(invoice *models.Invoice) error {
	ctx, cancel := dbCtx()
	defer cancel()
	if invoice.Status == "" {
		invoice.Status = models.InvoiceDraft
	}
	return r.db.QueryRow(ctx,
		`INSERT INTO invoices (store_id, member_id, invoice_number, amount, description, status, due_date, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		 RETURNING invoice_id, created_at, updated_at`,
		invoice.StoreID, invoice.MemberID, invoice.InvoiceNumber, invoice.Amount, invoice.Description,
		string(invoice.Status), invoice.DueDate,
	).Scan(&invoice.InvoiceID, &invoice.CreatedAt, &invoice.UpdatedAt)
}

func (r *InvoiceRepository) Update(invoice *models.Invoice) error {
	ctx, cancel := dbCtx()
	defer cancel()
	return r.db.QueryRow(ctx,
		`UPDATE invoices SET store_id = $2, member_id = $3, invoice_number = $4, amount = $5,
		        description = $6, status = $7, due_date = $8, updated_at = NOW()
		 WHERE invoice_id = $1 RETURNING updated_at`,
		invoice.InvoiceID, invoice.StoreID, invoice.MemberID, invoice.InvoiceNumber, invoice.Amount,
		invoice.Description, string(invoice.Status), invoice.DueDate,
	).Scan(&invoice.UpdatedAt)
}

func (r *InvoiceRepository) Delete(id string) error {
	ctx, cancel := dbCtx()
	defer cancel()
	_, err := r.db.Exec(ctx, `DELETE FROM invoices WHERE invoice_id = $1`, id)
	return err
}

func (r *InvoiceRepository) GenerateInvoiceNumber(storeID string) string {
	ctx, cancel := dbCtx()
	defer cancel()
	var count int64
	_ = r.db.QueryRow(ctx, `SELECT COUNT(*) FROM invoices WHERE store_id = $1`, storeID).Scan(&count)
	return generateInvoiceNumber(storeID, count+1)
}

func generateInvoiceNumber(storeID string, seq int64) string {
	// Format: INV-{last4 of storeID}-{sequence, zero-padded to 4 digits}
	if len(storeID) > 4 {
		storeID = storeID[len(storeID)-4:]
	}
	return fmt.Sprintf("INV-%s-%04d", storeID, seq%10000)
}
