const express = require("express");

const router = express.Router();

const userController = require("./userController");

const {
    createUserSchema,
    updateUserSchema,
    updateStatusSchema,
    idSchema,
    getAllUsersSchema,
    validate,
} = require("./userValidation");

// Create user
router.post("/create", validate(createUserSchema), userController.createUser);

// Get all users
router.get("/", validate(getAllUsersSchema, "query"), userController.getAllUsers);

// Update user status
router.patch("/:id/status", validate(idSchema, "params"), validate(updateStatusSchema), userController.updateUserStatus);

// Get user by ID
router.get("/:id", validate(idSchema, "params"), userController.getUserById);

// Update user
router.put("/:id", validate(idSchema, "params"), validate(updateUserSchema), userController.updateUser);

// Delete user
router.delete("/:id", validate(idSchema, "params"), userController.deleteUser);

module.exports = router;