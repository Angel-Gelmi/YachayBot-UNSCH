# Acceso público comprobado · Cloudflare Tunnel · 2026-12-11

**Resultado: PASS del acceso público temporal por HTTPS.**

- URL verificada: https://introduce-canal-surely-filled.trycloudflare.com/login
- Modalidad autorizada: Quick Tunnel, S/ 0, equipo local encendido.
- Servidor de producción local: 127.0.0.1:3002; datos, OCR e índices permanecen en este equipo.
- No se migró PostgreSQL a Cloudflare ni se contrató Containers, Workers de pago o almacenamiento.
- No se creó cuenta de Cloudflare ni se introdujeron claves de servicios externos.

La URL es temporal: sigue funcionando mientras permanezcan activos el equipo, la conexión,
PostgreSQL, la aplicación y el túnel. Puede cambiar al reiniciar el conector; no hay garantía
de disponibilidad permanente. La interfaz exige iniciar sesión y mantiene permisos en servidor.

## Resultado observado

| Comprobación | Esperado | Observado |
|---|---|---|
| HTTPS desde Cloudflare | Portal y API disponibles | HTTP 200, cabeceras de Cloudflare, OFFICIAL y cinco originales |
| Sesión de consultante | Inicio real, cookie segura y acceso limitado | Secure/HttpOnly; API administrativa devuelve 403 |
| Pregunta FUT | Cuatro fotografías tamaño pasaporte | Respuesta real, cita renderizada p. 1 inciso d; SHA del original coincide |
| Evidencia incompleta | Contestar solo lo respaldado | Fotos/costo: PARTIAL; expediente: NO_EVIDENCE |
| Calendario ambiguo | Explicar la duda sin inventar fechas | NO_EVIDENCE, dos fechas sin conector, sin oferta de oficina |
| Administración | Ver y abrir cinco originales | Cinco descargas por el dominio público, huellas y tamaño íntegros |
| Móvil 390 px | Abrir cita y regresar al mensaje | Foco, posición y borrador conservados; recuperación de descarga fallida |
| Reinicio del acceso | Poder apagar y volver a publicar | stop:public detuvo el túnel; se detuvo producción, start:public compiló/arrancó y abrió otro enlace |
| Repetir inicio | Evitar túneles duplicados | Misma URL/proceso reutilizados |
| Distribución pública | No exponer bundle del servidor | dist contiene solo cuatro recursos públicos; servidor y mapa están en build |

La primera conexión pasó 2/2 pruebas. Después de detener y volver a iniciar el servidor y
el túnel, la dirección indicada arriba pasó **3/3 pruebas**, incluidas las de móvil.
El apagado/encendido completo del sistema operativo no se simuló; sí se probó el arranque
automático del servidor de producción desde el script conservando PostgreSQL y originales.

## Originales descargados por HTTPS

| Documento | Bytes recibidos | Versión | SHA cotejado |
|---|---:|---|---|
| FUT de bachiller | 112,323 | `257f1b6c-267c-459f-9e31-c77d04ad1328` | Sí |
| FUT de título profesional | 113,028 | `37f5c31e-ca74-4195-8da0-496b717bc01b` | Sí |
| TUPA 2026 | 39,943,743 | `219b9ed8-c691-402e-b678-9da91844553f` | Sí |
| Estatuto reformado | 24,481,642 | `c50d8f14-7df1-496a-9101-f8b8678880a9` | Sí |
| Calendario presencial reajustado 2026-II | 1,681,534 | `2fa19cb0-b182-4d27-80af-45a5953a58e1` | Sí |

Evidencias: [respuesta y cita](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/browser/student.json),
[captura del original FUT](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/browser/public-fut-citation.png),
[cinco originales](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/browser/originals.json),
[reporte de navegador](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/browser/browser-results.json),
[estado público](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/public-health.json),
[costos y huellas del código](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/deployment/acceptance.json).
Las dos pruebas iniciales permanecen en `first-connection/`.

## Operación

En la carpeta de la aplicación, `npm.cmd run start:public` inicia/reutiliza producción y
muestra el enlace; `npm.cmd run stop:public` detiene solo el acceso público. La URL vigente
se guarda en `.runtime/public-url.txt`. Los procesos se ejecutan ocultos y pueden seguir
activos después de cerrar la terminal. No se instaló un servicio de inicio de Windows.

Administrador: `administrador@yachay.local`. Consultante: `estudiante@yachay.local`.
Se separaron las claves compartidas de demostración en tres perfiles privilegiados y se
revocaron sus sesiones anteriores. La clave actual de Administración está solamente en
`.runtime/acceso-administrador.txt`; la cuenta de consultante conserva su clave. Los perfiles
con clave ya distinta no se alteraron. Se comprobó que la clave del estudiante obtiene 401
al intentar entrar como administrador. No se agregaron usuarios ni se alteraron las cinco
versiones oficiales. Evidencia sin contraseñas: `account-protection.json`.

La compilación y TypeScript pasaron. El conector oficial cloudflared 2026.12.0 se verificó
por SHA-256 antes de ejecutarlo. `start:public` bloquea un servidor Vite o un catálogo no
saludable. La migración de `dist/server.cjs` a `build/server.cjs` separa el servidor de los
archivos servidos públicamente; `verify:public-build` aplica la comprobación en cada build.

Se registraron **18 ejecuciones RAG** durante esta ventana de pruebas,
**0 llamadas a modelos externos**, **S/ 0** y ningún servicio de pago activado. Cloudflare
transporta las peticiones; el OCR, los embeddings y la recuperación continúan locales.

**Aceptación local:** conservada, 53 tareas acreditadas y 2 retiradas/sustituidas por CR-003.
**Acceso público temporal:** comprobado. **Alojamiento íntegro/permanente en Cloudflare:**
no realizado; el usuario eligió conservar S/ 0 y mantener este equipo encendido.

Guía operativa: [remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/DEPLOYMENT.md](../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/DEPLOYMENT.md).
Documentación oficial: [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).
