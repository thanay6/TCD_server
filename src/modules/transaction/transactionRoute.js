
const express = require("express");

const router = express.Router();

const transactionController = require("./transactionController");

const {
    verifyPaymentSchema,
    paymentFailureSchema
} = require("./transactionValidation");

const validate = require("../../middlewares/validation.middleware");



router.post("/verify-payment", validate(verifyPaymentSchema), transactionController.verifyPayment);

router.get("/get-subcription-payment/:subcription_id",  transactionController.getSubscriptionPayments);

router.put("/sucess-payment", transactionController.sucessPayment);

router.post("/payment-failure", validate(paymentFailureSchema), transactionController.paymentFailure);


module.exports = router;
