
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";

import ChatMember from "../models/ChatMember";
import Message from "../models/Message";
import User from "../models/User";

interface AuthSocket extends Socket {
  userId?: number;
}

export function configureSockets(io: Server) {

  // JWT authentication for Socket.IO
  io.use((socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const secret = process.env.JWT_SECRET;

      if (!secret) {
        return next(new Error("JWT secret is not configured"));
      }

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, secret) as {
        userId: number;
      };

      socket.userId = Number(decoded.userId);

      next();

    } catch (error) {
      console.error("[SOCKET AUTH ERROR]", error);
      next(new Error("Invalid socket token"));
    }
  });

  // Socket connection
  io.on("connection", (socket: AuthSocket) => {

    const userId = socket.userId!;

    console.log(`[SOCKET CONNECTED] User ID: ${userId}`);

    void (async () => {
      try {
        // Each user's sockets share a private room
        socket.join(`user:${userId}`);

        await User.update(
          {
            isOnline: true,
            lastSeen: null,
          },
          {
            where: { id: userId },
          }
        );

        console.log(`[ONLINE] User ${userId} is online`);

        // Notify all connected clients
        io.emit("user_online", {
          userId: String(userId),
        });

      } catch (error) {
        console.error("[USER ONLINE ERROR]", error);
      }
    })();

    // Join chat room
    socket.on(
      "join_chat",
      async (rawChatId: string | number) => {
        try {
          const chatId = Number(rawChatId);

          const membership = await ChatMember.findOne({
            where: {
              chatId,
              userId,
            },
          });

          if (membership) {
            socket.join(`chat:${chatId}`);
          }

        } catch (error) {
          console.error("[JOIN CHAT ERROR]", error);
        }
      }
    );

    // Leave chat room
    socket.on(
      "leave_chat",
      (rawChatId: string | number) => {
        socket.leave(`chat:${Number(rawChatId)}`);
      }
    );

    // Send message event
    socket.on(
      "send_message",
      async (
        payload: {
          chatId: string | number;
          messageId: string | number;
        },
        ack?: (result: unknown) => void
      ) => {
        try {
          const chatId = Number(payload.chatId);
          const messageId = Number(payload.messageId);

          const membership = await ChatMember.findOne({
            where: { chatId, userId },
          });

          const message = await Message.findOne({
            where: {
              id: messageId,
              chatId,
              senderId: userId,
            },
          });

          if (!membership || !message) {
            ack?.({
              ok: false,
              message: "Message not authorized",
            });
            return;
          }

          const sender = await User.findByPk(userId, {
            attributes: [
              "id",
              "username",
              "profileImage",
            ],
          });

          const serialized = {
            _id: String(message.id),
            chat: String(chatId),
            content: message.content,
            createdAt: message.createdAt,
            sender: sender
              ? {
                  _id: String(sender.id),
                  username: sender.username,
                  profileImage: sender.profileImage,
                }
              : null,
          };

          io.to(`chat:${chatId}`).emit(
            "new_message",
            serialized
          );

          ack?.({ ok: true });

        } catch (error) {
          console.error("[SEND MESSAGE SOCKET ERROR]", error);

          ack?.({
            ok: false,
            message: "Could not broadcast message",
          });
        }
      }
    );

    // Typing event
    socket.on(
      "typing",
      async (rawChatId: string | number) => {
        try {
          const chatId = Number(rawChatId);

          const membership = await ChatMember.findOne({
            where: { chatId, userId },
          });

          if (membership) {
            socket.to(`chat:${chatId}`).emit("typing", {
              chatId: String(chatId),
              userId: String(userId),
            });
          }

        } catch (error) {
          console.error("[TYPING ERROR]", error);
        }
      }
    );

    // Stop typing
    socket.on(
      "stop_typing",
      (rawChatId: string | number) => {
        const chatId = Number(rawChatId);

        socket.to(`chat:${chatId}`).emit("stop_typing", {
          chatId: String(chatId),
          userId: String(userId),
        });
      }
    );

    // Disconnect event
    socket.on("disconnect", () => {

      console.log(`[SOCKET DISCONNECTED] User ID: ${userId}`);

      void (async () => {
        try {
          // Check whether this user has another active connection
          const activeSockets = await io
            .in(`user:${userId}`)
            .fetchSockets();

          if (activeSockets.length === 0) {

            const lastSeen = new Date();

            await User.update(
              {
                isOnline: false,
                lastSeen,
              },
              {
                where: { id: userId },
              }
            );

            console.log(`[OFFLINE] User ${userId} is offline`);

            io.emit("user_offline", {
              userId: String(userId),
              lastSeen: lastSeen.toISOString(),
            });
          }

        } catch (error) {
          console.error("[USER OFFLINE ERROR]", error);
        }
      })();
    });
  });
}