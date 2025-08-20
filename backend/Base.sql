-- ============================================
-- SCRIPT D'INITIALISATION DATABASE POSTGRESQL
-- ============================================

-- 1. Connexion en tant que superuser postgres
-- psql -U postgres -h localhost

-- 2. Création de la base de données et utilisateur
CREATE DATABASE impotdb
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'fr_FR.UTF-8'
    LC_CTYPE = 'fr_FR.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- 3. Création de l'utilisateur
CREATE USER marolahy WITH
    LOGIN
    NOSUPERUSER
    INHERIT
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    ENCRYPTED PASSWORD 'Maro2025!';

-- 4. Attribution des privilèges
GRANT ALL PRIVILEGES ON DATABASE impotdb TO marolahy;

-- 5. Connexion à la base impotdb
\c impotdb

-- 6. Attribution des privilèges sur le schema public
GRANT ALL ON SCHEMA public TO marolahy;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO marolahy;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO marolahy;

-- 7. Privilèges pour les futures tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO marolahy;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO marolahy;

-- ============================================
-- TABLES CRÉÉES AUTOMATIQUEMENT PAR HIBERNATE
-- ============================================

-- Table users (créée automatiquement)
/*
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    nif VARCHAR(10) UNIQUE NOT NULL,
    telephone VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('USER', 'ADMIN')),
    enabled BOOLEAN DEFAULT FALSE,
    account_non_expired BOOLEAN DEFAULT TRUE,
    account_non_locked BOOLEAN DEFAULT TRUE,
    credentials_non_expired BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

-- Table verification_tokens (créée automatiquement)
/*
CREATE TABLE verification_tokens (
    id BIGSERIAL PRIMARY KEY,
    token VARCHAR(6) NOT NULL,
    email VARCHAR(255) NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('EMAIL_VERIFICATION', 'PASSWORD_RESET')),
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

-- ============================================
-- INDEX POUR OPTIMISATION
-- ============================================

-- Index sur les colonnes fréquemment utilisées
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_nif ON users(nif);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_enabled ON users(enabled);

CREATE INDEX IF NOT EXISTS idx_verification_tokens_token ON verification_tokens(token);
CREATE INDEX IF NOT EXISTS idx_verification_tokens_email ON verification_tokens(email);
CREATE INDEX IF NOT EXISTS idx_verification_tokens_expiry ON verification_tokens(expiry_date);
CREATE INDEX IF NOT EXISTS idx_verification_tokens_type ON verification_tokens(type);

-- ============================================
-- DONNÉES DE TEST
-- ============================================

-- Utilisateurs de test (à insérer après démarrage de l'application)
INSERT INTO users (nom, email, nif, telephone, password, role, enabled, created_at, updated_at) 
VALUES 
-- Mot de passe: Test123!
('Jean Baptiste RAKOTO', 'jean.rakoto@test.mg', '1234567891', '0321234568', '$2a$10$YourHashedPasswordHere', 'USER', true, NOW(), NOW()),
('Marie Claudine RASOA', 'marie.rasoa@test.mg', '1234567892', '0331234567', '$2a$10$YourHashedPasswordHere', 'USER', false, NOW(), NOW()),
('Pierre RANDRIA', 'pierre.randria@test.mg', '1234567893', '0341234566', '$2a$10$YourHashedPasswordHere', 'USER', true, NOW(), NOW()),
-- Admin de test - Mot de passe: Admin123!
('Admin RANAIVO', 'admin.test@impots.mg', '0987654321', '0321111111', '$2a$10$YourHashedPasswordHere', 'ADMIN', true, NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- FONCTIONS UTILITAIRES
-- ============================================

-- Fonction pour nettoyer les tokens expirés
CREATE OR REPLACE FUNCTION cleanup_expired_tokens()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM verification_tokens 
    WHERE expiry_date < NOW() - INTERVAL '1 hour';
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VUES UTILES POUR L'ADMINISTRATION
-- ============================================

-- Vue des statistiques utilisateurs
CREATE OR REPLACE VIEW user_stats AS
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN enabled = true THEN 1 END) as active_users,
    COUNT(CASE WHEN enabled = false THEN 1 END) as inactive_users,
    COUNT(CASE WHEN role = 'ADMIN' THEN 1 END) as admin_count,
    COUNT(CASE WHEN role = 'USER' THEN 1 END) as user_count,
    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_last_month
FROM users;

-- Vue des tokens actifs
CREATE OR REPLACE VIEW active_tokens AS
SELECT 
    t.*,
    u.nom,
    u.email as user_email
FROM verification_tokens t
LEFT JOIN users u ON t.email = u.email
WHERE t.used = false AND t.expiry_date > NOW();

-- ============================================
-- REQUÊTES UTILES POUR DEBUG
-- ============================================

-- Vérifier la connexion et les privilèges
SELECT current_user, current_database();

-- Lister toutes les tables
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Compter les utilisateurs par statut
SELECT role, enabled, COUNT(*) FROM users GROUP BY role, enabled;

-- Tokens non utilisés
SELECT type, COUNT(*) FROM verification_tokens WHERE used = false GROUP BY type;

-- Derniers utilisateurs créés
SELECT nom, email, created_at FROM users ORDER BY created_at DESC LIMIT 10;