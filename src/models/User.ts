
import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/db";

interface UserAttributes {
  id: number;
  username: string;
  email: string;
  passwordHash: string;
  profileImage?: string | null;
  isOnline: boolean;
  lastSeen?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type UserCreation = Optional<
  UserAttributes,
  | "id"
  | "profileImage"
  | "isOnline"
  | "lastSeen"
  | "createdAt"
  | "updatedAt"
>;

class User
  extends Model<UserAttributes, UserCreation>
  implements UserAttributes
{
  declare id: number;
  declare username: string;
  declare email: string;
  declare passwordHash: string;
  declare profileImage: string | null;
  declare isOnline: boolean;
  declare lastSeen: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    username: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(190),
      allowNull: false,
      unique: true,
    },

    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    profileImage: {
      type: DataTypes.STRING(1000),
      allowNull: true,
    },

    isOnline: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    lastSeen: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: "users",
    timestamps: true,
  }
);

export default User;