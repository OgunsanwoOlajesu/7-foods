import { app } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";

async function start(): Promise<void> {
  await connectDatabase(env.MONGO_URI);
  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}/api/health`);
  });
}

start().catch((error) => {
  console.error("Could not start the server:", error);
  process.exit(1);
});
