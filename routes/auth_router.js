const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth_controller');

router.get('/login', authController.telaLogin);
router.post('/login', authController.login);
router.get('/cadastro', authController.telaCadastro);
router.post('/cadastro', authController.cadastrar);
router.post('/sair', authController.sair);

module.exports = router;
