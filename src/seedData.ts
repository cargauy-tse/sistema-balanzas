// Pesajes de ejemplo. `fecha` es el día en hora de Uruguay (UTC-3), por eso
// algunos timestamps de madrugada en UTC caen en el día anterior.
export const pesajesSeed = [
  // SBA1234: camión mediano
  { id: "seed-1", matricula: "SBA1234", fecha: "2026-09-29", timestamp: "2026-09-29T12:15:30.000Z", peso: 15230 },
  { id: "seed-2", matricula: "SBA1234", fecha: "2026-09-29", timestamp: "2026-09-29T18:40:05.000Z", peso: 17850 },
  { id: "seed-3", matricula: "SBA1234", fecha: "2026-10-02", timestamp: "2026-10-02T14:32:10.000Z", peso: 18400 },
  { id: "seed-4", matricula: "SBA1234", fecha: "2026-10-05", timestamp: "2026-10-05T11:05:42.000Z", peso: 16120 },
  { id: "seed-5", matricula: "SBA1234", fecha: "2026-10-06", timestamp: "2026-10-07T01:48:19.000Z", peso: 19340 },

  // SAB5678: semirremolque pesado
  { id: "seed-6", matricula: "SAB5678", fecha: "2026-09-28", timestamp: "2026-09-28T10:22:01.000Z", peso: 38750 },
  { id: "seed-7", matricula: "SAB5678", fecha: "2026-09-28", timestamp: "2026-09-28T16:47:33.000Z", peso: 41200 },
  { id: "seed-8", matricula: "SAB5678", fecha: "2026-09-30", timestamp: "2026-09-30T13:09:58.000Z", peso: 39980 },
  { id: "seed-9", matricula: "SAB5678", fecha: "2026-10-01", timestamp: "2026-10-01T09:31:12.000Z", peso: 42310 },
  { id: "seed-10", matricula: "SAB5678", fecha: "2026-10-01", timestamp: "2026-10-01T20:55:47.000Z", peso: 37640 },
  { id: "seed-11", matricula: "SAB5678", fecha: "2026-10-04", timestamp: "2026-10-04T12:40:26.000Z", peso: 40875 },

  // STU9012: camión de tres ejes
  { id: "seed-12", matricula: "STU9012", fecha: "2026-09-29", timestamp: "2026-09-29T15:18:04.000Z", peso: 22460 },
  { id: "seed-13", matricula: "STU9012", fecha: "2026-10-02", timestamp: "2026-10-03T02:12:50.000Z", peso: 24130 },
  { id: "seed-14", matricula: "STU9012", fecha: "2026-10-03", timestamp: "2026-10-03T14:27:39.000Z", peso: 21890 },
  { id: "seed-15", matricula: "STU9012", fecha: "2026-10-07", timestamp: "2026-10-07T17:03:15.000Z", peso: 23305 },

  // MTD4321: camión liviano, varias pasadas el mismo día
  { id: "seed-16", matricula: "MTD4321", fecha: "2026-10-01", timestamp: "2026-10-01T11:44:08.000Z", peso: 8920 },
  { id: "seed-17", matricula: "MTD4321", fecha: "2026-10-01", timestamp: "2026-10-01T13:16:51.000Z", peso: 9105 },
  { id: "seed-18", matricula: "MTD4321", fecha: "2026-10-01", timestamp: "2026-10-01T18:02:27.000Z", peso: 8760 },
  { id: "seed-19", matricula: "MTD4321", fecha: "2026-10-08", timestamp: "2026-10-08T10:37:44.000Z", peso: 9480 },

  // FTP7788: semirremolque
  { id: "seed-20", matricula: "FTP7788", fecha: "2026-10-09", timestamp: "2026-10-09T03:15:00.000Z", peso: 31570 },
  { id: "seed-21", matricula: "FTP7788", fecha: "2026-10-09", timestamp: "2026-10-09T19:48:36.000Z", peso: 33020 },
  { id: "seed-22", matricula: "FTP7788", fecha: "2026-10-10", timestamp: "2026-10-10T12:00:09.000Z", peso: 30745 },
];
