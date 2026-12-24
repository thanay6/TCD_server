
const { DataTypes } = require('sequelize');

const initPlanModel = (sequelize) => {
  const Plan = sequelize.define(
    'Plan',
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
      },

      // Application plan details
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      plan_for: {
        type: DataTypes.ENUM('CLIENT', 'CONSULTANT'),
        allowNull: false,
      },

      // Amount stored in smallest currency unit (paise)
      amount: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        validate: {
          min: 1,
        },
      },

      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: 'INR',
      },
    
      // Plan availability
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      // Billing configuration
      billing_interval: {
        type: DataTypes.ENUM('DAY', 'WEEK', 'MONTH', 'YEAR'),
        allowNull: false,
      },

      interval_count: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 1,
        },
      },
      
      // Total number of recurring billing cycles
      total_billing_cycles: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        comment: 'NULL means no application-defined cycle limit',
      },

      // Razorpay integration
      razorpay_plan_id: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },

      razorpay_sync_status: {
        type: DataTypes.ENUM(
          'PENDING',
          'SUCCESS',
          'FAILED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      razorpay_sync_error: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      
    },
    {
      tableName: 'plans',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',

      indexes: [
        {
          fields: ['plan_for', 'is_active'],
        },
        {
          fields: ['razorpay_sync_status'],
        },
      ],
    }
  );

  // Plan.sync({ alter: true, })
  //     .then(() => console.log('Plan tables synced.'))
  //     .catch((error) => console.error('Error syncing database:', error));

  return Plan;
};

module.exports = initPlanModel;
