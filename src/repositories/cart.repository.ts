import { ClientSession } from "mongoose";
import { BaseRepository } from "../shared/BaseRepository";
import { Cart, type ICart } from "../cart/cart.model";

export type CartItem = { product: unknown; quantity: number };

export class CartRepository extends BaseRepository<ICart> {
  constructor() {
    super(Cart);
  }

  findByUser(userId: string, session?: ClientSession) {
    const query = Cart.findOne({ user: userId });
    return session ? query.session(session) : query;
  }
  saveItems(userId: string, items: CartItem[], session?: ClientSession) {
    return this.model.findOneAndUpdate(
      { user: userId },
      { $set: { items } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        ...(session ? { session } : {}),
      },
    );
  }
  clear(userId: string, session?: ClientSession) {
    return Cart.updateOne(
      { user: userId },
      { $set: { items: [] } },
      session ? { session } : {},
    );
  }
}
