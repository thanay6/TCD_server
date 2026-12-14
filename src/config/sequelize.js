const { Sequelize } = require('sequelize');
const adminModule = require('../modules/admin/admin.model')
const config = require('./database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port || 3306,
    dialect: 'mysql',

    logging: false,

    dialectOptions: {
      // For local development only
      ssl: false,
      allowPublicKeyRetrieval: true,
    },

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);


// Store all models
const db = {
  Admin : adminModule(sequelize)

};
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;