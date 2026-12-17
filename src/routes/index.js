const express = require('express');
const router = express.Router();

const adminRoutes = require('../modules/admin/admin.routes.js');
const authRoutes = require('../modules/auth/auth.routes');
const skillRoutes = require('../modules/skills/skillsRoute.js');
const userRoutes= require('../modules/users/userRoute.js');
const planRoutes= require('../modules/plans/planRoutes.js');

router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);
router.use('/skill', skillRoutes);
router.use('/users', userRoutes);
router.use('/plan', planRoutes);

module.exports = router;