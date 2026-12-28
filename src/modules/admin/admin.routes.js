const express = require('express');
const router = express.Router();

const adminController = require('./admin.controller');
const validate = require('../../middlewares/validation.middleware');

const authenticate = require('../../middlewares/auth.middleware');
const authorizeAdmin = require('../../middlewares/admin.middleware');

const {
    createAdminSchema,
    updateAdminSchema,
    adminIdSchema,
} = require('./admin.validation');

// Apply authentication and admin authorization
router.use(authenticate);
router.use(authorizeAdmin);

// Create Admin
router.post('/', validate(createAdminSchema), adminController.createAdmin);

// Get All Admins
router.get('/', adminController.getAllAdmins);

// Get Admin By ID
router.get('/:id', validate(adminIdSchema, 'params'), adminController.getAdminById);

// Update Admin
router.put(
    '/:id',
    validate(adminIdSchema, 'params'),
    validate(updateAdminSchema),
    adminController.updateAdmin
);

// Delete Admin
router.delete('/:id', validate(adminIdSchema, 'params'), adminController.deleteAdmin);

module.exports = router;