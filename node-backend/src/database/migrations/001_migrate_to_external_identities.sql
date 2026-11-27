-- Migration: Migrate existing WhatsApp users to external_identities table
-- This migration is non-destructive and preserves all existing data

-- Step 1: Create the external_identities table if it doesn't exist
CREATE TABLE IF NOT EXISTS external_identities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    provider VARCHAR(50) NOT NULL,
    external_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_external_identity_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_provider_external_id
        UNIQUE (provider, external_id),

    CONSTRAINT chk_provider
        CHECK (provider IN ('whatsapp', 'telegram'))
);

-- Step 2: Migrate existing WhatsApp users to external_identities
-- This inserts a row for each user that has a whatsapp_id
INSERT INTO external_identities (user_id, provider, external_id, created_at)
SELECT 
    id, 
    'whatsapp', 
    whatsapp_id, 
    created_at
FROM users
WHERE whatsapp_id IS NOT NULL
ON CONFLICT (provider, external_id) DO NOTHING;

-- Step 3: Verify the migration
-- This query should show the number of migrated users
-- SELECT COUNT(*) as migrated_users FROM external_identities WHERE provider = 'whatsapp';

-- Note: The whatsapp_id column in the users table is kept for now
-- to maintain backward compatibility. It can be removed in a future migration
-- after confirming the new system works correctly.
