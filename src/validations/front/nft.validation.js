import Joi from 'joi';

export const mutateNftFavoriteSchema = {
    body: Joi.object({
        id: Joi.string().required().label('NFT Id'),
    })
};

export const getMessageHashSchema = {
    body: Joi.object({
        contractAddress: Joi.string().required().label('Contract address'),
        userAddress: Joi.string().required().label('User address'),
        ids: Joi.array().required().label('IDs'),
        amounts: Joi.array().required().label('Amounts'),
        totalAmount: Joi.string().required().label('Total amount'),
        deadline: Joi.number().required().label('Deadline'),
        data: Joi.string().required().label('data'),
    })
};

export const reportSchema = {
    body: Joi.object({
        id: Joi.string().required().label('ID'),
        type: Joi.string().required().label('type'),
        reason: Joi.string().required().label('Reason'),
    })
};