# Pruebas de latencia del Tercer Parcial

- `proxy_red.mjs`: proxy TCP 3001 -> 3101 que agrega retardo y limita el ancho de banda según `perfil.txt` (wifi, lte, 3g, edge, gprs).
- `latencia.mjs`: envía cotizaciones a la API (puerto 3101) y mide del disparo al ack guardado en la base (`node latencia.mjs <escenario> <intentos> [rafaga]`).
- `latencia.jsonl`: resultados de la versión final (30 de noviembre de 2026).
- `latencia_version_previa.jsonl`: corrida anterior, antes del ajuste de cambio de red.

El servidor corre en el puerto 3101 contra PostgreSQL local; el emulador de Wear OS se conecta a 10.0.2.2:3001, que es el proxy.
