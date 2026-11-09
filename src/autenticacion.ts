import { timingSafeEqual } from "crypto";
import type { NextFunction, Request, Response } from "express";
import { config } from "./config";

/**
 * Si hay NODO_TOKEN, exige el header `x-admin-token` (el nucleo manda la API
 * key registrada para este nodo). Sin token configurado (desarrollo) deja pasar
 * todo.
 */
export function autenticado(req: Request, res: Response, next: NextFunction) {
  const token = config.nodoToken;
  if (token && !tokenValido(req.header("x-admin-token"), token)) {
    res.status(401).json({ error: "Falta o es inválido el header x-admin-token" });
    return;
  }
  next();
}

// Comparacion en tiempo constante, para no filtrar el token por tiempos de respuesta
function tokenValido(recibido: string | undefined, esperado: string): boolean {
  if (!recibido) {
    return false;
  }
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
