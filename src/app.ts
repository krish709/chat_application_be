
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import chatRoutes from "./routes/chat.routes";
import messageRoutes from "./routes/message.routes";

const app = express();

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  const startedAt = Date.now();

  console.log(
    `\n[HTTP IN] ${new Date().toISOString()} ${req.method} ${req.originalUrl}`
  );

  res.on("finish", () => {
    const elapsed = Date.now() - startedAt;

    const level =
      res.statusCode >= 500 ? "ERROR" :
      res.statusCode >= 400 ? "WARN" : "INFO";

    const log =
      level === "ERROR" ? console.error :
      level === "WARN" ? console.warn : console.log;

    log(
      `[HTTP OUT] ${level} ${req.method} ${req.originalUrl} ${res.statusCode} - ${elapsed}ms`
    );
  });

  next();
});

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    success: true,
    status: "ok",
    service: "connect-chat-api",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  console.warn(`[NOT FOUND] ${req.method} ${req.originalUrl}`);

  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler - always last
app.use((
  error: any,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const statusCode = Number(error?.statusCode || error?.status || 500);

  console.error("\n========== API ERROR ==========");
  console.error("Time:", new Date().toISOString());
  console.error("Method:", req.method);
  console.error("URL:", req.originalUrl);
  console.error("Status:", statusCode);
  console.error("Name:", error?.name || "UnknownError");
  console.error("Message:", error?.message || "Unknown error");

  if (error?.stack) {
    console.error("Stack:\n", error.stack);
  }

  if (error?.original?.sqlMessage) {
    console.error("MySQL:", error.original.sqlMessage);
  }

  if (error?.original?.code) {
    console.error("MySQL code:", error.original.code);
  }

  console.error("===============================\n");

  if (res.headersSent) return;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error. Check the backend console for details."
        : error?.message || "Request failed",
  });
});

export default app;
