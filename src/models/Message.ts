import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/db";

interface MessageAttributes {
  id: number;
  chatId: number;
  senderId: number;
  content: string;
  messageType: "text" | "image" | "file";
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
type MessageCreation = Optional<MessageAttributes, "id" | "messageType" | "isDeleted" | "createdAt" | "updatedAt">;

class Message extends Model<MessageAttributes, MessageCreation> implements MessageAttributes {
  declare id: number;
  declare chatId: number;
  declare senderId: number;
  declare content: string;
  declare messageType: "text" | "image" | "file";
  declare isDeleted: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}
Message.init({
  id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
  chatId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  senderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  messageType: { type: DataTypes.ENUM("text", "image", "file"), defaultValue: "text" },
  isDeleted: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  sequelize, tableName: "messages", timestamps: true,
  indexes: [{ fields: ["chatId", "createdAt"] }]
});
export default Message;