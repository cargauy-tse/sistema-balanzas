import { Router } from "express";
import { autenticado } from "../autenticacion";
import { sequelize } from "../db";
import { Pesaje } from "../models/Pesaje";
import { pesajesSeed } from "../seedData";

export const seedRouter = Router();

// Carga los pesajes de ejemplo. Usa upsert, así que se puede llamar varias veces sin duplicar.
seedRouter.get("/seed", autenticado, async (_req, res) => {
  try {
    await sequelize.transaction(async (transaction) => {
      for (const p of pesajesSeed) await Pesaje.upsert(p, { transaction });
    });
    res.json({ cargados: pesajesSeed.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  }
});
