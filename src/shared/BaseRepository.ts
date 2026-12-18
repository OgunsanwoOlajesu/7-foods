// import {
//   Types,
//   type ClientSession,
//   type Model,
//   type QueryFilter,
//   type UpdateQuery,
// } from "mongoose";
// import type { PaginationOptions, PaginationResult } from "../types";

// export abstract class BaseRepository<T> {
//   protected constructor(protected readonly model: Model<T>) {}

//   protected isValidId(id: string): boolean {
//     return Types.ObjectId.isValid(id);
//   }

//   async findById(id: string, session?: ClientSession): Promise<T | null> {
//     if (!this.isValidId(id)) return null;
//     return this.model
//       .findById(id)
//       .session(session ?? null)
//       .lean<T>()
//       .exec();
//   }

//   async findOne(
//     filter: QueryFilter<T>,
//     session?: ClientSession,
//   ): Promise<T | null> {
//     return this.model
//       .findOne(filter)
//       .session(session ?? null)
//       .lean<T>()
//       .exec();
//   }
//   async exists(filter: QueryFilter<T>): Promise<boolean> {
//     return (await this.model.exists(filter)) !== null;
//   }
//   async create(data: Partial<T>, session?: ClientSession): Promise<T> {
//     const doc = new this.model(data);
//     await doc.save({ session : session ?? null });
//     return doc.toObject() as T;
//   }
//   async updateById(
//     id: string,
//     update: UpdateQuery<T>,
//     session?: ClientSession,
//   ): Promise<T | null> {
//     if (!this.isValidId(id)) return null;
//     return this.model
//       .findByIdAndUpdate(id, update, { new: true, runValidators: true, session: session ?? null })
//       .lean<T>()
//       .exec();
//   }
//   async paginate(
//     filter: QueryFilter<T>,
//     { page, limit, sort }: PaginationOptions,
//     projection?: string,
//   ): Promise<PaginationResult<T>> {
//     const skip = (page - 1) * limit;
//     const [items, total] = await Promise.all([
//       this.model
//         .find(filter, projection)
//         .sort(sort ?? { createdAt: -1 })
//         .skip(skip)
//         .limit(limit)
//         .lean()
//         .exec(),
//       this.model.countDocuments(filter).exec(),
//     ]);
//     return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
//   }
// }

import {
  isValidObjectId,
  type HydratedDocument,
  type Model,
  type UpdateQuery,
} from "mongoose";

// A REPOSITORY is the only place that talks to the database for one kind of data.
// Services say "give me the user with this email"; they never write database queries.
//
// BaseRepository holds the four things EVERY kind of data needs.
// The <T> means "any kind of data": users, products, orders...


export class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  async findById(id: string) {
    if (!isValidObjectId(id)) return null; // a fake id is simply "not found"
    return this.model.findById(id);
  }

  // Save a new document. The schema rules (required, enum, min...) are checked first.
  async create(data: Record<string, unknown>): Promise<HydratedDocument<T>> {
    const created = await this.model.create(data as any); // "as any": we already validated the data with zod
    return created as HydratedDocument<T>;
  }

  async updateById(id: string, changes: UpdateQuery<T>) {
    if (!isValidObjectId(id)) return null;
    // returnDocument:'after' gives back the UPDATED document; runValidators re-checks the schema rules.
    return this.model.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  async deleteById(id: string) {
    if (!isValidObjectId(id)) return null;
    return this.model.findByIdAndDelete(id);
  }
}