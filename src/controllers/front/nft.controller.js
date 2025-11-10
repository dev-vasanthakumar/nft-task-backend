import { NFTs, Transactions } from "../../models/index.js";

export const getNextNftId = async (req, res) => {
    try {
        const lastNFT = await NFTs.findOne().sort({ nftId: -1 }).select("nftId");
        const nextId = lastNFT?.nftId ? lastNFT.nftId + 1 : 1;

        res.status(200).json({
            status: true,
            nextId,
        });
    } catch (error) {
        console.error("Error fetching next NFT ID:", error);
        res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message,
        });
    }
};

export const createNFT = async (req, res) => {
    try {
        const { name, description, image, tokenURI, nftId, txHash, walletAddress, contractAddress, externalLink } = req.body;

        if (!name || !description || !image || !tokenURI || !txHash || !walletAddress || !contractAddress) {
            return res.status(400).json({ status: false, message: "Missing required fields" });
        }

        const newNFT = new NFTs({
            name,
            description,
            image,
            tokenURI,
            txHash,
            nftId,
            creator: walletAddress,
            owner: walletAddress,
            contractAddress,
            externalLink: externalLink || "",
            createdAt: new Date(),
        });

        await newNFT.save();

        return res.status(201).json({
            status: true,
            message: "NFT created successfully",
            data: newNFT,
        });
    } catch (error) {
        console.error("Error creating NFT:", error);
        return res.status(500).json({
            status: false,
            message: "Server error",
            error: error.message,
        });
    }
};

export const getNFTList = async (req, res) => {
    try {
        const userId = req.userId; // optional, if using auth
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const query = { isMinted: true, isInSale: true };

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

export const getTransactions = async (req, res) => {
    try {
        let { id } = req.params;
        let { search, page = 1, size = 10 } = req.query;

        const limit = parseInt(size);
        const skip = (parseInt(page) - 1) * limit;

        let query = { nft: id, status: 'success' };
        if (search) {
            query.nftName = new RegExp(search, 'i');
        }
        const projection = {
            _id: 0,
            user: 1,
            type: 1,
            address: 1,
            quantity: 1,
            price: 1,
            txnHash: 1,
            createdAt: 1,
        };

        const txns = await Transactions
            .find(query, projection)
            .populate('user', 'name')
            .skip(skip)
            .limit(limit)
            .sort({ _id: -1 });

        if (txns.length === 0) {
            return res.json({
                status: false,
                message: 'No data found!',
            });
        }

        const txnsCount = await Transactions.countDocuments(query);

        return res.json({
            status: true,
            message: 'Success',
            count: txnsCount,
            data: txns,
        });
    } catch (error) {
        return res.json({
            status: false,
            message: 'Error Occurred!',
            error: error.message,
        });
    }
};

export const buyNFT = async (req, res) => {
    try {
        const { nftId, address, price, txnHash } = req.body;

        // Validate input
        if (!nftId || !address || !price || !txnHash) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Create transaction record
        const transaction = new Transactions({
            nft: nftId,
            address,
            price,
            txnHash,
            status: 'success',
        });

        await transaction.save();

        // Update NFT ownership or availability
        await NFTs.findByIdAndUpdate(nftId, { owner: address, isInSale: false });

        res.status(201).json({ message: 'NFT purchase successfully', transaction });
    } catch (err) {
        console.error('Buy NFT error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};