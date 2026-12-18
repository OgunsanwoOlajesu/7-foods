import Redis from "ioredis";
import { logger } from "../utils/loggers";

export function createRedisClient(url: string): Redis {
  const client = new Redis(url, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    lazyConnect: false,
  });
  client.on("ready", () => logger.info("redis connected"));
  client.on("error", (err) =>logger.error({ err: err.message },("Redis error") ),
  );
  return client;
}
