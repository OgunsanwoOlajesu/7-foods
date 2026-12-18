import { InferSchemaType, Schema, model } from "mongoose";

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: { type: String, required: true, unique: true, lowercase: true },
    isActive: { type: Boolean, required: true },
  },
  { timestamps: true },
);

export type ICategory = InferSchemaType<typeof categorySchema>;
export const Category = model<ICategory>('Category', categorySchema)