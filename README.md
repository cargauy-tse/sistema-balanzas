# Sistema de Balanzas (carga.uy)

Nodo periférico simulado: balanzas de peaje. Expone los pesajes de un vehículo por HTTP.
Stack: Node.js, TypeScript, Express, SQLite, Sequelize.

## Instalar y correr
```
npm install
npm run dev            # desarrollo (recarga automática)
npm run build && npm start   # producción
```
Variables de entorno: `PORT` (por defecto 3000), `DB_PATH` (por defecto `./balanzas.db`).
Al arrancar se crea el archivo `.db` con la tabla `pesajes` (vacía).

## Probar
Insertar un pesaje a mano (`fecha` es el día en hora de Uruguay, `timestamp` el instante en UTC):
```
sqlite3 balanzas.db "INSERT INTO pesajes (id, matricula, fecha, timestamp, peso) VALUES ('1','SBA1234','2026-10-01','2026-10-01T14:32:10.000Z',15230);"
```
Consultar los pesajes de un vehículo:
```
curl "http://localhost:3000/pesajes?matricula=SBA1234&fechaInicio=2026-10-01&fechaFin=2026-10-03"
```
`matricula` es opcional: sin ella se devuelven los pesajes de todos los vehículos en el rango (es la consulta que hace la auditoría periódica de pesajes de carga.uy):
```
curl "http://localhost:3000/pesajes?fechaInicio=2026-10-01&fechaFin=2026-10-03&pageSize=100"
```
Parámetros opcionales de paginación: `page` (por defecto 1) y `pageSize` (por defecto 20, máximo 100).
Respuesta:
```
{ "data": [{"matricula":"SBA1234","timestamp":"2026-10-01T14:32:10.000Z","peso":15230}], "page": 1, "pageSize": 20, "total": 1, "totalPages": 1 }
```
`data` está ordenada por timestamp (y por id ante empates, para que el orden sea estable entre páginas).
Rango inclusivo en ambos extremos. Sin resultados → `data: []`. Parámetros faltantes o fechas inválidas → 400 `{"error":"..."}`.

## Seed (opcional)
Carga 22 pesajes de ejemplo para 5 matrículas (`SBA1234`, `SAB5678`, `STU9012`, `MTD4321`, `FTP7788`) entre 2026-09-28 y 2026-10-10.
Incluye pasadas de madrugada en UTC que corresponden al día anterior en Uruguay. Se puede correr varias veces sin duplicar.

Por HTTP, con el servidor levantado:
```
curl http://localhost:3000/seed     # → {"cargados":22}
```
O por línea de comandos: `npm run seed`.
