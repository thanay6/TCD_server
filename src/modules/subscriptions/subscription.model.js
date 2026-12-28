
const { DataTypes } = require("sequelize");

const initSubscriptionModel = (sequelize) => {

    const Subscription = sequelize.define(
        "Subscription",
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

            // Original plan reference
            plan_id: {
                type: DataTypes.BIGINT,
                allowNull: false
            },

            // Plan snapshot
            plan_name: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            plan_description: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            plan_for: {
                type: DataTypes.ENUM("CLIENT", "CONSULTANT"),
                allowNull: false
            },

            // Purchased price snapshot
            amount: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false
            },

            currency: {
                type: DataTypes.STRING(3),
                allowNull: false,
                defaultValue: "INR"
            },

            // Billing snapshot
            billing_interval: {
                type: DataTypes.ENUM(
                    "DAY",
                    "WEEK",
                    "MONTH",
                    "YEAR"
                ),
                allowNull: false
            },

            interval_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false
            },

            total_billing_cycles: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: true
            },

            // Razorpay references
            razorpay_plan_id: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            razorpay_subscription_id: {
                type: DataTypes.STRING(100),
                allowNull: true,
                unique: true
            },

            short_url: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            // Subscription lifecycle
            status: {
                type: DataTypes.ENUM(
                    "CREATING",
                    "CREATED",
                    "AUTHENTICATED",
                    "ACTIVE",
                    "PENDING",
                    "HALTED",
                    "PAUSED",
                    "CANCELLED",
                    "COMPLETED",
                    "EXPIRED",
                    "FAILED"
                ),
                allowNull: false,
                defaultValue: "CREATING"
            },

            // Billing information
            total_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: true
            },

            paid_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            remaining_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: true
            },

            // Subscription dates
            start_at: {
                type: DataTypes.DATE,
                allowNull: true
            },

            current_period_start: {
                type: DataTypes.DATE,
                allowNull: true
            },

            current_period_end: {
                type: DataTypes.DATE,
                allowNull: true
            },

            ended_at: {
                type: DataTypes.DATE,
                allowNull: true
            },

            cancel_at_cycle_end: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },

            failure_reason: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            // Original gateway response
            razorpay_response: {
                type: DataTypes.JSON,
                allowNull: true
            },

            // last_checkout_error: {
            //     type: DataTypes.JSON,
            //     allowNull: true
            // },
        },
        {
            tableName: "subscriptions",
            timestamps: true,
            createdAt: "created_at",
            updatedAt: "updated_at",

            indexes: [
                {
                    fields: ["user_id", "status"],
                    name: "idx_subscription_user_status"
                },
                {
                    fields: ["plan_id"],
                    name: "idx_subscription_plan"
                },
                {
                    fields: ["razorpay_subscription_id"],
                    name: "idx_razorpay_subscription"
                }
            ]
        }
    );

    return Subscription;
};

module.exports = initSubscriptionModel;
