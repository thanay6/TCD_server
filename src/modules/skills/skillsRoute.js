
const express = require("express");
const router = express.Router();

const skillController = require("./skillsController");
const authenticate = require('../../middlewares/auth.middleware');
const authorizeAdmin = require('../../middlewares/admin.middleware');

router.use(authenticate);
router.use(authorizeAdmin);
router.post("/", skillController.createSkill);

router.get("/", skillController.getAllSkills);
router.delete("/:id", skillController.deleteSkill);

module.exports = router;
