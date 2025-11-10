import { Schema, model, Types } from 'mongoose';

const transactionSchema = new Schema(
  {
    nft: { type: Types.ObjectId, ref: 'NFT', required: true },
    type: { type: String, enum: ['buy'], default: 'buy' },
    address: { type: String, required: true, lowercase: true },
    quantity: { type: Number, default: 1, min: 1 },
    price: { type: Number, required: true, min: 0 },
    txnHash: { type: String, required: true },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    blockNumber: { type: Number },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model('Transaction', transactionSchema);
