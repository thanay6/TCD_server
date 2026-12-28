const razorpayService = require('./razorpayService')

const getAllPlansFromRazorpay = async (req, res, next) => {

    try {
        const razorpayPlans = await razorpayService.getAllPlansFromRazorpay();
        return res.status(201).json({
            success: true,
            message: "Plan created successfully",
            data: razorpayPlans,
        });
    } catch (error) {
        console.log(error);
        next(error);
    }
};



module.exports = {
    getAllPlansFromRazorpay
};

