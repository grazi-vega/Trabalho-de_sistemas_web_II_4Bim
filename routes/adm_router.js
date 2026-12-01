const express = require('express');
const router = express.Router();
const { exigirAdm } = require('../middlewares/auth');

router.get('/', exigirAdm, (req, res) => {
    res.render('admin/painel', {
        titulo: 'Painel administrativo',
        classePagina: 'pagina-admin'
    });
});

module.exports = router;
