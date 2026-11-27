-- Migration: Make whatsapp_id nullable in users table
-- This allows the provider-neutral identity model to work

-- Remove NOT NULL constraint from whatsapp_id
ALTER TABLE users ALTER COLUMN whatsapp_id DROP NOT NULL;
