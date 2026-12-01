const express = require('express');
const router = express.Router();
const pedidos = require('../controllers/pedido_controller');
const { exigirLogin, exigirCliente, exigirAdm } = require('../middlewares/auth');

router.get('/carrinho', exigirCliente, pedidos.verCarrinho);
router.post('/carrinho/adicionar/:id', exigirCliente, pedidos.adicionarCarrinho);
router.post('/carrinho/remover/:id', exigirCliente, pedidos.removerCarrinho);
router.post('/carrinho/finalizar', exigirCliente, pedidos.finalizarCompra);
router.get('/checkout', exigirCliente, pedidos.telaCheckout);
router.get('/pedidos', exigirLogin, pedidos.listarPedidos);
router.get('/pedidos/:id', exigirLogin, pedidos.detalhesPedido);
router.post('/pedidos/:id/cancelar', exigirCliente, pedidos.cancelarPedido);
router.post('/pedidos/:id/atualizar', exigirAdm, pedidos.atualizarEnvioEStatus);
module.exports = router;
