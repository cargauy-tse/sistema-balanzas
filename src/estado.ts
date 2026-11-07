import { config } from "./config";
import { log } from "./log";
import { Pesaje } from "./models/Pesaje";

/**
 * Estado del nodo. Apagado, el nodo sigue levantado (responde /health y la
 * API de control) pero no atiende consultas de pesajes: responde 503, como
 * un Sistema de Balanzas caido. Sirve para probar desde el backoffice el
 * comportamiento degradado del nucleo (AC10).
 */
class EstadoNodo {
  private encendido = config.estadoInicial === "encendido";
  private consultasAtendidas = 0;
  private ultimaConsulta: Date | null = null;

  estaEncendido(): boolean {
    return this.encendido;
  }

  // Idempotentes: encender un nodo encendido (o apagar uno apagado) no hace nada
  encender(): void {
    if (!this.encendido) {
      this.encendido = true;
      log.info(`Nodo ${config.nombre} encendido`);
    }
  }

  apagar(): void {
    if (this.encendido) {
      this.encendido = false;
      log.info(`Nodo ${config.nombre} apagado: /pesajes responde 503`);
    }
  }

  registrarConsulta(): void {
    this.consultasAtendidas++;
    this.ultimaConsulta = new Date();
  }

  /** Lo que devuelven /estado, /encender y /apagar. */
  async resumen() {
    return {
      nombre: config.nombre,
      estado: this.encendido ? "ENCENDIDO" : "APAGADO",
      pesajes: await Pesaje.count(),
      consultasAtendidas: this.consultasAtendidas,
      ultimaConsulta: this.ultimaConsulta?.toISOString() ?? null,
    };
  }
}

export const estadoNodo = new EstadoNodo();
