# Sistema de Balanzas (carga.uy)

Nodo periférico simulado: balanzas de peaje. Expone los pesajes de un vehículo por HTTP.
Stack: Node.js, TypeScript, Express, SQLite, Sequelize.

## Instalar y correr
```
npm install
npm run dev            # desarrollo (recarga automática)
npm run build && npm start   # producción
```
Variables de entorno:

| Variable | Por defecto | Para qué |
|---|---|---|
| `PORT` | 3000 | Puerto HTTP |
| `DB_PATH` | `./balanzas.db` | Archivo SQLite con los pesajes |
| `NODO_NOMBRE` | `balanzas` | Nombre del nodo. Conviene que sea el mismo con que se lo da de alta en el backoffice |
| `NODO_TOKEN` | (vacío) | Header `x-admin-token` que exigen `/pesajes`, `/seed` y la API de control. Obligatorio con `NODE_ENV=production`. Tiene que ser igual a la API key con la que se registra este nodo en el backoffice |
| `ESTADO_INICIAL` | `encendido` | `encendido` o `apagado` (no atiende `/pesajes` hasta que el núcleo lo encienda) |
| `LOG_LEVEL` | `info` | Nivel de los logs (`debug`, `info`, `warn`, `error`) |

Al arrancar se crea el archivo `.db` con la tabla `pesajes` (vacía).

### Logs
Los logs salen por stdout en JSON, una línea por log (pino). Cada pedido HTTP se loguea al terminar (salvo `/health`) y todos los logs de un pedido llevan `traceId` y `spanId`: si el pedido trae el header `traceparent` (W3C Trace Context, lo manda el núcleo), se usa su `traceId`, así que la consulta de pesajes se puede seguir con el mismo id en los logs del núcleo. La respuesta devuelve el `traceId` en `x-trace-id`.

Para leerlos formateados en desarrollo: `npm run dev:legible`.

### Varios nodos
carga.uy puede tener varios nodos de balanzas (por ejemplo, uno por concesionaria de peajes). Cada nodo es
una instancia de este programa con su propia base: para levantar dos en la misma máquina, cambiar `PORT`,
`DB_PATH` y `NODO_NOMBRE`:
```
PORT=3200 DB_PATH=./balanzas-este.db NODO_NOMBRE=balanzas-este npm run dev
PORT=3201 DB_PATH=./balanzas-oeste.db NODO_NOMBRE=balanzas-oeste npm run dev
```
Después se da de alta cada uno en el backoffice (Nodos periféricos → Agregar nodo, tipo Balanzas, con su URL).
El núcleo consulta los pesajes a todos los nodos de balanzas registrados y junta las respuestas. Si un nodo no responde (o está apagado), se usan los demás; la auditoría diaria le pide los días que faltaron cuando vuelve.

## Probar
Insertar un pesaje a mano (`fecha` es el día en hora de Uruguay, `timestamp` el instante en UTC):
```
sqlite3 balanzas.db "INSERT INTO pesajes (id, matricula, fecha, timestamp, peso) VALUES ('1','SBA1234','2026-10-01','2026-10-01T14:32:10.000Z',15230);"
```
Consultar los pesajes de un vehículo (con `NODO_TOKEN`, agregar `-H "x-admin-token: <token>"` a todos los `curl`):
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
Sin token o token inválido → 401. Nodo apagado → 503.

## API de control
La usa el núcleo desde la página de nodos periféricos del backoffice (mismo contrato que `sistema-tracking`):

| Pedido | Qué hace |
|---|---|
| `GET /health` | Health check del PaaS, sin token: `{"estado":"ok"}` |
| `GET /estado` | `{"nombre","estado":"ENCENDIDO"\|"APAGADO","pesajes","consultasAtendidas","ultimaConsulta"}` |
| `POST /encender` | Vuelve a atender `/pesajes`. Idempotente; devuelve lo mismo que `/estado` |
| `POST /apagar` | `/pesajes` pasa a responder 503, como un sistema de balanzas caído (sirve para probar el comportamiento degradado del núcleo). Idempotente |

## Seed (opcional)
Carga 22 pesajes de ejemplo para 5 matrículas (`SBA1234`, `SAB5678`, `STU9012`, `MTD4321`, `FTP7788`) entre 2026-09-28 y 2026-10-10.
Incluye pasadas de madrugada en UTC que corresponden al día anterior en Uruguay. Se puede correr varias veces sin duplicar.

Por HTTP, con el servidor levantado:
```
curl http://localhost:3000/seed     # → {"cargados":22}
```
O por línea de comandos: `npm run seed`.
