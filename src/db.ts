import { Sequelize } from "sequelize";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: process.env.DB_PATH ?? "./balanzas.db",
  logging: false,
});
