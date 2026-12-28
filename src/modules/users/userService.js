const userRepository = require("./userRepository");
const bcrypt = require("bcrypt")



const createUser = async (data) => {

    const {name, email, password, role} = data;
    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }

    const password_hash = await bcrypt.hash(password, 10);
    data = { name, email, password: password_hash, role }

    return await userRepository.create(data);
};

const getUserById = async (id) => {
    const user = await userRepository.findById(id);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

const getAllUsers = async (query) => {

    console.log(query);
    
    return await userRepository.findAll(query);
};

const updateUser = async (id, data) => {
    const user = await getUserById(id);

    if (data.email && data.email !== user.email) {
        const existingUser = await userRepository.findByEmail(data.email);

        if (existingUser) {
            const error = new Error("Email already registered");
            error.statusCode = 409;
            throw error;
        }
    }

    return await userRepository.update(user, data);
};

const updateUserStatus = async (id, status) => {
    const user = await getUserById(id);

    return await userRepository.updateStatus(user, status);
};

const deleteUser = async (id) => {
    const user = await getUserById(id);

    await userRepository.remove(user);

    return {
        message: "User deleted successfully",
    };
};

module.exports = {
    createUser,
    getUserById,
    getAllUsers,
    updateUser,
    updateUserStatus,
    deleteUser,
};