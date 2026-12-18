import { isValidObjectId } from "mongoose";
import { BaseRepository } from "../shared/BaseRepository";
import { Product, type IProduct } from "../catalogue/product.model";

export class ProductRepository extends BaseRepository<IProduct> {
  constructor() {
    super(Product);
  }
  async search(filter: Record<string, unknown>, page: number, limit: number) {
    // Run both database questions at the same time.
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .populate("category", "name slug") // swap the stored id for the category's name and slug
        .populate("seller", "name") // ...and the seller's name
        .sort({ createdAt: -1 }) // newest first
        .skip((page - 1) * limit) // skip the earlier pages
        .limit(limit), // take only one page
      this.model.countDocuments(filter),
    ]);
    return { items, total };
  }

  async findDetailed(id: string) {
    if (!isValidObjectId(id)) return null; // a fake id is simply "not found"
    return this.model
      .findOne({ _id: id, isActive: true })
      .populate("category", "name slug")
      .populate("seller", "name");
  }
  findManyByIds(ids: string[]) {
    return this.model.find({ _id: { $in: ids } });
  }
  countByCategory(categoryId: string) {
    return this.model.countDocuments({ category: categoryId, isActive: true });
  }
  async reserveStock(productId: string, quantity: number): Promise<boolean> {
    const result = await this.model.updateOne(
      { _id: productId, isActive: true, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
    );
    return result.modifiedCount === 1;
  }

  // Put stock back (when an order fails or is cancelled).
  async releaseStock(productId: string, quantity: number): Promise<void> {
    await this.model.updateOne(
      { _id: productId },
      { $inc: { stock: quantity } },
    );
  }
}
