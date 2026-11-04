import { Router } from "express";
import { autenticado } from "../autenticacion";
import { estadoNodo } from "../estado";

/**
 * API de control del nodo: el nucleo de carga.uy la usa para encender,
 * apagar y consultar el estado del nodo (pagina de nodos perifericos del
 * backoffice). Mismo contrato que la de sistema-tracking.
 *
 * /health queda abierto para el health check del PaaS.
 */
export const controlRouter = Router();

controlRouter.get("/health", (_req, res) => {
  res.json({ estado: "ok" });
});

controlRouter.get("/estado", autenticado, async (_req, res) => {
  res.json(await estadoNodo.resumen());
});

controlRouter.post("/encender", autenticado, async (_req, res) => {
  estadoNodo.encender();
  res.json(await estadoNodo.resumen());
});

controlRouter.post("/apagar", autenticado, async (_req, res) => {
  estadoNodo.apagar();
  res.json(await estadoNodo.resumen());
});
