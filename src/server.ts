import express from "express";
import { sequelize } from "./db";
import "./models/Pesaje";
import { pesajesRouter } from "./routes/pesajes";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(pesajesRouter);

sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Balanzas escuchando en puerto ${PORT}`),
    );
  })
  .catch((err) => {
    console.error("No se pudo iniciar la base de datos", err);
    process.exit(1);
  });
