import pino from "pino";
import { config } from "./config";
import { trazaActual } from "./traza";

/**
 * Logs en JSON, una linea por log, por stdout. Cada log lleva el nodo y,
 * si corre dentro de un pedido, su `traceId`/`spanId` (ver traza.ts), para
 * seguir una misma operacion en los logs del nucleo y de este nodo.
 *
 * Nivel con LOG_LEVEL (por defecto info). Para leerlos en desarrollo:
 * `npm run dev:legible`.
 */
export const log = pino({
  level: process.env.LOG_LEVEL ?? "info",
  messageKey: "message",
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (nivel) => ({ level: nivel }),
  },
  base: {
    servicio: "sistema-balanzas",
    nodo: config.nombre,
  },
  mixin: () => ({ ...trazaActual() }),
});
