const { Categoria } = require('../models');

exports.listar = async (req, res) => {
    const categorias = await Categoria.findAll({ order: [['nome', 'ASC']], raw: true });
    res.render('categorias/index', { titulo: 'Categorias', categorias });
};

exports.criar = async (req, res) => {
    try {
        if (req.body.nome?.trim()) {
            await Categoria.create({ nome: req.body.nome.trim() });
        }
        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao criar categoria.');
    }
};

exports.excluir = async (req, res) => {
    try {
        await Categoria.destroy({ where: { id_categoria: req.params.id } });
        res.redirect('/categorias');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Não é possível excluir categoria com produtos cadastrados.');
    }
};
