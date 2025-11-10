import { Users } from '../models/index.js';
import { verifyJwt } from '../services/jwt.js';

export async function verifyUserAuthToken(req, res, next) {
    try {
        let authToken = req.headers.authorization?.replace('Bearer ', '');
        if (!authToken || authToken == 'null' || authToken == 'undefined') {
            return res.json({ status: false, message: 'Auth token required' });
        }

        let { status, result, error } = verifyJwt(authToken);
        if (!status) {
            return res.json({ status: false, message: 'Unauthorized!', error });
        }

        const userId = result?.userId
        let user = await Users.exists(({ _id: userId }));
        if (!user) {
            return res.json({ status: false, message: 'Unauthorized!!', error });
        }

        req.userId = result?.userId
        next();

    } catch (err) {
        res.json({
            status: false,
            message: 'Error occurred while verifying token',
            error: err.message,
        })
    }
};

export async function decodeUserAuthToken(req, res, next) {
    try {
        let authToken = req.headers.authorization?.replace('Bearer ', '');
        if (!authToken || authToken == 'null' || authToken == 'undefined') {
            return next();
        }

        let { status, result, error } = verifyJwt(authToken);
        if (!status) {
            return res.json({ status: false, message: 'Unauthorized!', error });
        }

        const userId = result?.userId
        let user = await Users.exists(({ _id: userId }));
        if (!user) {
            return res.json({ status: false, message: 'Unauthorized!!' });
        }

        req.userId = user._id;
        next();

    } catch (err) {
        res.json({
            status: false,
            message: 'Error occurred while verifying token',
            error: err.message,
        })
    }
};
