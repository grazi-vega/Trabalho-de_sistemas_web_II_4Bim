exports.injetarUsuario = (req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    res.locals.isAdm = req.session.usuario?.tipo === 'adm';
    res.locals.isCliente = req.session.usuario?.tipo === 'cliente'
        || (req.session.usuario?.tipo === 'adm' && Boolean(req.session.usuario.clienteId));
    res.locals.qtdCarrinho = req.session.carrinho
        ? req.session.carrinho.reduce((soma, item) => soma + item.quantidade, 0)
        : 0;
    next();
};

exports.exigirLogin = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect(`/login?returnTo=${encodeURIComponent(req.originalUrl)}`);
    }
    next();
};

exports.exigirCliente = (req, res, next) => {
    if (!req.session.usuario
        || (req.session.usuario.tipo !== 'cliente'
            && !(req.session.usuario.tipo === 'adm' && req.session.usuario.clienteId))) {
        const returnTo = req.method === 'GET' ? req.originalUrl : '/carrinho';
        return res.redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    }
    next();
};

exports.exigirAdm = (req, res, next) => {
    console.log('USUÁRIO NA SESSÃO:', req.session.usuario);
    if (!req.session.usuario || req.session.usuario.tipo !== 'adm') {
        return res.status(403).send('Acesso negado: somente administradores podem realizar esta ação.');
    }

    next();
};
