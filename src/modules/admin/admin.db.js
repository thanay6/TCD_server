// const Admin = require('./admin.model');
const db = require('../../config/sequelize')

const createAdmin = async (data) => {
  return await db.Admin.create(data);
};

const findAllAdmins = async () => {
  return await db.Admin.findAll({
    attributes: {
      exclude: ['password'],
    },
  });
};

const findAdminById = async (id) => {
  return await db.Admin.findByPk(id, {
    attributes: {
      exclude: ['password'],
    },
  });
};

const findAdminByEmail = async (email) => {
  return await db.Admin.findOne({
    where: { email },
  });
};

const updateAdmin = async (admin, data) => {
  return await admin.update(data);
};

const deleteAdminById = async (admin) => {
  return await admin.destroy();
};

module.exports = {
  createAdmin,
  findAllAdmins,
  findAdminById,
  findAdminByEmail,
  updateAdmin,
  deleteAdminById,
};