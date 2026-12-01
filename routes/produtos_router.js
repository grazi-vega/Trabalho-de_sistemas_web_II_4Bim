const express = require('express');
const router = express.Router();
const produtos = require('../controllers/produto_controller');
const { exigirAdm, exigirCliente } = require('../middlewares/auth');

router.get('/', produtos.listar);
router.get('/novo', exigirAdm, produtos.telaNovo);
router.get('/favoritos', exigirCliente, produtos.telaFavoritos);
router.post('/', exigirAdm, produtos.criar);
router.get('/:id', produtos.detalhe);
router.get('/:id/editar', exigirAdm, produtos.telaEditar);
router.post('/:id/editar', exigirAdm, produtos.editar);
router.post('/:id/excluir', exigirAdm, produtos.excluir);

module.exports = router;
