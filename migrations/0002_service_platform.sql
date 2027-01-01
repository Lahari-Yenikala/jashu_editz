-- jashu__editz Service Platform: Email Verification, Editing Orders & Private Order Files

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;

-- Ensure existing admin accounts remain verified
UPDATE users SET email_verified = TRUE, email_verified_at = NOW() WHERE role = 'admin' AND email_verified = FALSE;

CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_verif_user ON email_verification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_email_verif_hash ON email_verification_tokens(token_hash);

CREATE TABLE IF NOT EXISTS editing_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES pricing_plans(id) ON DELETE SET NULL,
    plan_name VARCHAR(100) NOT NULL,
    plan_price NUMERIC(12,2) NOT NULL DEFAULT 0,
    video_category VARCHAR(100) NOT NULL,
    project_title VARCHAR(200) NOT NULL,
    project_description TEXT,
    editing_instructions TEXT NOT NULL,
    reference_links TEXT,
    additional_requirements TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'Order Submitted',
    payment_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_editing_orders_user ON editing_orders(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS order_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES editing_orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    storage_key TEXT NOT NULL,
    storage_provider VARCHAR(30) NOT NULL DEFAULT 'local',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_files_order ON order_files(order_id);
CREATE INDEX IF NOT EXISTS idx_order_files_user ON order_files(user_id);

DROP TRIGGER IF EXISTS trg_editing_orders_updated_at ON editing_orders;
CREATE TRIGGER trg_editing_orders_updated_at BEFORE UPDATE ON editing_orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();
