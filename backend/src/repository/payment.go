package repository

import (
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/lovelymondayz/members/backend/src/config"
	"github.com/lovelymondayz/members/backend/src/models"
)

type PaymentRepository struct {
	db *pgxpool.Pool
}

func NewPaymentRepository() *PaymentRepository {
	return &PaymentRepository{db: config.DB}
}

// payments.invoice_id is stored as TEXT, so it is cast on the way in and out.
const paymentCols = `p.payment_id, p.invoice_id::uuid, p.amount::float8, COALESCE(p.method, 'manual'),
	COALESCE(p.reference, ''), COALESCE(p.note, ''), p.paid_at, p.created_at`

func scanPayment(row pgx.Row) (models.Payment, error) {
	var p models.Payment
	err := row.Scan(&p.PaymentID, &p.InvoiceID, &p.Amount, &p.Method, &p.Reference, &p.Note, &p.PaidAt, &p.CreatedAt)
	return p, err
}

func (r *PaymentRepository) query(sql string, args ...any) ([]models.Payment, error) {
	ctx, cancel := dbCtx()
	defer cancel()
	rows, err := r.db.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	payments := []models.Payment{}
	for rows.Next() {
		p, err := scanPayment(rows)
		if err != nil {
			return nil, err
		}
		payments = append(payments, p)
	}
	return payments, rows.Err()
}

func (r *PaymentRepository) Create(payment *models.Payment) error {
	ctx, cancel := dbCtx()
	defer cancel()
	payment.Method = orDefault(payment.Method, "manual")
	return r.db.QueryRow(ctx,
		`INSERT INTO payments (invoice_id, amount, method, reference, note, paid_at, created_at)
		 VALUES ($1::text, $2, $3, $4, $5, $6, NOW())
		 RETURNING payment_id, created_at`,
		payment.InvoiceID.String(), payment.Amount, payment.Method, payment.Reference, payment.Note, payment.PaidAt,
	).Scan(&payment.PaymentID, &payment.CreatedAt)
}

func (r *PaymentRepository) FindByInvoiceID(invoiceID string) ([]models.Payment, error) {
	return r.query(`SELECT `+paymentCols+` FROM payments p WHERE p.invoice_id = $1 ORDER BY p.paid_at DESC`, invoiceID)
}

func (r *PaymentRepository) FindByStoreID(storeID string) ([]models.Payment, error) {
	return r.query(`SELECT `+paymentCols+` FROM payments p
		JOIN invoices i ON p.invoice_id = i.invoice_id::text
		WHERE i.store_id = $1 ORDER BY p.paid_at DESC`, storeID)
}
