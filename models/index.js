const sequelize = require('../config/database');

const Cliente = require('./cliente');
const Endereco = require('./endereco');
const Adm = require('./adm');
const Categoria = require('./categoria');
const Produto = require('./produtos');
const Pedido = require('./pedido');
const ItemPedi = require('./item_pedi');
const Status = require('./status');

// CLIENTE 1:N ENDERECO
Cliente.hasMany(Endereco, {
    foreignKey: 'id_cliente',
    as: 'enderecos',
    onDelete: 'CASCADE'
});
Endereco.belongsTo(Cliente, {
    foreignKey: 'id_cliente',
    as: 'cliente'
});

// CLIENTE 1:N PEDIDO
Cliente.hasMany(Pedido, {
    foreignKey: 'id_cliente',
    as: 'pedidos'
});
Pedido.belongsTo(Cliente, {
    foreignKey: 'id_cliente',
    as: 'cliente'
});

// CATEGORIA 1:N PRODUTOS
Categoria.hasMany(Produto, {
    foreignKey: 'id_categoria',
    as: 'produtos'
});
Produto.belongsTo(Categoria, {
    foreignKey: 'id_categoria',
    as: 'categoria'
});

// ADM 1:N PRODUTOS
Adm.hasMany(Produto, {
    foreignKey: 'id_adm',
    as: 'produtos'
});
Produto.belongsTo(Adm, {
    foreignKey: 'id_adm',
    as: 'administrador'
});

// PEDIDO 1:N ITEM_PEDI
Pedido.hasMany(ItemPedi, {
    foreignKey: 'id_pedido',
    as: 'itens',
    onDelete: 'CASCADE'
});
ItemPedi.belongsTo(Pedido, {
    foreignKey: 'id_pedido',
    as: 'pedido'
});

// PRODUTO 1:N ITEM_PEDI
Produto.hasMany(ItemPedi, {
    foreignKey: 'id_pro',
    as: 'itens'
});
ItemPedi.belongsTo(Produto, {
    foreignKey: 'id_pro',
    as: 'produto'
});

// PEDIDO 1:N STATUS
Pedido.hasMany(Status, {
    foreignKey: 'id_pedido',
    as: 'historico',
    onDelete: 'CASCADE'
});
Status.belongsTo(Pedido, {
    foreignKey: 'id_pedido',
    as: 'pedido'
});

// ADM 1:N STATUS
Adm.hasMany(Status, {
    foreignKey: 'id_adm',
    as: 'status'
});
Status.belongsTo(Adm, {
    foreignKey: 'id_adm',
    as: 'administrador'
});

module.exports = {
    sequelize,
    Cliente,
    Endereco,
    Adm,
    Categoria,
    Produto,
    Pedido,
    ItemPedi,
    Status
};
