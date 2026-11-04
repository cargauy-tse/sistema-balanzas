// Configuracion del nodo, leida de variables de entorno

// Si arranca encendido (atendiendo consultas de pesajes) o apagado hasta que
// el nucleo lo encienda por la API de control
function leerEstadoInicial(): "encendido" | "apagado" {
  const valor = (process.env.ESTADO_INICIAL ?? "encendido").toLowerCase();
  if (valor !== "encendido" && valor !== "apagado") {
    throw new Error('ESTADO_INICIAL tiene que ser "encendido" o "apagado"');
  }
  return valor;
}

// Token que exige el nodo en el header x-admin-token (pesajes, control y
// seed). En produccion es obligatorio: sin el, cualquiera podria apagar el
// nodo o leer los pesajes
function leerNodoToken(): string | undefined {
  const token = process.env.NODO_TOKEN || undefined;
  if (!token && process.env.NODE_ENV === "production") {
    throw new Error("Falta la variable de entorno NODO_TOKEN (obligatoria en produccion)");
  }
  return token;
}

export const config = {
  // Nombre con que se lo da de alta en el backoffice. El nucleo lo usa solo
  // para mostrarlo y para identificar la balanza en la evidencia de las
  // infracciones
  nombre: process.env.NODO_NOMBRE || "balanzas",
  puerto: Number(process.env.PORT ?? 3000),
  nodoToken: leerNodoToken(),
  estadoInicial: leerEstadoInicial(),
};
