import cryptoJs from 'crypto-js';
import ENV from '../config/index.js';

const { ENDECRYPT_KEY, ENDECRYPT_IV } = ENV;

const { enc, AES } = cryptoJs;

const key = enc.Base64.parse(ENDECRYPT_KEY);
const iv = enc.Base64.parse(ENDECRYPT_IV);

export const encrypt = (value) => {
    return AES.encrypt(value, key, { iv }).toString();
};

export const decrypt = (value) => {
    let decipher = AES.decrypt(value, key, { iv })
    return decipher.toString(enc.Utf8);
};
