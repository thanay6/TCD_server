
const { DataTypes } = require("sequelize");

const initWebhookEventModel = (sequelize) => {

    const WebhookEvent = sequelize.define(
        "WebhookEvent",
        {

            id: {
                type: DataTypes.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            // Razorpay unique event ID
            razorpay_event_id: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true
            },

            // Local subscription reference
            subscription_id: {
                type: DataTypes.BIGINT,
                allowNull: true
            },

            // Razorpay references
            razorpay_subscription_id: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            razorpay_payment_id: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            // Event information
            event_type: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            // Processing status
            status: {
                type: DataTypes.ENUM(
                    "RECEIVED",
                    "PROCESSING",
                    "PROCESSED",
                    "FAILED"
                ),
                allowNull: false,
                defaultValue: "RECEIVED"
            },

            // Retry tracking
            retry_count: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            // Complete Razorpay webhook payload
            payload: {
                type: DataTypes.JSON,
                allowNull: false
            },

            // Processing details
            failure_reason: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            received_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
            },

            processed_at: {
                type: DataTypes.DATE,
                allowNull: true
            }

        },
        {
            tableName: "webhook_events",

            timestamps: true,
            createdAt: "created_at",
            updatedAt: "updated_at",

            indexes: [

                {
                    fields: ["subscription_id"],
                    name: "idx_webhook_subscription"
                },

                {
                    fields: ["razorpay_subscription_id"],
                    name: "idx_webhook_razorpay_subscription"
                },

                {
                    fields: ["razorpay_payment_id"],
                    name: "idx_webhook_razorpay_payment"
                },

                {
                    fields: ["event_type"],
                    name: "idx_webhook_event_type"
                },

                {
                    fields: ["status"],
                    name: "idx_webhook_status"
                },

                {
                    fields: ["created_at"],
                    name: "idx_webhook_created_at"
                }

            ]
        }
    );

    return WebhookEvent;
};

module.exports = initWebhookEventModel;
