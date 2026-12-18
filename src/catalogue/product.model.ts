import { InferSchemaType, Schema, model } from "mongoose";

const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
    description:{ type: String, default:'' },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 }, // how many we have left
    // Relationship we store only the id of the category and the seller
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true},
    seller: { type: Schema.Types.ObjectId, ref: 'User', required: true},
    isActive: { type: Boolean, default: true },
    },
 {timestamps: true},
)

productSchema.index({
    category: 1,
    price: 1
})

export type IProduct = InferSchemaType<typeof productSchema>;
export const Product = model <IProduct> ('Product', productSchema)
