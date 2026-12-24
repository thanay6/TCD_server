
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('plans', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      // Plan details
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      plan_for: {
        type: Sequelize.ENUM('CLIENT', 'CONSULTANT'),
        allowNull: false,
      },

      // Amount stored in paise
      amount: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
      },

      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'INR',
      },

      // Billing configuration
      billing_interval: {
        type: Sequelize.ENUM('DAY', 'WEEK', 'MONTH', 'YEAR'),
        allowNull: false,
      },

      interval_count: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
      },

      total_billing_cycles: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        defaultValue: null,
        comment: 'NULL means unlimited billing cycles',
      },

      // Plan availability
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      // Razorpay integration
      razorpay_plan_id: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },

      razorpay_sync_status: {
        type: Sequelize.ENUM('PENDING', 'SUCCESS', 'FAILED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      razorpay_sync_error: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // Timestamps
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Indexes
    await queryInterface.addIndex('plans', ['plan_for', 'is_active'], {
      name: 'idx_plans_plan_for_is_active',
    });

    await queryInterface.addIndex('plans', ['razorpay_sync_status'], {
      name: 'idx_plans_razorpay_sync_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('plans');
  },
};
