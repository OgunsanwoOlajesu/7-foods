import mongoose, { type ClientSession } from "mongoose";
/**
 * A "unit of work": run several database writes so that they ALL succeed or
 * NONE of them happen.
 *
 * Example: placing an order must (1) reduce stock, (2) create the order and
 * (3) empty the cart. If step 2 fails after step 1 succeeded, we would "lose"
 * food stock. A transaction rolls step 1 back automatically.
 *
 * Services depend on the `ITransactionManager` interface, not on Mongoose
 * directly, so unit tests can pass a fake that just calls `work(undefined)`.
 */
export interface ITransactionManager {
  run<R>(work: (session: ClientSession | undefined) => Promise<R>): Promise<R>;
}

export class MongoTransactionManager implements ITransactionManager {
  async run<R>(
    work: (session: ClientSession | undefined) => Promise<R>,
  ): Promise<R> {
    const session = await mongoose.startSession();
    try {
      // withTransaction retries automatically on transient errors (e.g. write conflicts).
      let result!: R;
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }
}
