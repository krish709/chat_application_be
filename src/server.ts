
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "./app";
import { connectDatabase } from "./config/db";
import User from "./models/User";
import "./models";

async function bootstrap() {
  try {
    await connectDatabase();

    // Reset stale presence after a server restart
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

    const server = http.createServer(app);

    const io = new Server(server, {
      cors: {
        origin:
          process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
      },
    });

    const { configureSockets } = await import("./sockets");

    configureSockets(io);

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