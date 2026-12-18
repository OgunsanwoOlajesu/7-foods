import { InferSchemaType, Schema, model } from "mongoose";

const refreshTokenSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  tokenHash: {
    type: String,
    required: true,
    unique: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
});

refreshTokenSchema.index({
    expiresAt: 1 
},
{ expireAfterSeconds: 0 });

export type IRefreshToken = InferSchemaType<typeof refreshTokenSchema>;
export const RefreshToken = model <IRefreshToken>('RefreshToken', refreshTokenSchema)
