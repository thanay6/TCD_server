const { Sequelize } = require('sequelize');
const adminModule = require('../modules/admin/admin.model')
const SkillModule = require('../modules/skills/skilsmodel')
const LanguageModel = require('../modules/languages/languagesModel')
const UserModel = require('../modules/users/userModel')
const PlanModel = require('../modules/plans/planModel')
const SubscriptionModel = require('../modules/subscriptions/subscription.model')
const TransactionModel = require('../modules/transaction/transactionModel')
const WebhookEventModel = require('../modules/webhook/WebhookEventModel')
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
  Admin: adminModule(sequelize),
  Skill: SkillModule(sequelize),
  Language: LanguageModel(sequelize),
  Users: UserModel(sequelize),
  Plan: PlanModel(sequelize),
  Subscription: SubscriptionModel(sequelize),
  Transaction: TransactionModel(sequelize),
  WebhookEvent: WebhookEventModel(sequelize),
};

db.Users.hasMany(db.Subscription, { foreignKey: "user_id", as: "subscriptions" });
db.Subscription.belongsTo(db.Users, { foreignKey: "user_id", as: "user" });

db.Plan.hasMany(db.Subscription, { foreignKey: "plan_id", as: "subscriptions" });
db.Subscription.belongsTo(db.Plan, { foreignKey: "plan_id", as: "plan" });


db.Subscription.hasMany(db.Transaction, { foreignKey: "subscription_id", as: "transactions" });
db.Transaction.belongsTo(db.Subscription, { foreignKey: "subscription_id", as: "subscription" });

// Subscription -> Webhook Events
db.Subscription.hasMany(db.WebhookEvent, { foreignKey: "subscription_id", as: "webhook_events" });
db.WebhookEvent.belongsTo(db.Subscription, { foreignKey: "subscription_id", as: "subscription" });


db.sequelize = sequelize;
db.Sequelize = Sequelize;

// sequelize.sync({ alter: true, })
//     .then(() => console.log('Database tables synced.'))
//     .catch((error) => console.error('Error syncing database:', error));


module.exports = db;