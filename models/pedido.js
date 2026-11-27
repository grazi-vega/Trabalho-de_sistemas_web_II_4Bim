const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pedido = sequelize.define('Pedido', {
    id_pedido: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_cliente: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    data_pedi: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    transportadora: {
        type: DataTypes.STRING(50)
    },
    data_envio: {
        type: DataTypes.DATE
    },
    codigo_rastreio: {
        type: DataTypes.STRING(50)
    }
}, {
    tableName: 'pedido',
    timestamps: false
});

module.exports = Pedido;
