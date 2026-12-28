
const { DataTypes } = require("sequelize");

const initTransactionModel = (sequelize) => {

    const Transaction = sequelize.define(
        "Transaction",
        {

            id: {
                type: DataTypes.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            // User reference
            user_id: {
                type: DataTypes.UUID,
                allowNull: false
            },

            // Local subscription reference
            subscription_id: {
                type: DataTypes.BIGINT,
                allowNull: false
            },

            // Razorpay references
            razorpay_payment_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                unique: true
            },

            razorpay_subscription_id: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            razorpay_invoice_id: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            // Transaction classification
            payment_type: {
                type: DataTypes.ENUM(
                    "INITIAL",
                    "RECURRING",
                    "REFUND"
                ),
                allowNull: false
            },

            // Amount in smallest currency unit
            amount: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false
            },

            currency: {
                type: DataTypes.STRING(3),
                allowNull: false,
                defaultValue: "INR"
            },

            // Payment information
            payment_method: {
                type: DataTypes.STRING(50),
                allowNull: true
            },

            status: {
                type: DataTypes.ENUM(
                    "CREATED",
                    "AUTHORIZED",
                    "CAPTURED",
                    "FAILED",
                    "REFUNDED",
                    "PARTIALLY_REFUNDED"
                ),
                allowNull: false,
                defaultValue: "CREATED"
            },

            // Failure information
            failure_code: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            failure_reason: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            // Refund information
            refunded_amount: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            // Payment dates
            paid_at: {
                type: DataTypes.DATE,
                allowNull: true
            },

            // Signature verification
            signature_verified: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },

            // Gateway response
            raw_response: {
                type: DataTypes.JSON,
                allowNull: true
            }

        },
        {
            tableName: "transactions",

            timestamps: true,
            createdAt: "created_at",
            updatedAt: "updated_at",

            indexes: [

                {
                    fields: ["user_id"],
                    name: "idx_transaction_user"
                },

                {
                    fields: ["subscription_id"],
                    name: "idx_transaction_subscription"
                },

                {
                    fields: ["razorpay_subscription_id"],
                    name: "idx_transaction_razorpay_subscription"
                },

                {
                    fields: ["status"],
                    name: "idx_transaction_status"
                },

                {
                    fields: ["created_at"],
                    name: "idx_transaction_created_at"
                }

            ]
        }
    );

    return Transaction;
};

module.exports = initTransactionModel;
