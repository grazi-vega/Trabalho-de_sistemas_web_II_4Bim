const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Status = sequelize.define('Status', {
    id_status: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nome: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    id_pedido: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_adm: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    data_status: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'status',
    timestamps: false
});

module.exports = Status;
