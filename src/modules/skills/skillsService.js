
const skillRepository = require("./skillsRepo");
const db = require("../../config/sequelize");

const createSkill = async (data) => {
    const { name } = data;

    console.log("name", name);
    
    if (!name || !name.trim()) {
        throw new Error("Skill name is required");
    }

      const existingSkill = await skillRepository.findSkillByName(
        name.trim()
      );

      console.log(existingSkill);


      if (existingSkill) {
        throw new Error("Skill already exists");
      }

    return await skillRepository.createSkill({
        name: name,
    });
};

const getAllSkills = async (search) => {
    return await skillRepository.getAllSkills(search?.trim());
};


const deleteSkill = async (id) => {
    console.log(id);
    
  const deletedCount = await db.Skill.destroy({
    where: { id },
  });

  return deletedCount > 0;
};


module.exports = {
    createSkill,
    getAllSkills,
    deleteSkill
};
