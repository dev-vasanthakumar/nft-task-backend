import Joi from 'joi';

// GET /api/v1/user/login-status
export const loginStatusSchema = {
    query: Joi.object({
        address: Joi.string().required().label('User address'),
    })
};

// GET /api/v1/user/connect-wallet && GET /api/v1/user/logout
export const mutateWalletStatusSchema = {
    body: Joi.object({
        address: Joi.string().required().label('User address'),
        type: Joi.string().label('Type'),
    })
};

// POST /api/v1/user/send-verify-link
export const sendEmailVerifyLinkSchema = {
    body: Joi.object({
        email: Joi.string().email().required().label('Email'),
    })
};

export const userLoginSchema = {
    body: Joi.object({
        email: Joi.string().required().email().label('Email'),
        password: Joi.string().required().label('Password'),
    })
};