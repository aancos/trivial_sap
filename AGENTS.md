# AGENTS.md — Trivial SAP

## Finalidad y fuentes de verdad

Trivial SAP ofrece sesiones de diez preguntas por módulo y permite consultar un ranking público o exportar una tarjeta de resultados.

- `index.html` contiene la interfaz, el banco `QUESTIONS` y la configuración del cliente. El banco conserva 260 preguntas en doce módulos. Preservar el contenido original y revisar las respuestas y sus explicaciones al modificar una pregunta.
- `sap-trivial-worker/worker.js` implementa el ranking. `wrangler.toml` vincula la base D1 al Worker mediante `DB` y `schema.sql` describe el esquema. La nota `cloudflare.md` es una referencia histórica y su ejemplo de binding difiere de la configuración activa del código.
- Mantener sincronizados los módulos del banco de preguntas, `RANKING_MODULES` y `MODULOS_VALIDOS`. Los cambios de contenido SAP requieren contrastar fuente oficial y release cuando corresponda.
- `ESTADO.md` recoge el punto de continuación, `docs/tareas/BACKLOG.md` las tareas y `docs/decisiones/` las decisiones. `CLAUDE.md` importa estas instrucciones.

## Ranking y operaciones externas

- El Worker calcula los puntos a partir de los aciertos y el tiempo enviados por el cliente. El endpoint de envío carece de autenticación y no verifica que las respuestas correspondan a una partida real. Tratar el ranking como orientativo y evitar introducir datos personales en nombres de prueba.
- GitHub Pages sirve el frontend según el flujo documentado. Antes de publicar en `main`, comprobar el destino y el efecto sobre el sitio. El Worker y D1 se administran por separado.
- Commit, push, despliegues, cambios de D1 y envíos al ranking público requieren autorización. Para pruebas de integración, usar una base aislada y datos ficticios.

## Concurrencia y traspaso

- Antes de editar, revisar `ESTADO.md` y `git status --short --branch`. Registrar responsable, tarea, ámbito y rama si se reserva trabajo. Coordinar solapamientos antes de editar.
- Mantener un editor por carpeta. Usar worktrees independientes para trabajo paralelo autorizado.
- Al entregar, registrar cambios, validaciones y siguiente acción y liberar la reserva.

## Validación

Ejecutar el validador metodológico central y `git diff --check`. Para cambios de lógica o contenido, comprobar sintaxis, índices de respuestas y correspondencia de módulos. No hay un manifiesto con scripts de test, lint o build. Las comprobaciones de navegador y de D1 deben distinguirse de las comprobaciones estáticas.
