const { DataTypes } = require("sequelize");
const sequelize = require("../../config/sequelize");

const initSkillModel = (sequelize) => {
  const Skill = sequelize.define(
    "Skill",
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "skills",
      timestamps: false,
    }
  );
  // sequelize.sync({ alter: true, })
  //   .then(() => console.log('Skill tables synced.'))
  //   .catch((error) => console.error('Error syncing database:', error));
  return Skill; // Important

}

module.exports = initSkillModel;