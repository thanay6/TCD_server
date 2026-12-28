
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


const deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deleted = await skillService.deleteSkill(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  createSkill,
  getAllSkills,
  deleteSkill,
};
