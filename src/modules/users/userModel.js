
const { DataTypes } = require('sequelize');

const initUserModel = (sequelize) => {
    const User = sequelize.define(
        'User',
        {
            id: {
                type: DataTypes.BIGINT,
                primaryKey: true,
                autoIncrement: true,
            },

            name: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },

            email: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                },
                set(value) {
                    this.setDataValue(
                        'email',
                        value.toLowerCase().trim()
                    );
                },
            },

            password_hash: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },

            role: {
                type: DataTypes.ENUM('CLIENT', 'CONSULTANT'),
                allowNull: false,
            },

            status: {
                type: DataTypes.ENUM('ACTIVE', 'BLOCKED'),
                allowNull: false,
                defaultValue: 'ACTIVE',
            },

            subscribed: {
                type: DataTypes.BOOLEAN,
                default: false,
            }
        },
        {
            tableName: 'users',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',

            indexes: [
                { fields: ['role'] },
                { fields: ['status'] },
            ],
        }
    );

    // User.sync({ alter: true, })
    //     .then(() => console.log('user tables synced.'))
    //     .catch((error) => console.error('Error syncing database:', error));
    return User;
};

module.exports = initUserModel;
