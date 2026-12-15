const db = require("../../config/sequelize");
const { Op } = require("sequelize");

const createSkill = async (data) => {
  console.log(data);
  
  return await db.Skill.create(data);
};

const getAllSkills = async (search) => {
  const where = {};

  if (search) {
    where.name = {
      [Op.like]: `%${search}%`,
    };
  }

  return await db.Skill.findAll({
    where,
    order: [["created_at", "DESC"]],
  });
};

const findSkillByName = async (name) => {
  return await db.Skill.findOne({
    where: { name },
  });
};

module.exports = {
  createSkill,
  getAllSkills,
  findSkillByName,
};