
const { Op } = require("sequelize");

const { createRazorpayPlan, getRazorpayPlanById } = require("../razorpay/razorpayService");

// const { Plan } = require(".");
const db = require('../../config/sequelize')


// CREATE PLAN
const createPlan = async (planData) => {

    const {
        name,
        description,
        plan_for,
        amount,
        currency = "INR",
        billing_interval,
        interval_count = 1,
        total_billing_cycles
    } = planData;

    // Save local plan first
    const plan = await db.Plan.create({
        name,
        description,
        plan_for,
        amount,
        currency,
        billing_interval,
        interval_count,
        total_billing_cycles,
        is_active: true,
        razorpay_sync_status: "PENDING"
    });

    try {

        // Create plan in Razorpay
        const razorpayPlan = await createRazorpayPlan({
            name,
            description,
            amount,
            currency,
            billing_interval,
            interval_count
        });

        // Update local record
        await plan.update({
            razorpay_plan_id: razorpayPlan.id,
            razorpay_sync_status: "SUCCESS",
            razorpay_sync_error: null
        });

    } catch (error) {

        await plan.update({
            razorpay_sync_status: "FAILED",
            razorpay_sync_error: error.message
        });

        throw new Error(
            `Plan created locally but Razorpay synchronization failed. Plan ID: ${plan.id}. Error: ${error.message}`
        );
    }

    return plan;
};


// GET ALL PLANS
const getAllPlans = async (query) => {

    const {
        page = 1,
        limit = 10,
        plan_for,
        is_active,
        billing_interval,
        razorpay_sync_status,
        search
    } = query;

    const pageNumber = Math.max(1, Number(page));
    const pageSize = Math.min(100, Math.max(1, Number(limit)));

    const where = {};

    if (plan_for) where.plan_for = plan_for;

    if (billing_interval) {
        where.billing_interval = billing_interval;
    }

    if (razorpay_sync_status) {
        where.razorpay_sync_status = razorpay_sync_status;
    }

    if (is_active !== undefined) {
        where.is_active = is_active === "true";
    }

    if (search) {
        where.name = {
            [Op.like]: `%${search}%`
        };
    }

    const { count, rows } = await db.Plan.findAndCountAll({
        where,
        limit: pageSize,
        offset: (pageNumber - 1) * pageSize,
        order: [["created_at", "DESC"]]
    });

    return {
        total: count,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(count / pageSize),
        plans: rows
    };
};


// GET PLAN BY DATABASE ID
const getPlanById = async (id) => {

    const plan = await db.Plan.findByPk(id);

    if (!plan) {
        throw new Error("Plan not found");
    }

    return plan;
};


// GET PLAN BY RAZORPAY ID
const getPlanByRazorpayId = async (razorpayPlanId) => {

    const plan = await db.Plan.findOne({
        where: {
            razorpay_plan_id: razorpayPlanId
        }
    });

    if (!plan) {
        throw new Error("Plan not found");
    }

    return plan;
};


// UPDATE PLAN
const updatePlan = async (id, planData) => {

    const plan = await getPlanById(id);

    await plan.update(planData);

    return plan;
};


// DELETE PLAN
const deletePlan = async (id) => {

    const plan = await getPlanById(id);

    await plan.destroy();

    return {
        message: "Plan deleted successfully"
    };
};


module.exports = {
    createPlan,
    getAllPlans,
    getPlanById,
    getPlanByRazorpayId,
    updatePlan,
    deletePlan
};
