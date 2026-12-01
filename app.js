const express = require('express');
const session = require('express-session');
const { engine } = require('express-handlebars');
const estilosRoutes = require('./routes/estilos_routes');

const { sequelize } = require('./models');
const helpers = require('./helpers/handlebars');
const { injetarUsuario } = require('./middlewares/auth');

const rotasAuth = require('./routes/auth_router');
const rotasProdutos = require('./routes/produtos_router');
const rotasCategorias = require('./routes/categorias_router');
const rotasPedidos = require('./routes/pedidos_router');
const rotasCliente = require('./routes/cliente_router');
const rotasAdm = require('./routes/adm_router');

const app = express();
const PORTA = 3001;

// 1. Configuração das views
app.engine('handlebars', engine({
    defaultLayout: 'main',
    helpers
}));
app.set('view engine', 'handlebars');
app.set('views', './views');

// 2. Middlewares
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'brecho-etecamp-chave-secreta',
    resave: false,
    saveUninitialized: false
}));
app.use(injetarUsuario);
app.use('/estilo', estilosRoutes);

// 3. Rotas
app.get('/', (req, res) => {
    res.redirect('/produtos');
});

app.use('/', rotasAuth);
app.use('/produtos', rotasProdutos);
app.use('/categorias', rotasCategorias);
app.use('/', rotasPedidos);
app.use('/perfil', rotasCliente);
app.use('/adm', rotasAdm);

// 4. Página não encontrada
app.use((req, res) => {
    res.status(404).render('404', { titulo: 'Página não encontrada' });
});

// 5. Conexão com o banco e inicialização
sequelize.authenticate()
    .then(() => {
        console.log('Conectado ao banco BRECHO!');
        app.listen(PORTA, () => {
            console.log(`Brechó rodando em http://localhost:${PORTA}`);
        });
    })
    .catch((erro) => {
        console.error('Não foi possível conectar ao MySQL:', erro.message);
    });
