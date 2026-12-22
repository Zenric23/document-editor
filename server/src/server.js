import { buildApp } from "./app.js";
import { connectDatabase } from "./database/connection.js";
import { env } from "./config/env.js";

async function start() {
  try {
    await connectDatabase();

    const app = await buildApp();

    await app.listen({
      port: env.port,
      host: "0.0.0.0",
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

start();
