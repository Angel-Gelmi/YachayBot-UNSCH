# 004-usuarios-y-experiencia: Usuarios, acceso y experiencia

Estado: separación documental del alcance existente; no constituye una aceptación nueva.

## Objetivo
Ofrecer dos perfiles operativos: consultante y administrador. El producto vigente responde consultas y no realiza trámites ni crea nuevas atenciones.

## Requisitos vigentes
- **FR-004-01** Verificar permisos en servidor; cada consultante accede solo a sus conversaciones.
- **FR-004-02** Administración gestiona documentos y acceso autorizado.
- **FR-004-03** Conservar registros históricos de atención sin reactivar bandejas ni el flujo retirado por CR-003.
- **FR-004-04** Mostrar avisos cerrables de recepción, error, éxito y procesamiento según el resultado real.
- **FR-004-05** Mantener navegación accesible en móvil y escritorio e historial persistente.

## Aceptación
Dos cuentas separadas, denegaciones, historial, mensajes de error/éxito, avisos cerrables y pruebas móvil/escritorio.

## Dependencias
Aplica transversalmente a 001–003; la operación y credenciales locales se gestionan con 005.

## Trazabilidad
Los IDs T se conservan del plan original. El alcance vigente se interpreta con la [constitución](../../.specify/memory/constitution.md), los cambios CR y el [índice](../README.md).

## Navegación administrativa consistente (2026-12-11)
- **FR-004-06** El administrador mantiene Documentos, Usuarios y Consultar a YachayBot en todas las pantallas, incluido el historial. El menú depende del rol, no del prefijo de URL.
- Mis consultas es un acceso dentro del chat; no abre otro portal ni agrega Administrar documentos al menú. La sección de chat permanece activa al abrir su historial.
- El acceso administrativo heredado a /app/dashboard redirige al chat. El consultante conserva Inicio, Consultar a YachayBot y Mis consultas.
- Comprobar ida y vuelta Documentos → chat → historial → Usuarios → Documentos, recarga y navegación móvil.
