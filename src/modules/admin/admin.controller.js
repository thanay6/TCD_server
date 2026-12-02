const adminService = require('./admin.service');
const { successResponse } = require('../../utils/response');

const createAdmin = async (req, res) => {
  const admin = await adminService.createAdmin(req.body);

  return res.status(201).json(successResponse('Admin created successfully', {
    id: admin.id,
    name: admin.name,
    email: admin.email,
  }));
};

const getAllAdmins = async (req, res) => {
  const admins = await adminService.getAllAdmins();

  return res.status(200).json(
    successResponse('Admins fetched successfully', admins)
  );
};

const getAdminById = async (req, res) => {
  const admin = await adminService.getAdminById(req.params.id);

  return res.status(200).json(
    successResponse('Admin fetched successfully', admin)
  );
};

const updateAdmin = async (req, res) => {
  const admin = await adminService.updateAdmin(
    req.params.id,
    req.body
  );

  return res.status(200).json(
    successResponse('Admin updated successfully', admin)
  );
};

const deleteAdmin = async (req, res) => {
  await adminService.deleteAdmin(req.params.id);

  return res.status(200).json(
    successResponse('Admin deleted successfully')
  );
};

module.exports = {
  createAdmin,
  getAllAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
};