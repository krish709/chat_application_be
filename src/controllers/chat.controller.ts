import { Response } from "express";
import { Op } from "sequelize";
import Chat from "../models/Chat";
import ChatMember from "../models/ChatMember";
import User from "../models/User";
import Message from "../models/Message";
import { AuthRequest } from "../middleware/auth";

async function chatResponse(chat: Chat) {
  const memberRows = await ChatMember.findAll({ where: { chatId: chat.id } });
  const members = await User.findAll({ where: { id: memberRows.map((m) => m.userId) }, attributes: ["id", "username", "email", "profileImage", "isOnline", "lastSeen"] });
  const latest = await Message.findOne({ where: { chatId: chat.id }, order: [["createdAt", "DESC"]] });
  let latestMessage: any = undefined;
  if (latest) {
    const sender = await User.findByPk(latest.senderId, { attributes: ["id", "username"] });
    latestMessage = { _id: String(latest.id), chat: String(latest.chatId), content: latest.content, createdAt: latest.createdAt, sender: sender ? { _id: String(sender.id), username: sender.username } : null };
  }
  return {
    _id: String(chat.id), chatName: chat.chatName, isGroupChat: chat.isGroupChat,
    members: members.map((m) => ({ _id: String(m.id), username: m.username, email: m.email, profileImage: m.profileImage, isOnline: m.isOnline, lastSeen: m.lastSeen })),
    latestMessage
  };
}

export async function getChats(req: AuthRequest, res: Response) {
  const memberships = await ChatMember.findAll({ where: { userId: req.userId } });
  const chats = await Chat.findAll({ where: { id: memberships.map((m) => m.chatId) }, order: [["updatedAt", "DESC"]] });
  return res.json({ chats: await Promise.all(chats.map(chatResponse)) });
}

export async function createChat(req: AuthRequest, res: Response) {
  const userId = Number(req.body.userId);
  if (!userId || userId === req.userId) return res.status(400).json({ message: "A valid recipient is required" });
  const recipient = await User.findByPk(userId);
  if (!recipient) return res.status(404).json({ message: "User not found" });

  const ownMemberships = await ChatMember.findAll({ where: { userId: req.userId } });
  const otherMemberships = await ChatMember.findAll({ where: { userId } });
  const otherChatIds = new Set(otherMemberships.map((m) => m.chatId));
  const existingId = ownMemberships.find((m) => otherChatIds.has(m.chatId))?.chatId;
  let chat = existingId ? await Chat.findOne({ where: { id: existingId, isGroupChat: false } }) : null;

  if (!chat) {
    chat = await Chat.create({ isGroupChat: false });
    await ChatMember.bulkCreate([{ chatId: chat.id, userId: req.userId! }, { chatId: chat.id, userId }]);
  }
  return res.status(200).json({ chat: await chatResponse(chat) });
}

export async function getChatById(req: AuthRequest, res: Response) {
  const membership = await ChatMember.findOne({ where: { chatId: Number(req.params.id), userId: req.userId } });
  if (!membership) return res.status(404).json({ message: "Chat not found" });
  const chat = await Chat.findByPk(Number(req.params.id));
  if (!chat) return res.status(404).json({ message: "Chat not found" });
  return res.json({ chat: await chatResponse(chat) });
}