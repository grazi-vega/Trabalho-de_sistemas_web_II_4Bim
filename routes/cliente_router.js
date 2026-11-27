const express = require('express');
const router = express.Router();
const cliente = require('../controllers/cliente_controller');
const { exigirCliente } = require('../middlewares/auth');

router.get('/', exigirCliente, cliente.perfil);
router.post('/enderecos', exigirCliente, cliente.adicionarEndereco);
router.post('/enderecos/:id/excluir', exigirCliente, cliente.excluirEndereco);

module.exports = router;
