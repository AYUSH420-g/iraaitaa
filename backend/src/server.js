import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

const app = createApp();

async function startServer() {
  try {
    await connectDatabase();
    const server = app.listen(env.port, () => {
      console.log(`Iraaitaa backend listening on http://localhost:${env.port}`);
    });

    // Mitigate slowloris and hanging connection attacks
    server.requestTimeout = 30_000;
    server.headersTimeout = 15_000;
    server.keepAliveTimeout = 65_000;

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("Failed to start server:", err);
    await disconnectDatabase();
    process.exit(1);
  }
}

startServer();
