CREATE TABLE IF NOT EXISTS roles (
    role_id    BIGSERIAL PRIMARY KEY,
    name       VARCHAR(50) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS users (
    user_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id    BIGINT NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255),
    google_id  VARCHAR(255) UNIQUE,
    name       VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255),
    is_active  BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_users_role_id ON users (role_id);
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users (deleted_at);

CREATE TABLE IF NOT EXISTS stores (
    store_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id       UUID NOT NULL UNIQUE,
    name           VARCHAR(255) NOT NULL,
    logo_url       VARCHAR(255),
    address        TEXT,
    phone          VARCHAR(50),
    card_color_hex VARCHAR(7) DEFAULT '#1E40AF',
    created_at     TIMESTAMPTZ,
    updated_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_stores_admin_id ON stores (admin_id);

CREATE TABLE IF NOT EXISTS members (
    member_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id    UUID NOT NULL,
    user_id     UUID UNIQUE,
    member_code VARCHAR(50) NOT NULL UNIQUE,
    tier        VARCHAR(50) DEFAULT 'standard',
    joined_at   TIMESTAMPTZ,
    created_at  TIMESTAMPTZ,
    updated_at  TIMESTAMPTZ,
    deleted_at  TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_members_store_id ON members (store_id);
CREATE INDEX IF NOT EXISTS idx_members_user_id ON members (user_id);
CREATE INDEX IF NOT EXISTS idx_members_deleted_at ON members (deleted_at);

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id       UUID NOT NULL,
    member_id      UUID NOT NULL,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    amount         NUMERIC(12,2) NOT NULL,
    description    TEXT,
    status         VARCHAR(20) DEFAULT 'draft',
    due_date       TIMESTAMPTZ,
    created_at     TIMESTAMPTZ,
    updated_at     TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_invoices_store_id ON invoices (store_id);
CREATE INDEX IF NOT EXISTS idx_invoices_member_id ON invoices (member_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices (status);

CREATE TABLE IF NOT EXISTS payments (
    payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id TEXT NOT NULL,
    amount     NUMERIC(12,2) NOT NULL,
    method     VARCHAR(50) DEFAULT 'manual',
    reference  VARCHAR(255),
    note       TEXT,
    paid_at    TIMESTAMPTZ,
    created_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON payments (invoice_id);
