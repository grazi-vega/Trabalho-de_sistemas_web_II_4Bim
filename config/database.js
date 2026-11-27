const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('brecho', 'root', '', {
    host: 'localhost',
    port: 3306,
    dialect: 'mysql',
    logging: false,
    timezone: '-03:00'
});

module.exports = sequelize;
