const express = require('express');
const router = express.Router();

const adminRoutes = require('../modules/admin/admin.routes.js');
const authRoutes = require('../modules/auth/auth.routes');

router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);

module.exports = router;