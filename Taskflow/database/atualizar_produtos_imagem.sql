-- Execute uma vez em bancos ja existentes.
-- O campo guarda o caminho/URL da imagem; o arquivo fica em public/.
-- Nao execute depois de importar taskflow.sql atualizado.
USE brecho;

ALTER TABLE produtos
    ADD COLUMN imagem VARCHAR(255) NULL,
    ADD COLUMN estilo VARCHAR(30) NULL;
