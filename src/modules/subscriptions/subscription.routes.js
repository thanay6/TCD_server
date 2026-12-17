
const express = require("express");
const router = express.Router();
const subscriptionController = require("./subscription.controller");

const validate = require("../../middlewares/validation.middleware");

const { subscribeSchema } = require("./subscription.validation");


router.post("/subscribe", validate(subscribeSchema), subscriptionController.subscribeToPlan);
router.get("/detils/:subscription_id", subscriptionController.fetchSubscription);

module.exports = router;
