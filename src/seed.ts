import { sequelize } from "./db";
import { log } from "./log";
import { Pesaje } from "./models/Pesaje";
import { pesajesSeed } from "./seedData";

async function main() {
  await sequelize.sync();
  for (const p of pesajesSeed) await Pesaje.upsert(p);
  log.info({ cargados: pesajesSeed.length }, "Seed de pesajes cargado");
  await sequelize.close();
}

main().catch((err) => {
  log.fatal({ err }, "No se pudo cargar el seed de pesajes");
  process.exit(1);
});
