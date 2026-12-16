
const skillRepository = require("./skillsRepo");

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

module.exports = {
    createSkill,
    getAllSkills,
};
