
export const sendSuccessResponse = (res, data, message = 'Request successful') => {
    return res.status(200).json({
        status: true,
        message,
        data,
    });
}

export const sendFailResponse = (res, message = 'Request failed', error = null) => {
    return res.json({
        status: false,
        message,
        error,
    });
}

