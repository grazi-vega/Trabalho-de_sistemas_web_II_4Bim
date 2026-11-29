
-- ==================================================
-- 1. TODOS OS PRODUTOS COM O NOME DA CATEGORIA 
-- ==================================================
SELECT p.id_pro, p.nome AS produto, c.nome AS categoria, p.preco FROM produtos p 

JOIN categoria c ON c.id_categoria = p.id_categoria;

-- ================================================
-- 2. TODOS OS PEDIDOS COM O NOME DO CLIENTE
-- JOIN
-- ==================================================
SELECT pe.id_pedido, c.nome AS cliente, pe.total, pe.data_pedi FROM pedido pe

 JOIN cliente c ON c.id_cliente = pe.id_cliente;

-- ==================================================
-- 3. TODOS OS PRODUTOS E SEUS ITENS DE PEDIDO
-- LEFT JOIN
-- ===============================
SELECT p.nome AS produto, ip.id_pedido, ip.quantidade, ip.preco_uni FROM produtos p 

LEFT JOIN item_pedi ip ON ip.id_pro = p.id_pro ORDER BY p.id_pro;

-- ==================================================
-- 4. PRODUTOS COM O NOME DA CATEGORIA E DO ADMINISTRADOR
-- JOIN 
-- ==================================================
SELECT p.nome AS produto, c.nome AS categoria, a.nome AS administrador, p.preco FROM produtos p JOIN categoria c ON c.id_categoria = p.id_categoria 

JOIN adm a ON a.id_adm = p.id_adm;

-- ==================================================
-- 5. ENDEREÇOS DOS CLIENTES, PÁ...
-- JOIN
-- ==================================================
SELECT c.nome AS cliente, c.email, e.rua, e.numero, e.cidade, e.estado FROM cliente c 

JOIN endereco e ON e.id_cliente = c.id_cliente;

-- ==================================
-- 6. TODOS OS CLIENTES, MESMO SEM ENDEREÇO
-- LEFT JOIN
-- ==================================================
SELECT c.nome AS cliente, e.rua, e.numero, e.cidade FROM cliente c LEFT 

JOIN endereco e ON e.id_cliente = c.id_cliente;

-- ==================================================
-- 7. PRODUTOS QUE AINDA NÃO FORAM VENDIDOS
-- LEFT JOIN
-- ==================================================
SELECT p.id_pro, p.nome AS produto, p.preco FROM produtos p 


LEFT JOIN item_pedi ip ON ip.id_pro = p.id_pro WHERE ip.id_item IS NULL;

-- ==================================================
-- 8. QUANTO CADA PRODUTO VENDEU
-- GROUP BY
-- ==================================================
SELECT p.nome AS produto, SUM(ip.quantidade) AS quantidade_vendida, SUM(ip.quantidade * ip.preco_uni) AS total_vendido FROM produtos p JOIN item_pedi ip ON ip.id_pro = p.id_pro GROUP BY p.id_pro, p.nome ORDER BY total_vendido DESC;

-- ================================ ===============
-- 9. PRODUTOS COM PREÇO ACIMA DE R$ 50
-- WHERE
-- ==================================================
SELECT nome, preco FROM produtos WHERE preco > 50 ORDER BY preco DESC;



-- ===========================   ======================
-- 10. QUANTOS PRODUTOS CADA ADMINISTRADOR CADASTROU
-- JOIN + GROUP BY
-- ==================================================
SELECT a.nome AS administrador, COUNT(p.id_pro) AS total_produtos FROM adm a

 LEFT JOIN produtos p ON p.id_adm = a.id_adm GROUP BY a.id_adm, a.nome;
