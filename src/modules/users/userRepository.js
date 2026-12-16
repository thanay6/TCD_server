const { Op } = require("sequelize");
const { Users } = require("../../config/sequelize");

const create = async (data) => {
    return await Users.create(data);
};

const findById = async (id) => {
     return await Users.findByPk(id, {
        attributes: {
            exclude: ['password_hash']
        }
    });
};

const findByEmail = async (email) => {
    return await Users.findOne({
        where: { email },
        attributes: {
            exclude: ['password_hash']
        }
    });
};

const findAll = async ({ page, limit, search, status }) => {
    page = Math.max(1, parseInt(page, 10) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const where = {};

    if (search) {
        where[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
        ];
    }

    if (status) {
        where.status = status;
    }

    const offset = (page - 1) * limit;

    return await Users.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        attributes: {
            exclude: ['password_hash']
        }
    });
};

const update = async (user, data) => {
    return await user.update(data);
};

const updateStatus = async (user, status) => {
    return await user.update({ status });
};

const remove = async (user) => {
    return await user.destroy();
};

module.exports = {
    create,
    findById,
    findByEmail,
    findAll,
    update,
    updateStatus,
    remove,
};