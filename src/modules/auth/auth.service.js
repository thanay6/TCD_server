const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const adminDB = require('../admin/admin.db');
const AppError = require('../../utils/app-error');
const getJwtConfig = require('../../config/jwt.config');
const db = require('../../config/sequelize')
const userRepo = require('../users/userRepository')

const Role = Object.freeze({
  ADMIN: "admin",
  CLIENT: "client",
  CONSULTANT: "consultant",
});


const login = async ({ email, password, loginAs = Role.ADMIN }) => {

  let user;

  if (loginAs === Role.ADMIN) {
    user = await adminDB.findAdminByEmail(email);
  }
  else {
    user = await userRepo.findByEmail(email)
  }

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const { secret, expiresIn, algorithm } = getJwtConfig();

  const token = jwt.sign(
    {
      id: user.id,
      loginAs,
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
      id: user.id,
      name: user.name,
      email: user.email,
      loginAs: loginAs,
    },
  };
};

const getProfile = async (id, loginAs) => {
  try {
    let user;
    let role;

    if (loginAs === Role.ADMIN) {
      user = await adminDB.findAdminById(id);
      role = Role.ADMIN;
    } else {
      user = await userRepo.findById(id);

      if (user) {
        role = user.role;
      }
    }

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const userData = user.get({ plain: true });

    return {
      user: {
        ...userData,
        role
      }
    };

  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError('Error fetching profile', 500);
  }
};

module.exports = {
  login,
  getProfile,
  Role
};