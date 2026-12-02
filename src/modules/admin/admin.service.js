
const bcrypt = require('bcrypt');
const adminDB = require('./admin.db');
const AppError = require('../../utils/app-error');

// Create Admin
const createAdmin = async (adminData) => {
  const { name, email, password } = adminData;

  // Check existing admin
  const existingAdmin = await adminDB.findAdminByEmail(email);

  if (existingAdmin) {
    throw new AppError('Admin email already exists', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create admin
  const admin = await adminDB.createAdmin({
    name,
    email,
    password: hashedPassword,
  });

  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
  };
};

// Get All Admins
const getAllAdmins = async () => {
  return await adminDB.findAllAdmins();
};

// Get Admin By ID
const getAdminById = async (id) => {
  const admin = await adminDB.findAdminById(id);

  if (!admin) {
    throw new AppError('Admin not found', 404);
  }

  return admin;
};

// Update Admin
const updateAdmin = async (id, adminData) => {
  const admin = await adminDB.findAdminById(id);

  if (!admin) {
    throw new AppError('Admin not found', 404);
  }

  const { name, email, password } = adminData;

  // Check duplicate email
  if (email && email !== admin.email) {
    const existingAdmin = await adminDB.findAdminByEmail(email);

    if (existingAdmin) {
      throw new AppError('Email already exists', 409);
    }
  }

  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
  }

  if (email !== undefined) {
    updateData.email = email;
  }

  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  await adminDB.updateAdmin(admin, updateData);

  return await adminDB.findAdminById(id);
};

// Delete Admin
const deleteAdmin = async (id) => {
  const admin = await adminDB.findAdminById(id);

  if (!admin) {
    throw new AppError('Admin not found', 404);
  }

  await adminDB.deleteAdminById(admin);

  return true;
};

module.exports = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
};
