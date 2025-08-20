CREATE DATABASE impotdb;

CREATE TABLE test_entity (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255)
);


-- Se connecter en tant que postgres
CREATE DATABASE impotdb;
CREATE USER marolahy WITH ENCRYPTED PASSWORD 'Maro2025!';
GRANT ALL PRIVILEGES ON DATABASE impotdb TO marolahy;
GRANT ALL ON SCHEMA public TO marolahy;


-- Insérer des utilisateurs de test (après démarrage de l'application)
INSERT INTO users (nom, email, nif, telephone, password, role, enabled, created_at, updated_at) 
VALUES 
('Jean Rakoto', 'jean@test.mg', '1234567891', '0321234568', '$2a$10$encrypted_password', 'USER', true, NOW(), NOW()),
('Marie Rasoa', 'marie@test.mg', '1234567892', '0331234567', '$2a$10$encrypted_password', 'USER', false, NOW(), NOW());