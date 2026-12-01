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
        let idCliente = req.session.usuario.id;

        if (req.session.usuario.tipo === 'adm') {
            idCliente = req.session.usuario.clienteId;
            if (!idCliente) {
                let clienteAdm = await Cliente.findOne({
                    where: { email: req.session.usuario.email },
                    transaction: t
                });
                if (!clienteAdm) {
                    clienteAdm = await Cliente.create({
                        nome: req.session.usuario.nome,
                        email: req.session.usuario.email,
                        senha: '$2a$10$CDYOUb9IDFASEWc0q9OZPuLbZfY8muTObCCqdSwwQ7DAHNvkCvjGC'
                    }, { transaction: t });
                }
                idCliente = clienteAdm.id_cliente;
                req.session.usuario.clienteId = idCliente;
            }
        }

        const pedido = await Pedido.create({
            id_cliente: idCliente,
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
            const produtoDb = await Produto.findByPk(item.id_pro, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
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
            order: [['id_pedido', 'ASC']]
        });

        const contadorPorCliente = {};
        let pedidosFormatados = pedidos.map(pedido => {
            const plano = pedido.get({ plain: true });
            const historico = [...(plano.historico || [])].sort(
                (a, b) => new Date(a.data_status) - new Date(b.data_status)
            );
            plano.statusAtual = historico.length
                ? historico[historico.length - 1].nome
                : 'Pedido realizado';
            const idCliente = String(plano.id_cliente);
            if (plano.statusAtual !== 'Pedido cancelado') {
                contadorPorCliente[idCliente] = (contadorPorCliente[idCliente] || 0) + 1;
                plano.numeroPedido = contadorPorCliente[idCliente];
                plano.numeroPedidoExibido = String(contadorPorCliente[idCliente]);
            } else {
                plano.numeroPedido = null;
                plano.numeroPedidoExibido = '';
            }
            return plano;
        });

        if (req.session.usuario.tipo === 'cliente') {
            pedidosFormatados = pedidosFormatados.filter(
                pedido => pedido.statusAtual !== 'Pedido cancelado'
            );

            const contadorVisivel = {};
            pedidosFormatados.forEach(pedido => {
                const idCliente = String(pedido.id_cliente);
                contadorVisivel[idCliente] = (contadorVisivel[idCliente] || 0) + 1;
                pedido.numeroPedido = contadorVisivel[idCliente];
                pedido.numeroPedidoExibido = String(contadorVisivel[idCliente]);
            });
        }

        pedidosFormatados.sort((a, b) => b.id_pedido - a.id_pedido);
        let pedidosPorUsuario = [];

        if (req.session.usuario.tipo === 'adm') {
            const grupos = {};

            pedidosFormatados.forEach(pedido => {
                const idCliente = String(pedido.id_cliente);
                if (!grupos[idCliente]) {
                    grupos[idCliente] = {
                        idCliente,
                        cliente: pedido.cliente,
                        pedidos: []
                    };
                }
                grupos[idCliente].pedidos.push(pedido);
            });

            pedidosPorUsuario = Object.values(grupos).sort((a, b) => {
                const nomeA = a.cliente?.nome || '';
                const nomeB = b.cliente?.nome || '';
                return nomeA.localeCompare(nomeB, 'pt-BR');
            });
        }

        res.render('pedidos/index', {
            titulo: 'Pedidos',
            pedidos: pedidosFormatados,
            pedidosPorUsuario
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao listar pedidos.');
    }
};

exports.cancelarPedido = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const pedido = await Pedido.findByPk(req.params.id, {
            include: [{ model: ItemPedi, as: 'itens' }],
            transaction: t,
            lock: t.LOCK.UPDATE
        });

        if (!pedido) {
            await t.rollback();
            return res.status(404).render('404', { titulo: 'Pedido não encontrado' });
        }

        const idClienteSessao = req.session.usuario.tipo === 'adm'
            ? req.session.usuario.clienteId
            : req.session.usuario.id;

        if (Number(pedido.id_cliente) !== Number(idClienteSessao)) {
            await t.rollback();
            return res.status(404).render('404', { titulo: 'Pedido não encontrado' });
        }

        const ultimoStatus = await Status.findOne({
            where: { id_pedido: pedido.id_pedido },
            order: [['data_status', 'DESC'], ['id_status', 'DESC']],
            transaction: t
        });

        const statusAtual = ultimoStatus?.nome || 'Pedido realizado';
        if (statusAtual === 'Pedido cancelado') {
            await t.rollback();
            return res.redirect('/pedidos');
        }
        if (statusAtual === 'Pedido entregue') {
            await t.rollback();
            return res.status(400).send('Pedidos já entregues não podem ser cancelados.');
        }

        for (const item of pedido.itens) {
            const produto = await Produto.findByPk(item.id_pro, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
            if (produto) {
                await produto.update(
                    { quantidade: produto.quantidade + item.quantidade },
                    { transaction: t }
                );
            }
        }

        await Status.create({
            nome: 'Pedido cancelado',
            id_pedido: pedido.id_pedido,
            id_adm: null,
            data_status: new Date()
        }, { transaction: t });

        await t.commit();
        res.redirect('/pedidos');
    } catch (erro) {
        await t.rollback();
        console.error(erro);
        res.status(500).send('Erro ao cancelar pedido.');
    }
};

exports.atualizarEnvioEStatus = async (req, res) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }
    const t = await sequelize.transaction();
    try {
        const { nome_status, transportadora, codigo_rastreio } = req.body;
        const idPedido = req.params.id;

        const statusAnterior = await Status.findOne({
            where: { id_pedido: idPedido },
            order: [['data_status', 'DESC'], ['id_status', 'DESC']],
            transaction: t
        });

        if (transportadora || codigo_rastreio) {
            await Pedido.update({
                transportadora: transportadora || null,
                codigo_rastreio: codigo_rastreio || null,
                data_envio: codigo_rastreio ? new Date() : null
            }, { where: { id_pedido: idPedido }, transaction: t });
        }

        if (nome_status) {
            if (nome_status === 'Pedido cancelado' && statusAnterior?.nome !== 'Pedido cancelado') {
                const itens = await ItemPedi.findAll({
                    where: { id_pedido: idPedido },
                    transaction: t
                });

                for (const item of itens) {
                    const produto = await Produto.findByPk(item.id_pro, {
                        transaction: t,
                        lock: t.LOCK.UPDATE
                    });
                    if (produto) {
                        await produto.update(
                            { quantidade: produto.quantidade + item.quantidade },
                            { transaction: t }
                        );
                    }
                }
            }

            await Status.create({
                nome: nome_status,
                id_pedido: idPedido,
                id_adm: req.session.usuario.id,
                data_status: new Date()
            }, { transaction: t });
        }

        await t.commit();
        res.redirect('/pedidos');
    } catch (erro) {
        await t.rollback();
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
        const pedidosDoCliente = await Pedido.findAll({
            where: { id_cliente: pedidoFormatado.id_cliente },
            include: [{ model: Status, as: 'historico' }],
            order: [['id_pedido', 'ASC']],
        });

        let numeroAtivo = 0;
        pedidosDoCliente.forEach(item => {
            if (Number(item.id_pedido) > Number(pedidoFormatado.id_pedido)) return;

            const historico = [...(item.historico || [])]
                .map(status => status.get({ plain: true }))
                .sort((a, b) => new Date(a.data_status) - new Date(b.data_status));
            const statusAtual = historico.length
                ? historico[historico.length - 1].nome
                : 'Pedido realizado';

            if (statusAtual !== 'Pedido cancelado') {
                numeroAtivo += 1;
            }
        });

        pedidoFormatado.numeroPedido = numeroAtivo || 1;
        pedidoFormatado.numeroPedidoExibido = String(pedidoFormatado.numeroPedido);

        // Organiza o histórico do mais antigo para o mais recente
        const historico = pedidoFormatado.historico.sort(
            (a, b) => new Date(a.data_status) - new Date(b.data_status)
        );

        // Identifica o status mais recente
        const statusAtual = historico.length > 0
            ? historico[historico.length - 1].nome
            : 'Pedido realizado';

        pedidoFormatado.statusAtual = statusAtual;
        pedidoFormatado.podeCancelar =
            req.session.usuario.tipo === 'cliente'
            && statusAtual !== 'Pedido cancelado'
            && statusAtual !== 'Pedido entregue';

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
            titulo: `Pedido #${pedidoFormatado.numeroPedido}`,
            pedido: pedidoFormatado
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar os detalhes do pedido.');
    }
};
