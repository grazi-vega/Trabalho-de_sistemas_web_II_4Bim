const express = require('express');
const router = express.Router();
const categorias = require('../controllers/categoria_controller');
const { exigirAdm } = require('../middlewares/auth');

router.get('/', exigirAdm, categorias.listar);
router.post('/', exigirAdm, categorias.criar);
router.post('/:id/excluir', exigirAdm, categorias.excluir);

module.exports = router;
