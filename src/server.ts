import express from "express";
import { config } from "./config";
import { sequelize } from "./db";
import { log } from "./log";
import "./models/Pesaje";
import { controlRouter } from "./routes/control";
import { pesajesRouter } from "./routes/pesajes";
import { seedRouter } from "./routes/seed";
import { middlewareTraza } from "./traza";

const app = express();
app.disable("x-powered-by");

// Cada pedido corre con la traza que manda el nucleo (header traceparent) y se
// loguea al terminar; /health no, porque lo consulta el PaaS todo el tiempo
app.use(
  middlewareTraza((req, res, ms) => {
    if (req.path === "/health") return;
    const datos = { metodo: req.method, ruta: req.path, estado: res.statusCode, duracionMs: Math.round(ms) };
    if (res.statusCode >= 500) {
      log.warn(datos, `${req.method} ${req.path} -> ${res.statusCode}`);
    } else {
      log.info(datos, `${req.method} ${req.path} -> ${res.statusCode}`);
    }
  }),
);

app.use(controlRouter);
app.use(pesajesRouter);
app.use(seedRouter);

sequelize
  .sync()
  .then(() => {
    app.listen(config.puerto, () => {
      log.info(
        { puerto: config.puerto, estadoInicial: config.estadoInicial },
        `Nodo de balanzas ${config.nombre} escuchando en puerto ${config.puerto}`,
      );
      if (!config.nodoToken) {
        log.warn("NODO_TOKEN sin definir: el nodo no exige autenticacion");
      }
    });
  })
  .catch((err) => {
    log.fatal({ err }, "No se pudo iniciar la base de datos");
    process.exit(1);
  });
