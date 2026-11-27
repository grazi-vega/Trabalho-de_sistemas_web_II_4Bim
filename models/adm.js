const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Adm = sequelize.define('Adm', {
    id_adm: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nome: {
        type: DataTypes.STRING(250),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    senha: {
        type: DataTypes.STRING(255),
        allowNull: false
    }
}, {
    tableName: 'adm',
    timestamps: false
});

module.exports = Adm;
