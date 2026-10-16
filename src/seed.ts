import { sequelize } from "./db";
import { Pesaje } from "./models/Pesaje";

// Dia calendario en hora de Uruguay (UTC-3, sin horario de verano)
function diaUruguay(instante: Date): string {
  return new Date(instante.getTime() - 3 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

// Pesajes de ayer, para que la auditoria de carga.uy los encuentre en su
// primera corrida. SAB1234 es el vehiculo del seed de cargauy-backend (tara
// 9000 kg, capacidad 28000 kg): con la tolerancia por defecto (5 %) el maximo
// permitido es 38400 kg, asi que el primero esta en regla y el segundo es un
// exceso de carga
const ayer = new Date(Date.now() - 24 * 60 * 60 * 1000);
ayer.setUTCHours(14, 0, 0, 0);
const ayerMasTarde = new Date(ayer.getTime() + 4 * 60 * 60 * 1000);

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
  {
    id: "seed-4",
    matricula: "SAB1234",
    fecha: diaUruguay(ayer),
    timestamp: ayer.toISOString(),
    peso: 31500,
  },
  {
    id: "seed-5",
    matricula: "SAB1234",
    fecha: diaUruguay(ayerMasTarde),
    timestamp: ayerMasTarde.toISOString(),
    peso: 40250,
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
