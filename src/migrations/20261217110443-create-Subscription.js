
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('subscriptions', {
            id: {
                type: Sequelize.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },

            // User reference
            user_id: {
                type: Sequelize.UUID,
                allowNull: false
            },

            // Original plan reference
            plan_id: {
                type: Sequelize.BIGINT,
                allowNull: false
            },

            // Plan snapshot
            plan_name: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            plan_description: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            plan_for: {
                type: Sequelize.ENUM('CLIENT', 'CONSULTANT'),
                allowNull: false
            },

            // Purchased price snapshot
            amount: {
                type: Sequelize.BIGINT.UNSIGNED,
                allowNull: false
            },

            currency: {
                type: Sequelize.STRING(3),
                allowNull: false,
                defaultValue: 'INR'
            },

            // Billing snapshot
            billing_interval: {
                type: Sequelize.ENUM(
                    'DAY',
                    'WEEK',
                    'MONTH',
                    'YEAR'
                ),
                allowNull: false
            },

            interval_count: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false
            },

            total_billing_cycles: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: true
            },

            // Razorpay references
            razorpay_plan_id: {
                type: Sequelize.STRING(100),
                allowNull: false
            },

            razorpay_subscription_id: {
                type: Sequelize.STRING(100),
                allowNull: true,
                unique: true
            },

            short_url: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            // Subscription lifecycle
            status: {
                type: Sequelize.ENUM(
                    'CREATING',
                    'CREATED',
                    'AUTHENTICATED',
                    'ACTIVE',
                    'PENDING',
                    'HALTED',
                    'PAUSED',
                    'CANCELLED',
                    'COMPLETED',
                    'EXPIRED',
                    'FAILED'
                ),
                allowNull: false,
                defaultValue: 'CREATING'
            },

            // Billing information
            total_count: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: true
            },

            paid_count: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 0
            },

            remaining_count: {
                type: Sequelize.INTEGER.UNSIGNED,
                allowNull: true
            },

            // Subscription dates
            start_at: {
                type: Sequelize.DATE,
                allowNull: true
            },

            current_period_start: {
                type: Sequelize.DATE,
                allowNull: true
            },

            current_period_end: {
                type: Sequelize.DATE,
                allowNull: true
            },

            ended_at: {
                type: Sequelize.DATE,
                allowNull: true
            },

            cancel_at_cycle_end: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },

            failure_reason: {
                type: Sequelize.TEXT,
                allowNull: true
            },

            last_checkout_error: {
                type: Sequelize.JSON,
                allowNull: true
            },

            // Original gateway response
            razorpay_response: {
                type: Sequelize.JSON,
                allowNull: true
            },

            // Timestamps
            created_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },

            updated_at: {
                type: Sequelize.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        // Indexes
        await queryInterface.addIndex(
            'subscriptions',
            ['user_id', 'status'],
            {
                name: 'idx_subscription_user_status'
            }
        );

        await queryInterface.addIndex(
            'subscriptions',
            ['plan_id'],
            {
                name: 'idx_subscription_plan'
            }
        );

        await queryInterface.addIndex(
            'subscriptions',
            ['razorpay_subscription_id'],
            {
                name: 'idx_razorpay_subscription'
            }
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('subscriptions');
    }
};
