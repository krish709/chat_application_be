import { Response } from "express";
import { Op } from "sequelize";
import ChatMember from "../models/ChatMember";
import Message from "../models/Message";
import User from "../models/User";
import { AuthRequest } from "../middleware/auth";

export async function getMessages(req: AuthRequest, res: Response) {
  const chatId = Number(req.params.chatId);
  const membership = await ChatMember.findOne({ where: { chatId, userId: req.userId } });
  if (!membership) return res.status(404).json({ message: "Chat not found" });
  const limit = Math.min(Math.max(Number(req.query.limit) || 30, 1), 100);
  const where: any = { chatId };
  if (req.query.before) where.id = { [Op.lt]: Number(req.query.before) };
  const rows = await Message.findAll({ where, order: [["createdAt", "DESC"]], limit });
  const messages = await Promise.all(rows.reverse().map(async (m) => {
    const sender = await User.findByPk(m.senderId, { attributes: ["id", "username", "profileImage"] });
    return { _id: String(m.id), chat: String(m.chatId), content: m.content, createdAt: m.createdAt, sender: sender ? { _id: String(sender.id), username: sender.username, profileImage: sender.profileImage } : null };
  }));
  return res.json({ messages });
}

export async function createMessage(req: AuthRequest, res: Response) {
  const chatId = Number(req.body.chatId);
  const content = String(req.body.content || "").trim();
  if (!chatId || !content) return res.status(400).json({ message: "Chat ID and message content are required" });
  const membership = await ChatMember.findOne({ where: { chatId, userId: req.userId } });
  if (!membership) return res.status(404).json({ message: "Chat not found" });
  const message = await Message.create({ chatId, senderId: req.userId!, content });
  await message.update({});
  const sender = await User.findByPk(req.userId!, { attributes: ["id", "username", "profileImage"] });
  return res.status(201).json({
    message: { _id: String(message.id), chat: String(chatId), content: message.content, createdAt: message.createdAt, sender: sender ? { _id: String(sender.id), username: sender.username, profileImage: sender.profileImage } : null }
  });
}