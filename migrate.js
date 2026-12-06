import "dotenv/config";
import {query,pool} from "./db.js";
const schema=`
CREATE TABLE IF NOT EXISTS users(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), username VARCHAR(32) UNIQUE NOT NULL,
 email VARCHAR(254) UNIQUE NOT NULL, password_hash TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), display_name VARCHAR(32)
);
CREATE TABLE IF NOT EXISTS licenses(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), key_hash TEXT UNIQUE NOT NULL,
 user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 status VARCHAR(16) NOT NULL DEFAULT 'available' CHECK(status IN ('available','active','revoked','expired')),
 expires_at TIMESTAMPTZ, activated_at TIMESTAMPTZ, revoked_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS devices(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 device_hash TEXT NOT NULL, label VARCHAR(120), first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(user_id,device_hash)
);
CREATE INDEX IF NOT EXISTS licenses_user_idx ON licenses(user_id);
CREATE INDEX IF NOT EXISTS devices_user_idx ON devices(user_id);
`;
try{await query("CREATE EXTENSION IF NOT EXISTS pgcrypto");await query(schema);console.log("Migración completada");}
finally{await pool.end();}