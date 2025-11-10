import Moralis from 'moralis';
import { NFTs } from '../models/index.js';

(async () => {
    await Moralis.start({
        apiKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6ImY4ODIwYjhiLWQ2MzAtNDBiNS04OTIwLTJjNWEzY2U2NDJkNSIsIm9yZ0lkIjoiMzY3ODE2IiwidXNlcklkIjoiMzc4MDIwIiwidHlwZUlkIjoiZDVlYThlMzQtNjk4Yi00MTNlLWEwODgtNjYzNWI4NzQxMTY3IiwidHlwZSI6IlBST0pFQ1QiLCJpYXQiOjE3MDIzNTU2NTAsImV4cCI6NDg1ODExNTY1MH0.OScYSbbCT0v04H_CGHtUMnXTuu39hjA6H9gjC4H4fSg'
    })
})();

export const getNFTsFromMoralis = async (walletAddress) => {
    try {

        const options = {
            // chain: '0x4268',
            chain: "0xaa36a7",
            format: "decimal",
            mediaItems: true,
            address: walletAddress
        };
        const nfts = await Moralis.EvmApi.nft.getWalletNFTs(options);

        return nfts.raw;
    } catch (error) {
        console.error('Error fetching NFTs:', error.message);
    }
};

export const updateUserOwnedNFTsFromMoralis = async (walletAddress) => {
    try {
        if (!walletAddress) return false;
        const nfts = await getNFTsFromMoralis(walletAddress)

        let nftDatas = [];
        if(!nfts) return;
        for (let nft of nfts?.result) {
            const metadata = nft.metadata ? JSON.parse(nft.metadata) : null;
            if (metadata) {
                const nftData = {
                    type: 'imported',
                    nftId: nft.token_id,
                    contractAddress: nft.token_address,
                    nftName: metadata?.name,
                    asset: metadata?.image,
                    description: metadata?.description,
                    supply: nft.amount,
                    ipfsHash: nft.token_uri,
                    owners: [{ address: nft.owner_of, quantity: nft.amount }],
                };
                nftDatas.push(nftData);
            }
        }

        nftDatas = nftDatas.reduce((acc, cur) => {
            let contractAddress = cur.contractAddress?.toLowerCase();
            if (acc[contractAddress]) {
                acc[contractAddress].push(cur);
            } else {
                acc[contractAddress] = [cur];
            }

            return acc;
        }, {});
        let nftResp = [];

        for (let contract of Object.keys(nftDatas)) {
            let nftIds = await NFTs.find({ contractAddress: contract }).distinct('nftId');
            let nftsDatas = nftDatas[contract].filter(nft => {
                return !nftIds.includes(Number(nft.nftId))
            });

            nftResp = [...nftResp, ...(nftsDatas)];
        }

        await NFTs.insertMany(nftResp);

    } catch (err) {
        console.error(err);
    }
};