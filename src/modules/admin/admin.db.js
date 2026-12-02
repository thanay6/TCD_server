const Admin = require('../../models/admin.model');

const createAdmin = async (data) => {
  return await Admin.create(data);
};

const findAllAdmins = async () => {
  return await Admin.findAll({
    attributes: {
      exclude: ['password'],
    },
  });
};

const findAdminById = async (id) => {
  return await Admin.findByPk(id, {
    attributes: {
      exclude: ['password'],
    },
  });
};

const findAdminByEmail = async (email) => {
  return await Admin.findOne({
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