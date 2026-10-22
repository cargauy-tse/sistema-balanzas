import { sequelize } from "./db";
import { Pesaje } from "./models/Pesaje";
import { pesajesSeed } from "./seedData";

async function main() {
  await sequelize.sync();
  for (const p of pesajesSeed) await Pesaje.upsert(p);
  console.log(`Seed OK: ${pesajesSeed.length} pesajes`);
  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
