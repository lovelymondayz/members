package models

import (
	"time"

	"github.com/google/uuid"
)

// ─── Roles ──────────────────────────────────────────────

type Role struct {
	RoleID    uint      `json:"role_id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (Role) TableName() string { return "roles" }

const (
	RoleSuperAdmin = "super_admin"
	RoleAdmin      = "admin"
	RoleMember     = "member"
)

// ─── Users ──────────────────────────────────────────────

type User struct {
	UserID    uuid.UUID  `json:"user_id"`
	RoleID    uint       `json:"role_id"`
	Email     string     `json:"email"`
	Password  string     `json:"-"`
	GoogleID  *string    `json:"google_id,omitempty"`
	Name      string     `json:"name"`
	AvatarURL string     `json:"avatar_url,omitempty"`
	IsActive  bool       `json:"is_active"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
	DeletedAt *time.Time `json:"-"`
}

// Role is loaded separately to avoid circular FK dependency

func (User) TableName() string { return "users" }

// ─── Stores ─────────────────────────────────────────────

type Store struct {
	StoreID      uuid.UUID `json:"store_id"`
	AdminID      uuid.UUID `json:"admin_id"`
	Name         string    `json:"name"`
	LogoURL      string    `json:"logo_url,omitempty"`
	Address      string    `json:"address,omitempty"`
	Phone        string    `json:"phone,omitempty"`
	CardColorHex string    `json:"card_color_hex"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// Admin is loaded separately

func (Store) TableName() string { return "stores" }

// ─── Members ────────────────────────────────────────────

type Member struct {
	MemberID       uuid.UUID  `json:"member_id"`
	StoreID        uuid.UUID  `json:"store_id"`
	UserID         *uuid.UUID `json:"user_id,omitempty"`
	MemberCode     string     `json:"member_code"`
	Tier           string     `json:"tier"`
	JoinedAt       *time.Time `json:"joined_at,omitempty"`
	UserName       string     `json:"user_name,omitempty"`
	StoreName      string     `json:"store_name,omitempty"`
	StoreCardColor string     `json:"store_card_color,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
	DeletedAt      *time.Time `json:"-"`
}

func (Member) TableName() string { return "members" }

// ─── Invoices ───────────────────────────────────────────

type InvoiceStatus string

const (
	InvoiceDraft     InvoiceStatus = "draft"
	InvoiceSent      InvoiceStatus = "sent"
	InvoicePaid      InvoiceStatus = "paid"
	InvoiceOverdue   InvoiceStatus = "overdue"
	InvoiceCancelled InvoiceStatus = "cancelled"
)

type Invoice struct {
	InvoiceID     uuid.UUID     `json:"invoice_id"`
	StoreID       uuid.UUID     `json:"store_id"`
	MemberID      uuid.UUID     `json:"member_id"`
	InvoiceNumber string        `json:"invoice_number"`
	Amount        float64       `json:"amount"`
	Description   string        `json:"description,omitempty"`
	Status        InvoiceStatus `json:"status"`
	DueDate       *time.Time    `json:"due_date,omitempty"`
	MemberName    string        `json:"member_name,omitempty"`
	MemberCode    string        `json:"member_code,omitempty"`
	Payments      []Payment     `json:"payments,omitempty"`
	CreatedAt     time.Time     `json:"created_at"`
	UpdatedAt     time.Time     `json:"updated_at"`
}

func (Invoice) TableName() string { return "invoices" }

// ─── Payments ───────────────────────────────────────────

type Payment struct {
	PaymentID uuid.UUID `json:"payment_id"`
	InvoiceID uuid.UUID `json:"invoice_id"`
	Amount    float64   `json:"amount"`
	Method    string    `json:"method"`
	Reference string    `json:"reference,omitempty"`
	Note      string    `json:"note,omitempty"`
	PaidAt    time.Time `json:"paid_at"`
	CreatedAt time.Time `json:"created_at"`
}

func (Payment) TableName() string { return "payments" }
