const { Cliente, Endereco } = require('../models');

exports.perfil = async (req, res) => {
    try {
        const cliente = await Cliente.findByPk(req.session.usuario.id, {
            include: [{ model: Endereco, as: 'enderecos' }]
        });
        res.render('cliente/perfil', {
            titulo: 'Minha Conta',
            cliente: cliente.get({ plain: true })
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar perfil.');
    }
};

exports.adicionarEndereco = async (req, res) => {
    try {
        const { cep, rua, numero, comple, cidade, estado } = req.body;
        await Endereco.create({
            id_cliente: req.session.usuario.id,
            cep,
            rua,
            numero,
            comple: comple || null,
            cidade,
            estado
        });
        res.redirect('/perfil');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao salvar endereço.');
    }
};

exports.excluirEndereco = async (req, res) => {
    try {
        await Endereco.destroy({
            where: {
                id_endereco: req.params.id,
                id_cliente: req.session.usuario.id
            }
        });
        res.redirect('/perfil');
    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao excluir endereço.');
    }
};
