
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {

        // ==========================================
        // 1. TRANSACTIONS TABLE
        // ==========================================

        await queryInterface.createTable("transactions", {

            id: {
                type: Sequelize.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            user_id: {
                type: Sequelize.UUID,
                allowNull: false
            },

            subscription_id: {
                type: Sequelize.BIGINT,
                allowNull: false,

                references: {
                    model: "subscriptions",
                    key: "id"
                },

                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },

            razorpay_payment_id: {
                type: Sequelize.STRING(100),
                allowNull: true,
                unique: true
            },

            razorpay_subscription_id: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            razorpay_invoice_id: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            payment_type: {
                type: Sequelize.ENUM(
                    "INITIAL",
                    "RECURRING",
                    "REFUND"
                ),
                allowNull: false
            },

            amount: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },

            currency: {
                type: Sequelize.STRING(3),
                allowNull: false,
                defaultValue: "INR"
            },

            payment_method: {
                type: Sequelize.STRING(50),
                allowNull: true
            },

            status: {
                type: Sequelize.ENUM(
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

            failure_code: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            failure_reason: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            refunded_amount: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            paid_at: {
                type: Sequelize.DATE,
                allowNull: true
            },

            signature_verified: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },

            raw_response: {
                type: Sequelize.JSON,
                allowNull: true
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            }

        });

        // Transaction indexes

        await queryInterface.addIndex(
            "transactions",
            ["user_id"],
            { name: "idx_transaction_user" }
        );

        await queryInterface.addIndex(
            "transactions",
            ["subscription_id"],
            { name: "idx_transaction_subscription" }
        );

        await queryInterface.addIndex(
            "transactions",
            ["razorpay_subscription_id"],
            { name: "idx_transaction_razorpay_subscription" }
        );

        await queryInterface.addIndex(
            "transactions",
            ["status"],
            { name: "idx_transaction_status" }
        );

        await queryInterface.addIndex(
            "transactions",
            ["created_at"],
            { name: "idx_transaction_created_at" }
        );


        // ==========================================
        // 2. WEBHOOK EVENTS TABLE
        // ==========================================

        await queryInterface.createTable("webhook_events", {

            id: {
                type: Sequelize.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            razorpay_event_id: {
                type: Sequelize.STRING(150),
                allowNull: false,
                unique: true
            },

            subscription_id: {
                type: Sequelize.BIGINT,
                allowNull: true,

                references: {
                    model: "subscriptions",
                    key: "id"
                },

                onUpdate: "CASCADE",
                onDelete: "SET NULL"
            },

            razorpay_subscription_id: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            razorpay_payment_id: {
                type: Sequelize.STRING(100),
                allowNull: true
            },

            event_type: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            status: {
                type: Sequelize.ENUM(
                    "RECEIVED",
                    "PROCESSING",
                    "PROCESSED",
                    "FAILED"
                ),
                allowNull: false,
                defaultValue: "RECEIVED"
            },

            retry_count: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            payload: {
                type: Sequelize.JSON,
                allowNull: false
            },

            failure_reason: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            received_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            },

            processed_at: {
                type: Sequelize.DATE,
                allowNull: true
            },

            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
            }

        });

        // Webhook indexes

        await queryInterface.addIndex(
            "webhook_events",
            ["subscription_id"],
            { name: "idx_webhook_subscription" }
        );

        await queryInterface.addIndex(
            "webhook_events",
            ["razorpay_subscription_id"],
            { name: "idx_webhook_razorpay_subscription" }
        );

        await queryInterface.addIndex(
            "webhook_events",
            ["razorpay_payment_id"],
            { name: "idx_webhook_razorpay_payment" }
        );

        await queryInterface.addIndex(
            "webhook_events",
            ["event_type"],
            { name: "idx_webhook_event_type" }
        );

        await queryInterface.addIndex(
            "webhook_events",
            ["status"],
            { name: "idx_webhook_status" }
        );

        await queryInterface.addIndex(
            "webhook_events",
            ["created_at"],
            { name: "idx_webhook_created_at" }
        );

    },

    async down(queryInterface) {

        await queryInterface.dropTable("webhook_events");

        await queryInterface.dropTable("transactions");

    }
};
