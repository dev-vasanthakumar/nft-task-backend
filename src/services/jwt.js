import jwt from 'jsonwebtoken';
import ENV from '../config/index.js';

const { sign, verify } = jwt;
const { JWT_SECRET_KEY } = ENV;

export const generateJwt = (payload) => {

    const token = sign(payload, JWT_SECRET_KEY)

    return token;
}

export const verifyJwt = (token, secret = JWT_SECRET_KEY) => {
    try {
        const decodedPayload = verify(token, secret);

        return {
            status: true,
            result: decodedPayload
        };
    } catch (err) {

        let errMsg = String(err).split(': ')[1];
        return {
            status: false,
            error: errMsg
        };
    }
}
