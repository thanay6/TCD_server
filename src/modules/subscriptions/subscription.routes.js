
const express = require("express");
const router = express.Router();
const subscriptionController = require("./subscription.controller");

const validate = require("../../middlewares/validation.middleware");
const authenticate = require("../../middlewares/auth.middleware");
const authorizeAdmin = require("../../middlewares/admin.middleware");

const { subscribeSchema } = require("./subscription.validation");


router.post("/subscribe", validate(subscribeSchema), subscriptionController.subscribeToPlan);
router.get(  "/",  authenticate,  authorizeAdmin,  subscriptionController.getAllSubscriptions);

router.get("/details/:subscription_id",authenticate, subscriptionController.fetchSubscription);

module.exports = router;
