import User from "./User";
import Chat from "./Chat";
import ChatMember from "./ChatMember";
import Message from "./Message";

User.belongsToMany(Chat, { through: ChatMember, foreignKey: "userId", otherKey: "chatId", as: "chats" });
Chat.belongsToMany(User, { through: ChatMember, foreignKey: "chatId", otherKey: "userId", as: "members" });
Chat.hasMany(Message, { foreignKey: "chatId", as: "messages" });
Message.belongsTo(Chat, { foreignKey: "chatId", as: "chat" });
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });
Chat.belongsTo(Message, { foreignKey: "latestMessageId", as: "latestMessage" });
Message.hasMany(Message, { foreignKey: "replyToId", as: "replies" });

export { User, Chat, ChatMember, Message };