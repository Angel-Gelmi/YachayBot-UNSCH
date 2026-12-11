# Acceso público con Cloudflare Tunnel

Decisión autorizada el 2026-12-11: mantener S/ 0 mediante Cloudflare Tunnel. El servidor,
PostgreSQL, los cinco originales, OCR y los índices siguen en este equipo. **No es una
migración del almacenamiento ni del procesamiento a Cloudflare.** No se contrató un plan.

## Encender y apagar el acceso

Desde esta carpeta:

```powershell
npm.cmd run start:public
```

El comando comprueba el catálogo OFFICIAL, reutiliza un servidor de producción existente
en 127.0.0.1:3002 o compila y lo inicia junto a PostgreSQL. Crea el túnel y muestra la URL
HTTPS. Repetirlo mientras el túnel sigue activo conserva la misma URL y el mismo proceso.
Los procesos auxiliares arrancan ocultos, sin ventanas adicionales.

La dirección actual queda en `.runtime/public-url.txt`. No usar el puerto local 3002 como
URL pública; se utiliza el enlace HTTPS que muestra el comando. Las cookies de sesión son
Secure y HttpOnly. El portal local de desarrollo en 3000 permanece independiente.

```powershell
npm.cmd run stop:public
```

Esto detiene solo el túnel registrado y comprueba identidad/fecha del proceso antes de
detenerlo. No borra documentos, usuarios, historial ni apaga PostgreSQL. Al crear otro túnel
la dirección cambia. Para reiniciar todo después de apagar el equipo, ejecutar `start:public`.
Es necesario mantener el equipo encendido, conectado y sin suspensión durante la exposición.

## Distribución y datos protegidos

`npm run build` genera la interfaz pública en `dist/` y el servidor en `build/server.cjs`.
La comprobación `verify:public-build` impide que el bundle, mapas de código, credenciales o
archivos de base de datos queden dentro de `dist/`. `npm start` usa el bundle privado.
No subir `.env`, `.runtime`, `.data`, `.cache`, evidencias ni el clúster a Pages.
Los originales se entregan mediante las rutas autenticadas existentes, con comprobación de
permisos; la base de datos no se expone por el túnel.

## Instalación del conector en este equipo

Se instaló `.runtime/cloudflared.exe` desde el repositorio oficial Cloudflare, versión
2026.12.0. SHA-256 cotejado con el digest de la publicación:
`d0e5ea55d46d0d28e5b55029f5a960b08751594634eb75e43652aeeb0082bcba`.
La evidencia de descarga está en `evidence/deployment/cloudflared.json`.

En otro equipo debe descargarse el binario apropiado desde las
[descargas oficiales](https://developers.cloudflare.com/tunnel/downloads/) y verificarse
su huella antes de ejecutarlo; las rutas PostgreSQL/OCR de este entorno son específicas de
esta instalación. No se modifica el registro de Windows ni se instala un servicio permanente.

## Verificaciones públicas

```powershell
$env:ACCEPTANCE_BASE_URL=(Get-Content .runtime/public-url.txt).Trim()
$env:PUBLIC_TUNNEL_ACCEPTANCE='1'
$env:EVIDENCE_DIR='evidence/deployment/browser'
npx.cmd playwright test tests/e2e/public_tunnel.spec.ts
```

Usar `LOCAL_ACCOUNT_PASSWORD` de las cuentas de demostración del entorno, sin publicarlo
en repositorios. La clave de administración se separó de la compartida por consultantes:
está en `.runtime/acceso-administrador.txt`. Para las pruebas, cargar esa clave en
`LOCAL_PASSWORD_ADMINISTRADOR`. Las claves locales nuevas de perfiles privilegiados se
conservan en `.runtime/public-credentials.json`, ignorado por Git y fuera de la carpeta
pública; sus sesiones anteriores fueron revocadas. La clave de consultante se conserva.
Las pruebas comprueban sesión HTTPS, FUT p. 1 inciso d, descarga con SHA,
parcialidad/ambigüedad/ausencia y permisos; Administración abre los cinco originales,
incluido el TUPA completo. Las capturas y resultados quedan en `evidence/deployment/`.

Limitaciones del servicio: los Quick Tunnels son para pruebas y demostraciones, tienen
dirección temporal y no garantizan disponibilidad. El enlace deja de funcionar si se cierra
el conector. Véase [documentación de Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).
Los costos de un alojamiento permanente se evalúan por separado; este recorrido mantiene
el procesamiento local y no usa modelos de pago.

## Diagnóstico

- `.runtime/public-server.log` y `public-server-error.log`: inicio del servidor si lo arrancó el script.
- `.runtime/cloudflared.log` y `tunnel-stderr.log`: enlace y conectividad del túnel.
- `.runtime/public-tunnel.json`: dirección y proceso actual, sin claves de cuenta.
- `/api/health`: base, almacenamiento, catálogo y capacidades OCR.
- Si `start:public` detecta Vite/desarrollo, un puerto ajeno o catálogo incompleto, no publica.

Estado observado y URL comprobada: `evidence/deployment/public-health.json` y el informe
`../specs/005-operacion-y-despliegue/deployment-review.md`.
