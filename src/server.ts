import express from "express";
import { config } from "./config";
import { sequelize } from "./db";
import "./models/Pesaje";
import { controlRouter } from "./routes/control";
import { pesajesRouter } from "./routes/pesajes";
import { seedRouter } from "./routes/seed";

const app = express();
app.disable("x-powered-by");

app.use(controlRouter);
app.use(pesajesRouter);
app.use(seedRouter);

sequelize
  .sync()
  .then(() => {
    app.listen(config.puerto, () =>
      console.log(
        `Nodo de balanzas ${config.nombre} escuchando en puerto ${config.puerto}` +
          ` (${config.estadoInicial}${config.nodoToken ? "" : ", sin NODO_TOKEN"})`,
      ),
    );
  })
  .catch((err) => {
    console.error("No se pudo iniciar la base de datos", err);
    process.exit(1);
  });
