const { sequelize, Pedido, ItemPedi, Produto, Status, Cliente, Endereco } = require('../models');

exports.verCarrinho = (req, res) => {
    const carrinho = req.session.carrinho || [];
    const total = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
    const frete = carrinho.length > 0 ? 18.90 : 0;

    res.render('pedidos/carrinho', {
        titulo: 'Minha Sacola',
        carrinho,
        total,
        totalComFrete: total + frete
    });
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
                estilo: produto.estilo,
                estado: produto.estado,
                imagem: produto.imagem,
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

exports.telaCheckout = async (req, res) => {
    try {
        const carrinho = req.session.carrinho || [];
        if (carrinho.length === 0) return res.redirect('/carrinho');

        const total = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
        const frete = 18.90;

        let enderecoPrincipal = null;
        if (req.session.usuario?.tipo === 'cliente') {
            enderecoPrincipal = await Endereco.findOne({
                where: { id_cliente: req.session.usuario.id },
                raw: true
            });
        }

        res.render('pedidos/checkout', {
            titulo: 'Finalizar Pedido',
            carrinho,
            total,
            totalComFrete: total + frete,
            enderecoPrincipal
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar checkout.');
    }
};

exports.finalizarCompra = async (req, res) => {
    const carrinho = req.session.carrinho || [];
    if (carrinho.length === 0) return res.redirect('/carrinho');

    const t = await sequelize.transaction();
    try {
        const frete = 18.90;
        const subtotal = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
        const total = subtotal + frete;

        const pedido = await Pedido.create({
            id_cliente: req.session.usuario.id,
            total,
            data_pedi: new Date()
        }, { transaction: t });

        await Status.create({
            nome: 'Pedido realizado',
            id_pedido: pedido.id_pedido,
            id_adm: null,
            data_status: new Date()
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


exports.detalhesPedido = async (req, res) => {
    try {
        const pedido = await Pedido.findByPk(req.params.id, {
            include: [
                { model: Cliente, as: 'cliente' },
                {
                    model: ItemPedi,
                    as: 'itens',
                    include: [{ model: Produto, as: 'produto' }]
                },
                { model: Status, as: 'historico' }
            ]
        });

        if (!pedido) {
            return res.status(404).render('404', {
                titulo: 'Pedido não encontrado'
            });
        }

        if (
            req.session.usuario.tipo === 'cliente' &&
            Number(pedido.id_cliente) !== Number(req.session.usuario.id)
        ) {
            return res.status(404).render('404', {
                titulo: 'Pedido não encontrado'
            });
        }

        const pedidoFormatado = pedido.get({ plain: true });

        // Organiza o histórico do mais antigo para o mais recente
        const historico = pedidoFormatado.historico.sort(
            (a, b) => new Date(a.data_status) - new Date(b.data_status)
        );

        // Identifica o status mais recente
        const statusAtual = historico.length > 0
            ? historico[historico.length - 1].nome
            : 'Pedido realizado';

        pedidoFormatado.statusAtual = statusAtual;

        // Etapas padrão do acompanhamento
        const etapasPadrao = [
            'Pedido realizado',
            'Pagamento aprovado',
            'Preparando para envio',
            'Pedido enviado',
            'Em trânsito',
            'Pedido entregue'
        ];

        // Se o pedido foi cancelado, mostra somente seu histórico
        if (statusAtual === 'Pedido cancelado') {

            pedidoFormatado.etapas = historico.map((item, index) => ({
                nome: item.nome,
                data_status: item.data_status,
                estado: index === historico.length - 1
                    ? 'atual'
                    : 'concluida',
                simbolo: index === historico.length - 1 ? '●' : '✓',
                descricao: 'Status do pedido'
            }));

        } else {

            const indiceAtual = etapasPadrao.indexOf(statusAtual);

            if (indiceAtual !== -1) {

                pedidoFormatado.etapas = etapasPadrao.map((nome, index) => {

                    const registro = historico
                        .slice()
                        .reverse()
                        .find(item => item.nome === nome);

                    let estado;

                    if (index < indiceAtual) {
                        estado = 'concluida';
                    } else if (index === indiceAtual) {
                        estado = 'atual';
                    } else {
                        estado = 'pendente';
                    }

                    return {
                        nome,
                        data_status: registro
                            ? registro.data_status
                            : null,
                        estado,
                        simbolo: estado === 'concluida'
                            ? '✓'
                            : estado === 'atual'
                                ? '●'
                                : '○',
                        descricao: estado === 'pendente'
                            ? 'Aguardando esta etapa'
                            : estado === 'atual'
                                ? 'Status atual do pedido'
                                : 'Etapa anterior ao status atual'
                    };
                });

            } else {

                // Compatibilidade com status antigos ou personalizados
                pedidoFormatado.etapas = historico.map((item, index) => ({
                    nome: item.nome,
                    data_status: item.data_status,
                    estado: index === historico.length - 1
                        ? 'atual'
                        : 'concluida',
                    simbolo: index === historico.length - 1 ? '●' : '✓',
                    descricao: 'Status do pedido'
                }));

            }
        }

        res.render('pedidos/detalhes', {
            titulo: `Pedido #${pedido.id_pedido}`,
            pedido: pedidoFormatado
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar os detalhes do pedido.');
    }
};
