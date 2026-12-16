const userService = require("./userService");

const createUser = async (req, res, next) => {
    try {
        
        
        const user = await userService.createUser(req.body);

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const getUserById = async (req, res, next) => {
    try {
        const user = await userService.getUserById(
            Number(req.params.id)
        );

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const result = await userService.getAllUsers(req.query);

        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: result.rows,
            pagination: {
                total: result.count,
                page: req.query.page,
                limit: req.query.limit,
                totalPages: Math.ceil(
                    result.count / req.query.limit
                ),
            },
        });
    } catch (error) {
        next(error);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(
            Number(req.params.id),
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const updateUserStatus = async (req, res, next) => {
    try {
        const user = await userService.updateUserStatus(
            Number(req.params.id),
            req.body.status
        );

        return res.status(200).json({
            success: true,
            message: "User status updated successfully",
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const deleteUser = async (req, res, next) => {
    try {
        const result = await userService.deleteUser(
            Number(req.params.id)
        );

        return res.status(200).json({
            success: true,
            message: result.message,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createUser,
    getUserById,
    getAllUsers,
    updateUser,
    updateUserStatus,
    deleteUser,
};