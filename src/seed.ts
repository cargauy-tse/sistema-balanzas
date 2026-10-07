import { sequelize } from "./db";
import { Pesaje } from "./models/Pesaje";

const pesajes = [
  {
    id: "seed-1",
    matricula: "SBA1234",
    fecha: "2026-09-29",
    timestamp: "2026-09-29T12:15:30.000Z",
    peso: 15230,
  },
  {
    id: "seed-2",
    matricula: "SBA1234",
    fecha: "2026-09-29",
    timestamp: "2026-09-29T18:40:05.000Z",
    peso: 17850,
  },
  {
    id: "seed-3",
    matricula: "SBA1234",
    fecha: "2026-10-02",
    timestamp: "2026-10-02T14:32:10.000Z",
    peso: 18400,
  },
];

async function main() {
  await sequelize.sync();
  for (const p of pesajes) await Pesaje.upsert(p);
  console.log(`Seed OK: ${pesajes.length} pesajes`);
  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
