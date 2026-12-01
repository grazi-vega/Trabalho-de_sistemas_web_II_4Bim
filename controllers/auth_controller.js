const bcrypt = require('bcryptjs');
const { Cliente, Adm, Endereco } = require('../models');

exports.telaLogin = (req, res) => {
    res.render('auth/login', {
        titulo: 'Entrar',
        layout: 'auth',
        returnTo: req.query.returnTo || ''
    });
};

exports.login = async (req, res) => {
    try {
        const { email, senha, returnTo } = req.body;
        const destinoSeguro = typeof returnTo === 'string'
            && returnTo.startsWith('/')
            && !returnTo.startsWith('//')
            ? returnTo
            : '/produtos';


        const adm = await Adm.findOne({ where: { email } });

        if (adm && await bcrypt.compare(senha, adm.senha)) {
            let clienteAdm = await Cliente.findOne({ where: { email: adm.email } });
            if (!clienteAdm) {
                clienteAdm = await Cliente.create({
                    nome: adm.nome,
                    email: adm.email,
                    senha: adm.senha
                });
            }

            req.session.usuario = {
                id: adm.id_adm,
                nome: adm.nome,
                email: adm.email,
                tipo: 'adm',
                clienteId: clienteAdm.id_cliente
            };

            return req.session.save((erro) => {

                if (erro) {
                    console.error('ERRO AO SALVAR SESSÃO:', erro);
                    return res.status(500).send('Erro ao salvar sessão.');
                }

                console.log('SESSÃO SALVA:', req.session.usuario);

                return res.redirect('/produtos');
            });
        }


        const cliente = await Cliente.findOne({ where: { email } });
        if (cliente && await bcrypt.compare(senha, cliente.senha)) {
            req.session.usuario = {
                id: cliente.id_cliente,
                nome: cliente.nome,
                email: cliente.email,
                tipo: 'cliente'
            };
            return res.redirect(destinoSeguro);
        }

        res.render('auth/login', {
            titulo: 'Entrar',
            layout: 'auth',
            erro: 'E-mail ou senha inválidos.',
            returnTo
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao realizar login.');
    }
};

exports.telaCadastro = (req, res) => {
    res.render('auth/cadastro', {
        titulo: 'Criar Conta',
        layout: 'auth',
        returnTo: req.query.returnTo || ''
    });
};

exports.cadastrar = async (req, res) => {
    try {
        const { nome, email, senha, cep, rua, numero, comple, cidade, estado, returnTo } = req.body;
        const destinoSeguro = typeof returnTo === 'string'
            && returnTo.startsWith('/')
            && !returnTo.startsWith('//')
            ? returnTo
            : '/produtos';

        const existe = await Cliente.findOne({ where: { email } });
        if (existe) {
            return res.render('auth/cadastro', {
                titulo: 'Criar Conta',
                layout: 'auth',
                erro: 'Este e-mail já está cadastrado.',
                returnTo
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);
        const novoCliente = await Cliente.create({ nome, email, senha: senhaHash });

        if (cep && rua && numero && cidade && estado) {
            await Endereco.create({
                id_cliente: novoCliente.id_cliente,
                cep,
                rua,
                numero,
                comple: comple || null,
                cidade,
                estado
            });
        }

        req.session.usuario = {
            id: novoCliente.id_cliente,
            nome: novoCliente.nome,
            email: novoCliente.email,
            tipo: 'cliente'
        };

        res.redirect(destinoSeguro);
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao cadastrar cliente.');
    }
};

exports.sair = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};
