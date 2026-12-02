const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const adminDB = require('../admin/admin.db');
const AppError = require('../../utils/app-error');
const getJwtConfig = require('../../config/jwt.config');

const login = async ({ email, password, loginAs = 'admin' }) => {

  if (loginAs !== 'admin') {
    throw new AppError(
      `Login for ${loginAs} accounts is not available yet`,
      501
    );
  }

  const admin = await adminDB.findAdminByEmail(email);

  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const { secret, expiresIn, algorithm } = getJwtConfig();

  const token = jwt.sign(
    {
      id: admin.id,
      loginAs: 'admin',
    },
    secret,
    {
      expiresIn,
      algorithm,
    }
  );

  return {
    token,
    expiresIn,
    user: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      loginAs: 'admin',
    },
  };
};

const getProfile = async (id, loginAs) => {
  try{

    if(loginAs !== 'admin') {
      throw new AppError(
        `Profile fetching for ${loginAs} accounts is not available yet`,
        501
      );
    }
    const admin = await adminDB.findAdminById(id);

    if (!admin) {
      throw new AppError('Admin not found', 404);
    }
    
    return admin;
    
  }catch (error) {
    throw new AppError('Error fetching profile', 500);
  }
}

module.exports = {
  login,
  getProfile
};