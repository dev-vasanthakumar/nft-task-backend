import { PinataSDK } from 'pinata-web3';
import ENV from '../config/index.js';

const pinata = new PinataSDK({
    pinataJwt: ENV.PINATA_JWT,
    pinataGateway: ENV.GATEWAY_URL
})

const getJsonName = (str) => {
    return str.toLowerCase().replace(/\s+/g, '');
}

export const uploadMetadataInIPFS = async (metadata) => {
    try {

        const result = await pinata.upload.json(
            metadata,
            {
                pinataMetadata: {
                    name: getJsonName(metadata.name),
                },
            }
        );

        const ipfsCid = result.IpfsHash;
        const ipfsUrl = 'https://ipfs.io/ipfs/' + ipfsCid;

        return ipfsUrl;

    } catch (error) {
        console.error("Error uploading metadata:", error);
        throw new Error(error);
    }
};
