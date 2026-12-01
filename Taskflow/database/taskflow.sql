
-- Projeto brecho
-- Banco de dados MySQL

-- Configurar caracteres
SET NAMES utf8mb4;

-- Apagar banco antigo, se existir
DROP DATABASE IF EXISTS taskflow;

-- Criar banco novo
CREATE DATABASE brecho
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Selecionar o banco
USE brecho;






-- ==================================================
-- PROJETO: BRECHO ONLINE


-- Configurar caracteres especiais
SET NAMES utf8mb4;

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS brecho
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Selecionar banco
USE brecho;


-- ==================================================
-- 1. TABELA CLIENTE
-- ==================================================:3

CREATE TABLE cliente (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(250) NOT NULL,
    email VARCHAR(250) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);


-- ==================================================
-- 2. TABELA ENDERECO
-- ==================================================*_-*

CREATE TABLE endereco (
    id_endereco INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    cep VARCHAR(150) NOT NULL,
    rua VARCHAR(150) NOT NULL,
    numero VARCHAR(50) NOT NULL,
    comple VARCHAR(150),
    cidade VARCHAR(150) NOT NULL,
    estado VARCHAR(50) NOT NULL,

    FOREIGN KEY (id_cliente)
    REFERENCES cliente(id_cliente)
);


-- ==================================================
-- 3. TABELA ADM
-- ================================================== :)

CREATE TABLE adm (
    id_adm INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(250) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);


-- ==================================================
-- 4. TABELA CATEGORIA
-- ==================================================-_-

CREATE TABLE categoria (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL
);


-- ==================================================
-- 5. TABELA PRODUTOS 

CREATE TABLE produtos (
    id_pro INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    id_adm INT NOT NULL,
    descricao VARCHAR(250) NOT NULL,
    tamanho VARCHAR(20) NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    quantidade INT NOT NULL,
    estado VARCHAR(20) NOT NULL,
    nome VARCHAR(150) NOT NULL,
    imagem VARCHAR(255) NULL,
    estilo VARCHAR(30) NULL,

    FOREIGN KEY (id_categoria)
    REFERENCES categoria(id_categoria),

    FOREIGN KEY (id_adm)
    REFERENCES adm(id_adm)
);


-- ==================================================
-- 6. TABELA PEDIDO
-- ==================================================;-;

CREATE TABLE pedido (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    data_pedi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    transportadora VARCHAR(50),
    data_envio DATETIME,
    codigo_rastreio VARCHAR(50),

    FOREIGN KEY (id_cliente)
    REFERENCES cliente(id_cliente)
);


-- ==================================================
-- 7. TABELA ITEM_PEDI
-- ==================================================;-; eu vey KSKS

CREATE TABLE item_pedi (
    id_item INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_pro INT NOT NULL,
    quantidade INT NOT NULL,
    preco_uni DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (id_pedido)
    REFERENCES pedido(id_pedido),

    FOREIGN KEY (id_pro)
    REFERENCES produtos(id_pro)
);


-- ==================================================
-- 8. TABELA STATUS
-- ==================================================

CREATE TABLE status (
    id_status INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    id_pedido INT NOT NULL,
    id_adm INT NOT NULL,
    data_status DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_pedido)
    REFERENCES pedido(id_pedido),

    FOREIGN KEY (id_adm)
    REFERENCES adm(id_adm)
);


-- ==================================================
-- FIMMMMMMMMMMMMMMMMMMMMMMMM DO BANCO DE DADOS
-- ==================================================





-- ==================================================
-- TESTES PARA VER SE OS DADOS VÃO CERTINHO, TÁ LIGADO 
-- ==================================================

USE brecho;

-- ==================================================
-- 1. CLIENTES
-- ==================================================

INSERT INTO cliente (nome, email, senha) VALUES
('Ana Carolina', 'ana@gmail.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'),
('João Pedro', 'joao@gmail.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'),
('Mariana Silva', 'mariana@gmail.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'),
('Lucas Oliveira', 'lucas@gmail.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'),
('Beatriz Santos', 'beatriz@gmail.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC');

-- ==================================================
-- 2. ENDERECOS
-- ==================================================

INSERT INTO endereco
(id_cliente, cep, rua, numero, comple, cidade, estado) VALUES
(1, '13231-000', 'Rua das Flores', '120', 'Casa', 'Campo Limpo Paulista', 'SP'),
(2, '13232-000', 'Rua São João', '45', 'Apartamento 12', 'Jundiaí', 'SP'),
(3, '13233-000', 'Avenida Brasil', '300', NULL, 'Várzea Paulista', 'SP'),
(4, '13234-000', 'Rua das Palmeiras', '78', 'Casa 2', 'Jundiaí', 'SP'),
(5, '13235-000', 'Rua Central', '210', 'Apartamento 5', 'Campo Limpo Paulista', 'SP');

-- ==================================================
-- 3. ADMINISTRADORES
-- ==================================================

INSERT INTO adm (nome, email, senha) VALUES
('Administrador Principal', 'admin@brecho.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'),
('Carlos Mendes', 'carlos@brecho.com', '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC');

-- ==================================================
-- 4. CATEGORIAS
-- ==================================================

INSERT INTO categoria (nome) VALUES
('Camisetas'),
('Calças'),
('Vestidos'),
('Jaquetas'),
('Saias'),
('Acessórios');

-- ==================================================
-- 5. PRODUTOS
-- ==================================================

INSERT INTO produtos
(id_categoria, id_adm, descricao, tamanho, preco, quantidade, estado, nome) VALUES
(1, 1, 'Camiseta básica de algodão', 'M', 29.90, 10, 'Usado', 'Camiseta Branca'),
(1, 1, 'Camiseta estampada em ótimo estado', 'G', 35.00, 5, 'Usado', 'Camiseta Estampada'),
(2, 1, 'Calça jeans azul', '40', 59.90, 8, 'Usado', 'Calça Jeans'),
(2, 2, 'Calça preta feminina', '38', 49.90, 4, 'Usado', 'Calça Preta'),
(3, 1, 'Vestido floral', 'M', 69.90, 3, 'Usado', 'Vestido Floral'),
(3, 2, 'Vestido vermelho elegante', 'P', 79.90, 2, 'Usado', 'Vestido Vermelho'),
(4, 1, 'Jaqueta jeans', 'G', 89.90, 4, 'Usado', 'Jaqueta Jeans'),
(4, 2, 'Jaqueta de couro sintético', 'M', 99.90, 2, 'Usado', 'Jaqueta Preta'),
(5, 1, 'Saia jeans curta', '38', 39.90, 6, 'Usado', 'Saia Jeans'),
(6, 2, 'Bolsa feminina pequena', 'Único', 45.00, 7, 'Usado', 'Bolsa Feminina');

-- ==================================================
-- 6. PEDIDOS
-- ==================================================

INSERT INTO pedido
(id_cliente, total, transportadora, data_envio, codigo_rastreio) VALUES
(1, 64.90, 'Correios', '2026-10-25 10:00:00', 'BR123456789'),
(2, 59.90, 'Jadlog', '2026-10-26 14:30:00', 'JD987654321'),
(3, 149.80, NULL, NULL, NULL),
(4, 99.90, 'Correios', '2026-10-28 09:00:00', 'BR456789123'),
(5, 84.90, NULL, NULL, NULL);

-- ==================================================
-- 7. ITENS DOS PEDIDOS
-- ==================================================

INSERT INTO item_pedi
(id_pedido, id_pro, quantidade, preco_uni) VALUES
(1, 1, 1, 29.90),
(1, 2, 1, 35.00),
(2, 3, 1, 59.90),
(3, 5, 1, 69.90),
(3, 10, 1, 45.00),
(3, 1, 1, 34.90),
(4, 8, 1, 99.90),
(5, 9, 1, 39.90),
(5, 10, 1, 45.00);

-- ==================================================
-- 8. STATUS DOS PEDIDOS
-- ==================================================

INSERT INTO status
(nome, id_pedido, id_adm, data_status) VALUES
('Enviado', 1, 1, '2026-10-25 10:00:00'),
('Enviado', 2, 2, '2026-10-26 14:30:00'),
('Aguardando pagamento', 3, 1, '2026-10-27 11:00:00'),
('Enviado', 4, 2, '2026-10-28 09:00:00'),
('Pagamento aprovado', 5, 1, '2026-10-29 15:00:00');

-- ===========================================
-- FIM DOS DADOS DE TESTE
-- ==================================================
   

-- ==================================================
-- TESXTE DE ERRO DE INSERSSAO DE ATRIBUTOS QUE NN EXISTEM
-- ==================================================

INSERT INTO lista_inexistente (id, nome)
VALUES
(1, 'Teste 1'),
(2, 'Teste 2'),
(3, 'Teste 3');
-- ==================================================
-- FIM DOS DADOS DE TESTE
-- ==================================