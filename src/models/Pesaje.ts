import { DataTypes, Model } from "sequelize";
import { sequelize } from "../db";

export class Pesaje extends Model {
  declare id: string;
  declare matricula: string;
  declare fecha: string; // YYYY-MM-DD, día calendario en hora de Uruguay
  declare timestamp: string; // ISO UTC, ej. 2026-10-01T14:32:10.000Z
  declare peso: number; // kg
}

Pesaje.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    matricula: { type: DataTypes.STRING, allowNull: false },
    fecha: { type: DataTypes.STRING(10), allowNull: false },
    timestamp: { type: DataTypes.STRING, allowNull: false },
    peso: { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    sequelize,
    tableName: "pesajes",
    timestamps: false,
    indexes: [{ fields: ["matricula", "fecha"] }],
  },
);
