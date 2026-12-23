-- Run this first while connected to the MySQL server (the selected database may be `mysql`).
-- This creates the application database only; it does not alter or delete existing databases.
CREATE DATABASE IF NOT EXISTS sportstore_v2
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sportstore_v2;

-- Then run 001-initial-schema.sql to create any missing SportStore tables.
