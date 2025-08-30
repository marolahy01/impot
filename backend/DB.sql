CREATE DATABASE impotdb;
CREATE TABLE users (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    nom VARCHAR(255),
    prenoms VARCHAR(255),
    nif VARCHAR(50) UNIQUE,
    cin VARCHAR(50) UNIQUE,
    email VARCHAR(255) UNIQUE,
    telephone VARCHAR(20),
    region VARCHAR(100),
    district VARCHAR(100),
    password VARCHAR(255) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    token VARCHAR(255)
);
INSERT INTO users (nom, prenoms, nif, cin, email, telephone, region, district, password, is_admin)
VALUES ('Admin', 'Test', '1234567890', '0987654321', 'admin@test.com', '123456789', 'Analamanga', 'Antananarivo', '$2a$10$YOUR_HASHED_PASSWORD', TRUE),
       ('User', 'Test', '1234567891', '0987654322', 'user@test.com', '987654321', 'Analamanga', 'Antananarivo', '$2a$10$YOUR_HASHED_PASSWORD', FALSE);