const { Produto, Categoria, Adm } = require('../models');

exports.listar = async (req, res) => {
    try {
        const filtro = {};
        if (req.query.categoria) {
            filtro.id_categoria = req.query.categoria;
        }

        const produtos = await Produto.findAll({
            where: filtro,
            include: [{ model: Categoria, as: 'categoria' }],
            order: [['nome', 'ASC']],
            raw: true,
            nest: true
        });

        const categorias = await Categoria.findAll({ order: [['nome', 'ASC']], raw: true });

        res.render('produtos/index', {
            titulo: 'Nossos Produtos',
            produtos,
            categorias,
            categoriaSelecionada: Number(req.query.categoria) || null
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar os produtos.');
    }
};

exports.detalhe = async (req, res) => {
    try {
        const produto = await Produto.findByPk(req.params.id, {
            include: [
                { model: Categoria, as: 'categoria' },
                { model: Adm, as: 'administrador' }
            ],
            raw: true,
            nest: true
        });

        if (!produto) return res.status(404).render('404', { titulo: 'Produto não encontrado' });

        res.render('produtos/detalhe', { titulo: produto.nome, produto });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar detalhe do produto.');
    }
};

exports.telaNovo = async (req, res) => {
    const categorias = await Categoria.findAll({ order: [['nome', 'ASC']], raw: true });
    res.render('produtos/form', { titulo: 'Novo Produto', categorias });
};

exports.criar = async (req, res) => {
    try {
        const { nome, descricao, id_categoria, tamanho, preco, quantidade, estado } = req.body;
        await Produto.create({
            nome,
            descricao,
            id_categoria,
            id_adm: req.session.usuario.id,
            tamanho,
            preco,
            quantidade,
            estado
        });
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar produto.');
    }
};

exports.telaEditar = async (req, res) => {
    try {
        const produto = await Produto.findByPk(req.params.id, { raw: true });
        if (!produto) return res.status(404).render('404', { titulo: 'Produto não encontrado' });

        const categorias = await Categoria.findAll({ order: [['nome', 'ASC']], raw: true });
        res.render('produtos/form', {
            titulo: 'Editar Produto',
            produto,
            categorias,
            editando: true
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar edição.');
    }
};

exports.editar = async (req, res) => {
    try {
        const { nome, descricao, id_categoria, tamanho, preco, quantidade, estado } = req.body;
        await Produto.update(
            { nome, descricao, id_categoria, tamanho, preco, quantidade, estado },
            { where: { id_pro: req.params.id } }
        );
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar produto.');
    }
};

exports.excluir = async (req, res) => {
    try {
        await Produto.destroy({ where: { id_pro: req.params.id } });
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao excluir produto (verifique se há pedidos vinculados).');
    }
};
