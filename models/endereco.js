const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Endereco = sequelize.define('Endereco', {
    id_endereco: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_cliente: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    cep: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    rua: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    numero: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    comple: {
        type: DataTypes.STRING(150)
    },
    cidade: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    estado: {
        type: DataTypes.STRING(50),
        allowNull: false
    }
}, {
    tableName: 'endereco',
    timestamps: false
});

module.exports = Endereco;
