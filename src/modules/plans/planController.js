
const planService = require("./planServices");

// CREATE PLAN
const createPlan = async (req, res) => {
    try {
        const plan = await planService.createPlan(req.body);

        return res.status(201).json({
            success: true,
            message: "Plan created successfully",
            data: plan
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL PLANS
const getAllPlans = async (req, res) => {
    try {
        const result = await planService.getAllPlans(req.query);

        return res.status(200).json({
            success: true,
            message: "Plans fetched successfully",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET PLAN BY ID
const getPlanById = async (req, res) => {
    try {
        const plan = await planService.getPlanById(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Plan fetched successfully",
            data: plan
        });

    } catch (error) {
        const statusCode = error.message === "Plan not found" ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// GET PLAN BY RAZORPAY ID
const getPlanByRazorpayId = async (req, res) => {
    try {
        const plan = await planService.getPlanByRazorpayId(
            req.params.razorpayPlanId
        );

        return res.status(200).json({
            success: true,
            message: "Plan fetched successfully",
            data: plan
        });

    } catch (error) {
        const statusCode = error.message === "Plan not found" ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE PLAN
const updatePlan = async (req, res) => {
    try {
        const plan = await planService.updatePlan(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Plan updated successfully",
            data: plan
        });

    } catch (error) {
        const statusCode = error.message === "Plan not found" ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE PLAN
const deletePlan = async (req, res) => {
    try {
        const result = await planService.deletePlan(req.params.id);

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (error) {
        const statusCode = error.message === "Plan not found" ? 404 : 500;

        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createPlan,
    getAllPlans,
    getPlanById,
    getPlanByRazorpayId,
    updatePlan,
    deletePlan
};
