const bcrypt = require('bcryptjs');
const { Cliente, Adm, Endereco } = require('../models');

exports.telaLogin = (req, res) => {
    res.render('auth/login', { titulo: 'Entrar', layout: 'auth' });
};

exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;


        const adm = await Adm.findOne({ where: { email } });

        if (adm && await bcrypt.compare(senha, adm.senha)) {

            req.session.usuario = {
                id: adm.id_adm,
                nome: adm.nome,
                email: adm.email,
                tipo: 'adm'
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
            return res.redirect('/produtos');
        }

        res.render('auth/login', {
            titulo: 'Entrar',
            layout: 'auth',
            erro: 'E-mail ou senha inválidos.'
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao realizar login.');
    }
};

exports.telaCadastro = (req, res) => {
    res.render('auth/cadastro', { titulo: 'Criar Conta', layout: 'auth' });
};

exports.cadastrar = async (req, res) => {
    try {
        const { nome, email, senha, cep, rua, numero, comple, cidade, estado } = req.body;

        const existe = await Cliente.findOne({ where: { email } });
        if (existe) {
            return res.render('auth/cadastro', {
                titulo: 'Criar Conta',
                layout: 'auth',
                erro: 'Este e-mail já está cadastrado.'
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

        res.redirect('/produtos');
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
