import { Router } from "express";
import { Op, WhereOptions } from "sequelize";
import { autenticado } from "../autenticacion";
import { estadoNodo } from "../estado";
import { log } from "../log";
import { Pesaje } from "../models/Pesaje";

export const pesajesRouter = Router();

function esFechaValida(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

pesajesRouter.get("/pesajes", autenticado, async (req, res) => {
  // Apagado desde el backoffice: se comporta como un sistema caido
  if (!estadoNodo.estaEncendido()) {
    log.warn("Consulta de pesajes rechazada: el nodo esta apagado");
    return res.status(503).json({ error: "El nodo de balanzas está apagado" });
  }

  const { matricula, fechaInicio, fechaFin } = req.query;

  // matricula es opcional: sin ella se devuelven los pesajes de todos los
  // vehiculos en el rango (lo usa la auditoria periodica de carga.uy)
  if (
    matricula !== undefined &&
    (typeof matricula !== "string" || !matricula.trim())
  ) {
    return res.status(400).json({ error: "matricula no puede ser vacía" });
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

  const where: WhereOptions = {
    fecha: { [Op.between]: [fechaInicio, fechaFin] },
  };
  if (typeof matricula === "string") {
    where.matricula = matricula;
  }

  try {
    const { rows, count } = await Pesaje.findAndCountAll({
      where,
      // El id desempata pesajes con el mismo timestamp, para que el orden sea
      // estable entre paginas
      order: [
        ["timestamp", "ASC"],
        ["id", "ASC"],
      ],
      attributes: ["matricula", "timestamp", "peso"],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
    estadoNodo.registrarConsulta();
    log.info(
      { matricula: matricula ?? null, fechaInicio, fechaFin, page, pageSize, total: count, devueltos: rows.length },
      "Consulta de pesajes atendida",
    );
    res.json({
      data: rows.map((p) => ({
        matricula: p.matricula,
        timestamp: p.timestamp,
        peso: p.peso,
      })),
      page,
      pageSize,
      total: count,
      totalPages: Math.ceil(count / pageSize),
    });
  } catch (err) {
    log.error({ err }, "No se pudo consultar los pesajes");
    res.status(500).json({ error: "Error interno" });
  }
});
