const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { sendSuccessResponse } = require('../utils/apiResponse');

const buildAuthPayload = (user) => ({
  user,
  token: user.generateAuthToken(),
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      throw new ApiError(409, 'A user with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    return sendSuccessResponse(res, {
      statusCode: 201,
      message: 'User registered successfully',
      data: buildAuthPayload(user),
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const userObject = user.toObject();
    delete userObject.password;

    return sendSuccessResponse(res, {
      message: 'Login successful',
      data: {
        user: userObject,
        token: user.generateAuthToken(),
      },
    });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res, next) => {
  try {
    return sendSuccessResponse(res, {
      data: req.user,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  me,
};
