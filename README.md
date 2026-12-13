# Trivial SAP

Tarjetas tipo test sobre SAP (FI · MM · SD · HR · BTP · BW · PM · QM · WM · ABAP · Fiori · Joule) — sesión de 10 preguntas aleatorias con navegación adelante/atrás, racha, resultado final, ranking global por módulo y exportación de tarjeta como imagen para LinkedIn.

Estética: fusión entre la barra de estado clásica de SAP GUI (cabecera de la tarjeta) y un cuerpo de tarjeta moderno estilo Fiori.

## Contenido
- `index.html` — app estática (HTML, CSS y JavaScript, sin compilación). Carga Google Fonts, Google Analytics y `html2canvas`, y consulta el Worker para el ranking.
- [`sap-trivial-worker/`](sap-trivial-worker/) — Worker del ranking, configuración de Wrangler y esquema D1. El backend se despliega por separado.
- [`AGENTS.md`](AGENTS.md) — instrucciones de mantenimiento. [`ESTADO.md`](ESTADO.md) y el [backlog](docs/tareas/BACKLOG.md) indican dónde retomar el trabajo.

## Ranking global
Al terminar una sesión, cualquiera puede escribir su nombre y enviar su puntuación al ranking del módulo jugado (o "Todos"). La puntuación se calcula en el servidor como `aciertos × 1000 + bonus de rapidez (máx. 600 pts)`: los aciertos siempre pesan más que la velocidad. El ranking se lee desde cualquier punto de la app con el botón "🏆 Ver ranking".

`RANKING_API` ya apunta a un Worker en la configuración versionada. Su disponibilidad y el estado de D1 quedan por verificar. Cualquier despliegue o cambio de base requiere revisar `sap-trivial-worker/wrangler.toml` y confirmar el entorno autorizado.

## Publicar con GitHub Pages
1. Sube `index.html` (y este README) a la rama `main` del repo.
2. En GitHub → Settings → Pages → Source: rama `main`, carpeta `/ (root)`.
3. La app quedará disponible en `https://aancos.github.io/trivial_sap/`.

## Banco de preguntas
260 preguntas (20 por módulo, 40 en HR), en `index.html`, dentro del array `QUESTIONS`. Para añadir más, sigue el mismo formato:

```js
{ module:"FI", q:"Pregunta...",
  options:["A","B","C","D"], correct:0,
  note:"Explicación breve." },
```

El banco incluye preguntas de cuatro y cinco opciones. `correct` es un índice que empieza en cero. Si añades un módulo, mantenlo también en `RANKING_MODULES` de `index.html` y en `MODULOS_VALIDOS` de `sap-trivial-worker/worker.js`.

— Consultor en Sentido Común · aancos.com
