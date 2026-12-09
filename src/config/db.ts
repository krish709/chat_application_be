
import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing in .env");
}

export const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",

  logging: false,

  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },

  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export const connectDatabase = async () => {
  try {
    await sequelize.authenticate();

    console.log("[DATABASE] Hosted PostgreSQL connected successfully!");
  } catch (error) {
    console.error("[DATABASE] Connection failed:", error);
    throw error;
  }
};
