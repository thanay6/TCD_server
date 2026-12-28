const express = require("express");

const router = express.Router();

const plansController = require("./planController");

const {
    createPlanSchema,
    updatePlanSchema,
    getAllPlansSchema,
    getPlanByIdSchema,
    getPlanByRazorpayIdSchema
} = require("./plansValidation");

const razorpayController = require("../razorpay/razorpayController")

const validateRequest = require("../../middlewares/validation.middleware");

router.post("/create", validateRequest(createPlanSchema), plansController.createPlan);

router.get("/get", validateRequest(getAllPlansSchema, "query"), plansController.getAllPlans);

router.get("/razorpay/:razorpayPlanId", validateRequest(getPlanByRazorpayIdSchema, "params"), plansController.getPlanByRazorpayId
);

router.get("/get-razorpay-plans", razorpayController.getAllPlansFromRazorpay);

router.get("/by/:id", validateRequest(getPlanByIdSchema, "params"), plansController.getPlanById);

router.patch("/:id", validateRequest(getPlanByIdSchema, "params"), validateRequest(updatePlanSchema), plansController.updatePlan);

router.delete("/:id", validateRequest(getPlanByIdSchema, "params"), plansController.deletePlan);

module.exports = router;
