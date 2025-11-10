import { NFTs, Users } from '../../models/index.js';
import { generateJwt } from '../../services/jwt.js';
import { sendFailResponse, sendSuccessResponse } from '../../services/response.js';

export async function connectWallet(req, res) {
    try {

        const { address, wallet } = req.body;
        let user = await Users.findOne({ address: new RegExp(address, 'i') }, { address: 1 });
        if (!user) {
            user = await Users.create({ address, wallet });
        };

        let authToken = generateJwt(
            {
                userId: user._id.toString(),
                role: 'user',
                expiryAt: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
            }
        );

        res.json({
            status: true,
            message: 'Wallet connected successfully',
            data: {
                authToken,
            }
        });
    } catch (error) {
        res.json({ status: false, message: 'An error occurred', error: error.message });
    }
}

export const userProfile = async (req, res) => {
    try {

        const userId = req.userId;
        const { address } = req.query;
        let query = { _id: userId, isSpam: { $ne: true } }
        if (address) {
            query = { address: new RegExp(address, 'i') };
        }
        let user = await Users.findOne(
            query,
            {
                trackStatus: 0,
                trackStatusCount: 0,
                isLoggedIn: 0,
            }
        ).lean();
        if (!user) {
            return sendFailResponse(res, 'User not found!');
        };
        if (user.isSpam) {
            return sendFailResponse(res, 'Profile has been reported');
        };

        sendSuccessResponse(res, { ...user, canReport: true, });
    } catch (err) {
        return sendFailResponse(res, 'An error occurred', err.message);
    }
};

export const getOwnedNFTs = async (req, res) => {
    try {
        const address = req.params.address;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const query = { owner: new RegExp(address, 'i') };
        console.log("query:", query)
        const projection = {
            name: 1,
            description: 1,
            image: 1,
            externalLink: 1,
            chain: 1,
            contractAddress: 1,
            tokenURI: 1,
            nftId: 1,
            supply: 1,
            price: 1,
            creator: 1,
            owner: 1,
            isMinted: 1,
            isInSale: 1,
            collectionName: 1,
        };

        const total = await NFTs.countDocuments(query);
        const nfts = await NFTs.find(query, projection)
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        return res.json({
            status: true,
            message: "Success",
            nfts,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: "Error occurred",
            error: error.message,
        });
    }
};

export const listNFTs = async (req, res) => {
    try {
        const {
            owner,
            isInSale,
            collection,
            limit = 20,
            page = 1,
        } = req.query;

        const query = {};

        if (owner) query.owner = owner;
        if (isInSale !== undefined) query.isInSale = isInSale === "true";
        if (collection) query.collectionName = collection;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const nfts = await NFTs.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await NFTs.countDocuments(query);

        res.status(200).json({
            status: true,
            message: "NFTs retrieved successfully",
            data: nfts,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("❌ Error listing NFTs:", error);
        res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message,
        });
    }
};

export const listNFTToMarketplace = async (req, res) => {
    try {
        const { nftId, price, seller, contractAddress } = req.body;

        if (!nftId || !price || !seller || !contractAddress) {
            return res.status(400).json({ status: false, message: "Missing required fields" });
        }

        const nft = await NFTs.findOne({ contractAddress: new RegExp(contractAddress, "i"), nftId });
        if (!nft) {
            return res.status(404).json({ status: false, message: "NFT not found" });
        }

        nft.price = price;
        nft.isInSale = true;
        nft.owner = seller;
        nft.contractAddress = contractAddress;

        await nft.save();

        return res.status(200).json({
            status: true,
            message: "NFT listed for sale",
            data: nft,
        });
    } catch (error) {
        console.error("Error listing NFT:", error);
        res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message,
        });
    }
};

export const cancelListing = async (req, res) => {
    try {
        const { listingId } = req.body;

        if (!listingId) {
            return res.status(400).json({ status: false, message: "ID is required" });
        }

        const nft = await NFTs.findOne({ _id: listingId });
        if (!nft) {
            return res.status(404).json({ status: false, message: "NFT not found" });
        }

        nft.price = undefined;
        nft.isInSale = false;

        await nft.save();

        return res.status(200).json({
            status: true,
            message: "Listing cancelled",
            data: nft,
        });
    } catch (error) {
        console.error("Error occured during cancel listing NFT:", error);
        res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message,
        });
    }
};

