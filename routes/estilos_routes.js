const express = require('express');
const router = express.Router();

const produtos = require('../controllers/produto_controller');

// Página de cada estilo
router.get('/:slug', produtos.listarPorEstilo);

module.exports = router;