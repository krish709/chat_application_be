import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/db";

class ChatMember extends Model {
  declare id: number;
  declare chatId: number;
  declare userId: number;
}
ChatMember.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  chatId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false }
}, {
  sequelize, tableName: "chat_members", timestamps: true,
  indexes: [{ unique: true, fields: ["chatId", "userId"] }]
});
export default ChatMember;