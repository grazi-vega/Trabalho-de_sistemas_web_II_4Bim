const { Produto, Categoria, Adm } = require('../models');
const { Op } = require('sequelize');

exports.listar = async (req, res) => {
    try {
        const filtro = {};

        if (req.query.busca) {
            const termoOriginal = String(req.query.busca).trim();
            const termosAlternativos = {
                acessorios: 'acessórios',
                gotico: 'gótico',
                vintage: 'vintage',
                y2k: 'y2k',
                calca: 'calça',
                calcas: 'calças',
                vestido: 'vestido',
                jaqueta: 'jaqueta',
                saia: 'saia',
                camiseta: 'camiseta',
                camisas: 'camisa'
            };
            const termoNormalizado = termoOriginal.toLowerCase();
            const termosBusca = [
                termoOriginal,
                termosAlternativos[termoNormalizado]
            ].filter((termo, indice, lista) =>
                termo && lista.findIndex(item => item.toLowerCase() === termo.toLowerCase()) === indice
            );

            filtro[Op.or] = termosBusca.flatMap(termo => [
                { nome: { [Op.like]: `%${termo}%` } },
                { descricao: { [Op.like]: `%${termo}%` } },
                { estilo: { [Op.like]: `%${termo}%` } },
                { tamanho: { [Op.like]: `%${termo}%` } },
                { '$categoria.nome$': { [Op.like]: `%${termo}%` } }
            ]);
        }

        if (req.query.categoria) {
            filtro.id_categoria = req.query.categoria;
        }

        if (req.query.tipo === 'roupas') {
            filtro.id_categoria = {
                [Op.in]: [1, 2, 3, 4, 5]
            };
        }

        if (req.query.tipo === 'acessorios') {
            filtro.id_categoria = 6;
        }

        const produtos = await Produto.findAll({
            where: filtro,
            include: [{ model: Categoria, as: 'categoria' }],
            order: [['nome', 'ASC']],
            raw: true,
            nest: true
        });

        const categorias = await Categoria.findAll({
            order: [['nome', 'ASC']],
            raw: true
        });

        const estilos = [
            {
                nome: 'Gótico',
                slug: 'gotico',
                descricao: 'O lado obscuro do seu estilo',
                imagem: '/img/categorias/gotico.png',
                cor: '#29242F'
            },
            {
                nome: 'Y2K',
                slug: 'y2k',
                descricao: 'Direto dos anos 2000.',
                imagem: '/img/categorias/y2k.png',
                cor: '#F1B6D2'
            },
            {
                nome: 'Vintage',
                slug: 'vintage',
                descricao: 'O tempo só fez melhorar.',
                imagem: '/img/categorias/vintage.png',
                cor: '#D5A64F'
            }
        ];

        // Formatação das categorias
        const categoriasFormatadas = categorias.map(categoria => {
            return {
                ...categoria,
                ...(visuaisCategorias[categoria.nome] || {})
            };
        });

        res.render('produtos/index', {
            titulo: 'Nossos Produtos',
            produtos,
            categorias: categoriasFormatadas,
            estilos,
            busca: req.query.busca || '',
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
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
    const categorias = await Categoria.findAll({ order: [['nome', 'ASC']], raw: true });
    res.render('produtos/form', { titulo: 'Novo Produto', categorias });
};

exports.criar = async (req, res) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
    try {
        const { nome, descricao, id_categoria, tamanho, preco, quantidade, estado, imagem, estilo } = req.body;
        await Produto.create({
            nome,
            descricao,
            id_categoria,
            id_adm: req.session.usuario.id,
            tamanho,
            preco,
            quantidade,
            estado,
            imagem: imagem || null,
            estilo: estilo || null
        });
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar produto.');
    }
};

exports.telaEditar = async (req, res) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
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
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
    try {
        const { nome, descricao, id_categoria, tamanho, preco, quantidade, estado, imagem, estilo } = req.body;
        await Produto.update(
            { nome, descricao, id_categoria, tamanho, preco, quantidade, estado, imagem: imagem || null, estilo: estilo || null },
            { where: { id_pro: req.params.id } }
        );
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar produto.');
    }
};

exports.excluir = async (req, res) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
    try {
        await Produto.destroy({ where: { id_pro: req.params.id } });
        res.redirect('/produtos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao excluir produto (verifique se há pedidos vinculados).');
    }
};

// ---------
const visuaisCategorias = {
    'Gótico': {
        descricao: 'O lado obscuro do seu estilo',
        imagem: '/img/categorias/gotico.jpg',
        cor: '#29242F'
    },

    'Y2K': {
        descricao: 'Direto dos anos 2000.',
        imagem: '/img/categorias/y2k.jpg',
        cor: '#F1B6D2'
    },

    'Vintage': {
        descricao: 'O tempo só fez melhorar.',
        imagem: '/img/categorias/vintage.jpg',
        cor: '#D5A64F'
    }
};

const estilosDisponiveis = [
    'Gótico',
    'Y2K',
    'Vintage'
];


exports.listarPorEstilo = async (req, res) => {
    try {
        const estilos = {
            gotico: 'Gótico',
            y2k: 'Y2K',
            vintage: 'Vintage'
        };

        const descricoes = {
            gotico: 'O lado obscuro do seu estilo.',
            y2k: 'Direto dos anos 2000. Uma explosão de personalidade.',
            vintage: 'O tempo só fez melhorar.'
        };

        const imagensEstilos = {
            gotico: '/img/categorias/gotico.png',
            y2k: '/img/categorias/y2k.png',
            vintage: '/img/categorias/vintage.png'
        };

        const estiloSelecionado = estilos[req.params.slug];

        if (!estiloSelecionado) {
            return res.status(404).send('Estilo não encontrado.');
        }

        if (!estiloSelecionado) {
            return res.status(404).send('Estilo não encontrado.');
        }

        const produtos = await Produto.findAll({
            where: {
                estilo: estiloSelecionado
            },
            include: [{ model: Categoria, as: 'categoria' }],
            order: [['nome', 'ASC']],
            raw: true,
            nest: true
        });

        res.render('estilos/detalhes', {
            estilo: estiloSelecionado,
            slug: req.params.slug,
            descricao: descricoes[req.params.slug],
            imagemEstilo: imagensEstilos[req.params.slug],
            classePagina: `estilo-${req.params.slug}`,
            produtos
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar os produtos do estilo.');
    }
};
exports.telaFavoritos = (req, res) => {
    res.render('produtos/favoritos', {
        titulo: 'Meus Favoritos'
    });
};


