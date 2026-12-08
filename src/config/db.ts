
import { Sequelize } from "sequelize";

export const sequelize = new Sequelize(
  process.env.DB_NAME || "connect_chat",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",

    logging:
      process.env.SQL_LOGGING === "true"
        ? (sql) => console.log(`[SEQUELIZE SQL] ${sql}`)
        : false,

    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

export async function connectDatabase(): Promise<void> {
  try {
    console.log("[DATABASE] Connecting to MySQL...");

    await sequelize.authenticate();

    console.log("[DATABASE] MySQL authentication successful");

    await sequelize.sync();

    console.log("[DATABASE] Models synchronized successfully");

  } catch (error) {
    console.error("[DATABASE ERROR] MySQL connection failed");

    if (error instanceof Error) {
      console.error("Message:", error.message);
      console.error("Stack:", error.stack);
    } else {
      console.error(error);
    }

    throw error;
  }
}