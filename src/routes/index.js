const express = require('express');
const router = express.Router();

const adminRoutes = require('../modules/admin/admin.routes.js');
const authRoutes = require('../modules/auth/auth.routes');
const skillRoutes = require('../modules/skills/skillsRoute.js');
const userRoutes = require('../modules/users/userRoute.js');
const planRoutes = require('../modules/plans/planRoutes.js');
const subscriptionRoutes = require("../modules/subscriptions/subscription.routes.js");
const transactionRoutes = require("../modules/transaction/transactionRoute.js");


router.use('/admin', adminRoutes);
router.use('/auth', authRoutes);
router.use('/skill', skillRoutes);
router.use('/users', userRoutes);
router.use('/plans', planRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/transactions", transactionRoutes);

module.exports = router;