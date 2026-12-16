
const { DataTypes } = require("sequelize");

const initLanguageModel = (sequelize) => {
  const Language = sequelize.define(
    "Language",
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
    },
    {
      tableName: "languages",
      timestamps: false,
    }
  );

  return Language;
};

module.exports = initLanguageModel;
