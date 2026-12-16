
'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('users', {
            id: {
                type: Sequelize.BIGINT,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },

            name: {
                type: Sequelize.STRING(100),
                allowNull: false,
            },

            email: {
                type: Sequelize.STRING(150),
                allowNull: false,
                unique: true,
            },

            password_hash: {
                type: Sequelize.STRING(255),
                allowNull: false,
            },

            role: {
                type: Sequelize.ENUM('CLIENT', 'CONSULTANT'),
                allowNull: false,
            },

            status: {
                type: Sequelize.ENUM('ACTIVE', 'BLOCKED'),
                allowNull: false,
                defaultValue: 'ACTIVE',
            },

            subscribed: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },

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
        await queryInterface.addIndex('users', ['role'], {
            name: 'users_role_index',
        });

        await queryInterface.addIndex('users', ['status'], {
            name: 'users_status_index',
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('users');

        // PostgreSQL ENUM cleanup
        if (queryInterface.sequelize.getDialect() === 'postgres') {
            await queryInterface.sequelize.query(
                'DROP TYPE IF EXISTS "enum_users_role";'
            );

            await queryInterface.sequelize.query(
                'DROP TYPE IF EXISTS "enum_users_status";'
            );
        }
    },
};
