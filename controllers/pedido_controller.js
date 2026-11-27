const { sequelize, Pedido, ItemPedi, Produto, Status, Cliente, Endereco } = require('../models');

exports.verCarrinho = (req, res) => {
    const carrinho = req.session.carrinho || [];
    const total = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
    res.render('pedidos/carrinho', { titulo: 'Meu Carrinho', carrinho, total });
};

exports.adicionarCarrinho = async (req, res) => {
    try {
        const produto = await Produto.findByPk(req.params.id, { raw: true });
        if (!produto || produto.quantidade <= 0) {
            return res.redirect('/produtos');
        }

        if (!req.session.carrinho) req.session.carrinho = [];

        const existente = req.session.carrinho.find(i => i.id_pro === produto.id_pro);
        if (existente) {
            if (existente.quantidade < produto.quantidade) {
                existente.quantidade += 1;
            }
        } else {
            req.session.carrinho.push({
                id_pro: produto.id_pro,
                nome: produto.nome,
                tamanho: produto.tamanho,
                preco: Number(produto.preco),
                quantidade: 1
            });
        }

        res.redirect('/carrinho');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao adicionar ao carrinho.');
    }
};

exports.removerCarrinho = (req, res) => {
    const idPro = Number(req.params.id);
    req.session.carrinho = (req.session.carrinho || []).filter(i => i.id_pro !== idPro);
    res.redirect('/carrinho');
};

exports.finalizarCompra = async (req, res) => {
    const carrinho = req.session.carrinho || [];
    if (carrinho.length === 0) return res.redirect('/carrinho');

    const t = await sequelize.transaction();
    try {
        const total = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);

        const pedido = await Pedido.create({
            id_cliente: req.session.usuario.id,
            total,
            data_pedi: new Date()
        }, { transaction: t });

        for (const item of carrinho) {
            const produtoDb = await Produto.findByPk(item.id_pro, { transaction: t });
            if (!produtoDb || produtoDb.quantidade < item.quantidade) {
                await t.rollback();
                return res.status(400).send(`Estoque insuficiente para ${item.nome}.`);
            }

            await ItemPedi.create({
                id_pedido: pedido.id_pedido,
                id_pro: item.id_pro,
                quantidade: item.quantidade,
                preco_uni: item.preco
            }, { transaction: t });

            await produtoDb.update(
                { quantidade: produtoDb.quantidade - item.quantidade },
                { transaction: t }
            );
        }

        await t.commit();
        req.session.carrinho = [];
        res.redirect('/pedidos');
    } catch (erro) {
        await t.rollback();
        console.error(erro);
        res.status(500).send('Erro ao finalizar pedido.');
    }
};

exports.listarPedidos = async (req, res) => {
    try {
        const where = req.session.usuario.tipo === 'cliente'
            ? { id_cliente: req.session.usuario.id }
            : {};

        const pedidos = await Pedido.findAll({
            where,
            include: [
                { model: Cliente, as: 'cliente' },
                {
                    model: ItemPedi,
                    as: 'itens',
                    include: [{ model: Produto, as: 'produto' }]
                },
                { model: Status, as: 'historico' }
            ],
            order: [['data_pedi', 'DESC']]
        });

        const pedidosFormatados = pedidos.map(p => p.get({ plain: true }));
        res.render('pedidos/index', { titulo: 'Pedidos', pedidos: pedidosFormatados });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar pedidos.');
    }
};

exports.atualizarEnvioEStatus = async (req, res) => {
    try {
        const { nome_status, transportadora, codigo_rastreio } = req.body;
        const idPedido = req.params.id;

        if (transportadora || codigo_rastreio) {
            await Pedido.update({
                transportadora: transportadora || null,
                codigo_rastreio: codigo_rastreio || null,
                data_envio: codigo_rastreio ? new Date() : null
            }, { where: { id_pedido: idPedido } });
        }

        if (nome_status) {
            await Status.create({
                nome: nome_status,
                id_pedido: idPedido,
                id_adm: req.session.usuario.id,
                data_status: new Date()
            });
        }

        res.redirect('/pedidos');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar status do pedido.');
    }
};
