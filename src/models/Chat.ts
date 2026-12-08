import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/db";

interface ChatAttributes {
  id: number;
  chatName: string | null;
  isGroupChat: boolean;
  groupAdminId: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}
type ChatCreation = Optional<ChatAttributes, "id" | "chatName" | "isGroupChat" | "groupAdminId" | "createdAt" | "updatedAt">;

class Chat extends Model<ChatAttributes, ChatCreation> implements ChatAttributes {
  declare id: number;
  declare chatName: string | null;
  declare isGroupChat: boolean;
  declare groupAdminId: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}
Chat.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  chatName: { type: DataTypes.STRING(120), allowNull: true },
  isGroupChat: { type: DataTypes.BOOLEAN, defaultValue: false },
  groupAdminId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  // latestMessageId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true }
}, { sequelize, tableName: "chats", timestamps: true });

export default Chat;