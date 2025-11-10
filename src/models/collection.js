import { Schema, model } from 'mongoose';

const schemaDefinition = new Schema({
    type: { type: String, default: "", index: 1 },
    collectionName: { type: String, default: "", index: 1 },
    categoryName: { type: String, default: "", index: 1 },
    contractAddress: { type: String, default: "", index: 1 },
    royaltyFee: { type: Number, default: "5", index: 1 },
    description: { type: String, default: "", index: 1 },
    creator: { type: String, default: "", lowercase: true, index: 1 },
    chain: { type: String, default: "", index: 1 },
    totalItems: { type: Number, default: 0, index: 1 },
    listedItems: { type: Number, default: 0, index: 1 },

});

const collectionSchema = new Schema(
    schemaDefinition,
    {
        timestamps: true,
        versionKey: false,
    }
);

export default model('Collection', collectionSchema, 'Collection');