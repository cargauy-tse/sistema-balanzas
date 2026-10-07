import { Router } from "express";
import { Op } from "sequelize";
import { Pesaje } from "../models/Pesaje";

export const pesajesRouter = Router();

function esFechaValida(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

pesajesRouter.get("/pesajes", async (req, res) => {
  const { matricula, fechaInicio, fechaFin } = req.query;

  if (typeof matricula !== "string" || !matricula) {
    return res.status(400).json({ error: "Falta el parámetro matricula" });
  }
  if (typeof fechaInicio !== "string" || !fechaInicio) {
    return res.status(400).json({ error: "Falta el parámetro fechaInicio" });
  }
  if (typeof fechaFin !== "string" || !fechaFin) {
    return res.status(400).json({ error: "Falta el parámetro fechaFin" });
  }
  if (!esFechaValida(fechaInicio) || !esFechaValida(fechaFin)) {
    return res
      .status(400)
      .json({ error: "Las fechas deben tener formato YYYY-MM-DD válido" });
  }
  if (fechaFin < fechaInicio) {
    return res
      .status(400)
      .json({ error: "fechaFin no puede ser anterior a fechaInicio" });
  }

  // Paginación: page (desde 1, por defecto 1) y pageSize (por defecto 20, máximo 100)
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const pageSize =
    req.query.pageSize === undefined ? 20 : Number(req.query.pageSize);
  if (!Number.isInteger(page) || page < 1) {
    return res.status(400).json({ error: "page debe ser un entero >= 1" });
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    return res
      .status(400)
      .json({ error: "pageSize debe ser un entero entre 1 y 100" });
  }

  try {
    const { rows, count } = await Pesaje.findAndCountAll({
      where: { matricula, fecha: { [Op.between]: [fechaInicio, fechaFin] } },
      order: [["timestamp", "ASC"]],
      attributes: ["timestamp", "peso"],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
    res.json({
      data: rows.map((p) => ({ timestamp: p.timestamp, peso: p.peso })),
      page,
      pageSize,
      total: count,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  }
});
