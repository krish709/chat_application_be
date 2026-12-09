
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./app";
import { connectDatabase, sequelize } from "./config/db";
import User from "./models/User";
import "./models";

async function bootstrap() {
  try {
    // 1. Connect to hosted PostgreSQL
    await connectDatabase();

    console.log("[DATABASE] PostgreSQL connected");

    // 2. Create tables from registered Sequelize models
    await sequelize.sync();

    console.log("[DATABASE] Tables synchronized successfully");

    // 3. Reset stale presence after a server restart
    await User.update(
      {
        isOnline: false,
      },
      {
        where: {
          isOnline: true,
        },
      }
    );

    console.log("[PRESENCE] Reset stale online statuses");

    // 4. Create HTTP server
    const server = http.createServer(app);

    // 5. Initialize Socket.IO
    const io = new Server(server, {
      cors: {
        origin:
          process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST"],
      },
    });

    const { configureSockets } = await import("./sockets");

    configureSockets(io);

    // 6. Start server
    const port = Number(process.env.PORT) || 5000;

    server.listen(port, () => {
      console.log(`[SERVER] API running on port ${port}`);
      console.log("[SOCKET] Socket.IO initialized");
    });

    server.on("error", (error) => {
      console.error("[SERVER ERROR]", error);
    });

  } catch (error) {
    console.error("[SERVER STARTUP ERROR]", error);

    process.exit(1);
  }
}

bootstrap();