import { Schema, model } from "mongoose";

const NFTSchema = new Schema(
    {
        name: { type: String, required: true },
        description: { type: String },
        image: { type: String, required: true },
        externalLink: { type: String, default: "" },

        chain: { type: String, enum: ["polygon"], default: "polygon" },
        contractAddress: { type: String },
        tokenURI: { type: String },
        nftId: { type: Number, default: 1 },
        supply: { type: Number, default: 1 },
        price: { type: Number },

        creator: { type: String },
        owner: { type: String },
        isMinted: { type: Boolean, default: true },
        isInSale: { type: Boolean, default: false },

        collectionName: { type: String },
        metadata: { type: Object },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

export default model("NFT", NFTSchema, "NFT");
