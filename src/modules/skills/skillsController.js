
const skillService = require("./skillsService");

const createSkill = async (req, res) => {
  try {
    const skill = await skillService.createSkill(req.body);

    return res.status(201).json({
      success: true,
      message: "Skill created successfully",
      data: skill,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllSkills = async (req, res) => {
  try {
    const { search } = req.query;

    const skills = await skillService.getAllSkills(search);

    return res.status(200).json({
      success: true,
      message: "Skills fetched successfully",
      data: skills,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createSkill,
  getAllSkills,
};
