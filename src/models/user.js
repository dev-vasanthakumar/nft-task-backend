import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    address: {
      type: String,
      default: '',
      index: true,
    },
    status: {
      type: Boolean,
      default: true
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model('User', userSchema, 'User');
