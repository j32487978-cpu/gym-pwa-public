# Serie · Diario de entrenamiento

**¿Solo quieres entrenar y registrar comidas? Elige la opción 1.** Abre Serie desde una dirección HTTPS y pulsa **Crear mi primera rutina**. No necesitas una cuenta en la app, una clave de IA ni Cloudflare.

| Opción | Qué necesitas | Disponibilidad en esta versión |
| --- | --- | --- |
| 1. Sin IA | Un navegador y la app | Entrenamiento, catálogo, historial, progreso y nutrición manual |
| 2. Clave de IA directa en el navegador | Tu clave de Gemini y un dispositivo personal | Escáner de fotos y descripciones, con conexión |
| 3. IA mediante un proxy propio | Una clave de Gemini y un servicio que la proteja | Escáner de fotos y descripciones, con conexión |

Si ya tienes el enlace, puedes pasar directamente a la instalación. Si tienes los archivos, consulta [cómo publicar la app](#publicar-la-app-en-un-alojamiento-https).

## Instalar en Android o iOS

Una PWA es una web que puedes instalar como aplicación. Abre la **URL HTTPS de la app**, no la página del código en GitHub. Si recibes el enlace en un chat, ábrelo en el navegador del móvil.

- **Android con Chrome**. Abre el menú **⋮**, toca **Añadir a pantalla de inicio → Instalar** y confirma. Según tu versión, puede aparecer **Instalar y crear acceso directo** o **Instalar aplicación**. [Ayuda de Chrome](https://support.google.com/chrome/answer/9658361?hl=es&co=GENIE.Platform%3DAndroid).
- **iPhone o iPad con Safari**. Toca **Compartir → Añadir a pantalla de inicio**. Activa **Abrir como app web** si aparece y toca **Añadir**. Si falta la opción, busca **Editar acciones** al final del menú. [Ayuda de Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios).

Abre la app desde el icono con Internet la primera vez. Espera a que termine de cargar para que el navegador guarde los archivos. Antes de ir al gimnasio, prueba a cerrar la app y volver a abrirla en modo avión.

## Opción 1 — Sin IA ni Cloudflare

Deja vacíos los campos del escáner. La app funciona sin servidor propio, sin base de datos remota y sin clave de API. Solo necesitas alojamiento estático para distribuir los archivos y recibir actualizaciones. Una vez guardados en el dispositivo, puedes entrenar sin conexión.

- **Entreno**. Crea y edita rutinas, consulta el catálogo y usa el temporizador. Introduce kilos y repeticiones, marca cada serie terminada con ✓ y pulsa **Guardar sesión**. El reloj junto al ejercicio muestra la última sesión registrada.
- **Progreso**. Consulta el historial, el volumen y las gráficas. Introduce tu peso en **Medidas del día**. Puedes fijar una meta en **Ajustes** cuando quieras.
- **Nutrición → Registro manual**. Escribe el nombre de la comida, las calorías y los gramos de proteína, hidratos y grasa. Pulsa **Registrar comida**. Si configuras objetivos diarios en Ajustes, verás cuánto te queda.

### Montar tu primera rutina

En un navegador nuevo, Serie empieza sin días, ejercicios asignados, medidas, objetivos ni historial. No hace falta rellenar un perfil. Si ya tenías rutinas guardadas, la actualización las conserva.

1. En **Entreno** pulsa **Crear mi primera rutina**. Se abre un borrador con un día vacío. Escribe su nombre y elige un día de la semana o deja «Sin asignar».
2. Pulsa **Añadir ejercicio**. Filtra por músculo y busca por nombre o grupo muscular. El filtro abarca los músculos principales y secundarios. La búsqueda admite nombres en inglés y las traducciones disponibles en español.
3. Pulsa una tarjeta o **Ejercicio manual**. En el segundo caso escribe el nombre y los músculos. Define series, mínimo y máximo, descanso en segundos, RIR (repeticiones que te quedarían en reserva) y unidad (`reps`, `reps/lado` o `s/lado`). Pulsa **Aplicar**.
4. Usa **＋ Día** para añadir otros días. Cada día necesita al menos un ejercicio. Usa las flechas para ordenar los ejercicios, **Subir día** o **Bajar día** para ordenar los días y **Editar** o **Quitar** para ajustar la lista.
5. Pulsa **Guardar rutinas**. Para hacer cambios más tarde, entra en **Entreno → Editar rutinas** o en **Ajustes → Mi rutina**.

**¿Por qué no puedo guardar?** Todos los días del borrador deben tener al menos un ejercicio, incluso los que no estás viendo. El editor selecciona el primer día vacío y muestra su nombre. Añade un ejercicio y vuelve a guardar o, si creaste el día por error, pulsa **Quitar día vacío y guardar**. Si quedan más días vacíos, el botón te lleva al siguiente. Si solo tienes un día, añade al menos un ejercicio.

En **Ajustes** puedes personalizar el nombre, el peso de partida, la meta y los objetivos de nutrición. Son opcionales. Para registrar una medida real usa **Progreso → Medidas del día**. Solo se guardan las series que marques con ✓ al guardar una sesión.

### Fotos del catálogo y uso sin conexión

Para probarlo en el móvil, abre la app una vez con conexión y espera a que termine de cargar. Consulta las fotos que quieras guardar, cierra la app, activa el modo avión con el wifi apagado y vuelve a abrirla desde el mismo acceso. Comprueba que puedes abrir el catálogo y registrar una serie. El escáner de IA requiere conexión.

El buscador y la asociación de fotos admiten nombres y alias habituales en español, como «Press de banca», «Dominadas» o «Remo con mancuerna». Al crear o editar un ejercicio personalizado, verás la referencia si el nombre tiene una coincidencia clara.

El índice de 897 ejercicios y los mapas musculares SVG vienen con la aplicación. Al abrir el catálogo o el historial de un ejercicio se solicita la primera foto de ejemplo de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) mediante `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<id>/0.jpg`. El navegador solicita las imágenes bajo demanda. GitHub recibe la dirección IP y la ruta de la foto, sin el diario ni los objetivos.

Cuando el Service Worker está activo, guarda las fotos consultadas en la caché del navegador. Sin conexión, las fotos que aún no estén guardadas se sustituyen por el icono de la mancuerna. Los ejercicios sin vínculo ni coincidencia muestran el mapa muscular local. Las fotos no se incluyen en las copias JSON.

### Importar y exportar

- **Importar JSON** en la pantalla inicial reconoce tanto una lista de rutinas como una copia completa. Una rutina se abre como borrador para revisar y guardar. Una copia completa requiere confirmación para reemplazar los datos locales.
- Para compartir solo la rutina, abre el editor y despliega **Importar y exportar**. **Exportar JSON** descarga `routines.json`. **Importar JSON** carga otra lista en el borrador y conserva el historial.
- El archivo de rutinas es una lista de días con `id`, `name`, `focus`, `day` y `exercises`. Domingo es 0, sábado es 6 y −1 significa sin asignar. Exporta tu rutina para ver el formato completo.
- Para trasladar el diario entero, usa **Ajustes → Copia completa del diario**. Antes de restaurar, guarda una copia del diario actual.

### Dónde se guardan tus datos

Serie guarda el perfil, las rutinas, los ajustes, las sesiones, las medidas y las comidas en el almacenamiento local del navegador (`localStorage`). La caché del navegador guarda los archivos de la app y las fotos consultadas. **No hay sincronización automática ni una copia de tu diario en la nube.**

Si cambias de teléfono, navegador o dirección web, puede aparecer un diario vacío. Antes de cambiar, borrar datos del navegador o desinstalar, abre **Ajustes → Copia completa del diario → Descargar copia**. En el dispositivo nuevo, pulsa **Importar JSON** al empezar o **Restaurar copia** en Ajustes. Comprueba los datos antes de aceptar el reemplazo.

Guarda el archivo en privado, fuera del repositorio. La copia completa excluye la conexión al escáner. El diario no se cifra dentro de la app y quien use el mismo perfil de navegador en la misma dirección puede leerlo. Evita el modo privado si quieres conservar los registros.

## Opción 2 — Clave propia directamente en el navegador

Usa este modo solo en tu propio dispositivo y en una copia de la app en la que confíes. No necesitas un Worker. Si prefieres que la clave permanezca fuera del navegador, usa la opción 3.

### Cómo obtener una clave de Gemini

1. Entra en [Google AI Studio](https://aistudio.google.com/apikey) con tu cuenta de Google y acepta las condiciones si se solicitan.
2. En **Dashboard → API Keys**, comprueba si ya tienes un proyecto y una clave. Si necesitas conectar un proyecto existente, entra en **Projects → Import projects**, selecciónalo y vuelve a **API Keys**.
3. Pulsa **Create API key**, selecciona tu proyecto y confirma. Copia la clave a un gestor de contraseñas. No la publiques en GitHub, ni en capturas, ni dentro de los archivos de la web. [Guía de Google AI Studio](https://ai.google.dev/gemini-api/docs/api-key).
4. Comprueba las [tarifas](https://ai.google.dev/gemini-api/docs/pricing) y los [límites de uso](https://ai.google.dev/gemini-api/docs/rate-limits) de tu proyecto. El alojamiento gratuito de la app no garantiza análisis gratuitos.

### Activar Gemini directo

1. Abre **Ajustes → IA / Escáner** y elige **API key directa en el navegador (Gemini)**.
2. Lee el aviso, pega tu clave en **API key de Gemini** y pulsa **Guardar**.
3. En **Nutrición**, elige **Analizar foto**, **Subir desde galería** o **Analizar texto**. Revisa la estimación antes de confirmarla.
4. Para retirarla, vuelve a ese apartado, marca **Borrar clave guardada al guardar** y pulsa **Guardar**. Guardar en modo proxy también elimina la clave directa.

El navegador envía la clave y la foto o descripción directamente a Google al analizar. La clave queda en `localStorage`, fuera de las copias JSON. **Se guarda sin cifrar** y una persona con acceso a ese perfil, un script de la web o una extensión con permisos suficientes podría leerla y consumir tu cuota. **Reserva este método para pruebas personales en tu propio dispositivo.** Google [desaconseja exponer claves en aplicaciones cliente](https://ai.google.dev/gemini-api/docs/api-key#security-best-practices).

Compartir la URL de una web estática no copia el almacenamiento de tu navegador al de otra persona. El peligro aparece si compartes el perfil del navegador, incluyes la clave en el código público o usas una web cuyo código puede cambiar sin tu control. Para una instancia compartida, usa un proxy con control de acceso. Si una clave se filtra, revócala y genera otra.

## Opción 3 — Escáner con proxy propio, recomendada para usar IA

Un **proxy** es un servicio que recibe la petición de la app y consulta a Gemini por ti. La clave de Google permanece en el servicio. El navegador solo necesita su URL y una contraseña independiente que puedes cambiar sin sustituir la clave de Google.

Puedes alojar la app en GitHub Pages o Netlify y usar Cloudflare únicamente para el escáner. Necesitas la URL HTTPS definitiva de la app y la clave del apartado anterior.

### Paso 1. Crear el Worker

1. Entra en el [panel de Cloudflare](https://dash.cloudflare.com/) y abre **Workers & Pages → Create application**.
2. Elige crear un **Worker** con el ejemplo **Hello World**, ponle un nombre único y pulsa **Deploy**.
3. Abre **Edit code**. Copia el contenido completo de [worker-template/worker.mjs](worker-template/worker.mjs), reemplaza el ejemplo y pulsa **Deploy**. No escribas la clave en el código.

### Paso 2. Configurar los secretos y el origen

Abre el Worker de análisis y entra en **Settings → Variables and Secrets → Add**. Añade cada fila por separado. Selecciona **Secret** para las dos credenciales y **Text** para los valores públicos. [Instrucciones de Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/).

| Nombre exacto | Tipo | Qué introducir |
| --- | --- | --- |
| `GEMINI_API_KEY` | Secret | La clave que obtuviste en Google AI Studio. Solo se pega aquí. |
| `SCAN_TOKEN` | Secret | Una contraseña nueva y distinta de la clave de Google. Genera al menos 32 letras y números aleatorios con un gestor de contraseñas. |
| `ALLOWED_ORIGIN` | Text | El protocolo y dominio de la **app**, sin ruta ni barra final. Si la app abre en `https://ejemplo.org/serie/`, escribe `https://ejemplo.org`. |
| `GEMINI_MODEL` | Text, opcional | Déjalo sin definir para usar `gemini-3.1-flash-lite`. |

Guarda y pulsa **Deploy** para aplicar los cambios. Copia la URL HTTPS del **Worker de análisis**. Es distinta de la URL que utilizas para abrir la app.

### Paso 3. Conectar la app y probarla

1. En **Ajustes → IA / Escáner** selecciona **Proxy en la nube (recomendado)**.
2. En **URL HTTPS de tu Worker** pega la URL del paso anterior, sin parámetros. En **Contraseña del escáner · SCAN_TOKEN** pega la contraseña que generaste, nunca la clave de Google. Pulsa **Guardar**.
3. Abre **Nutrición**. Prueba primero **Analizar texto** con una descripción sencilla. Para una foto, pulsa **Analizar foto**, concede permiso a la cámara y toca **Capturar y analizar**.
4. Revisa la estimación y corrige cantidades antes de confirmar. Si el escáner no aparece al volver a abrir la app, introduce de nuevo la contraseña. La URL queda guardada en el dispositivo y la contraseña solo durante la sesión de la pestaña (`sessionStorage`).

**Privacidad y cuota.** Al analizar, la foto comprimida o la descripción viaja al proxy y después a Gemini. La app no guarda la captura en la galería ni en el diario. Consulta las [condiciones de Google](https://ai.google.dev/gemini-api/terms) antes de enviar contenido sensible. Usa solo un proxy de confianza. Quien conozca la URL y el `SCAN_TOKEN` podrá consumir cuota a través del servicio. No publiques esa contraseña. Si se filtra, cámbiala en el Worker y en la app.

Si el análisis falla, comprueba la URL del Worker, la contraseña, el origen exacto de la app y la cuota de Gemini. Puedes seguir registrando comidas manualmente sin conexión.

### ¿Puedo usar otro proveedor o un servicio sin servidor distinto?

Sí, si adaptas el proxy. La plantilla incluida llama a Gemini. Para otro proveedor necesitas traducir su respuesta al formato de Serie. La app envía un POST HTTPS con `Authorization: Bearer <SCAN_TOKEN>` y un JSON con `text` e `image` (JPEG en base64). El servicio debe aceptar solicitudes CORS desde la app, responder al método OPTIONS y devolver exactamente `name`, `kcal`, `protein`, `carbs` y `fat`. El nombre es texto y los cuatro totales son números. No basta con pegar una clave de otro proveedor en Ajustes.

## Publicar la app en un alojamiento HTTPS

Si ya tienes una URL de Serie, puedes omitir este apartado. Si tienes el proyecto, publica **solo el contenido de `public/`**. La página de entrada es `index.html`. No hace falta compilar. Elige una de estas opciones y conserva la URL de producción.

### Netlify sin GitHub

1. Inicia sesión en [Netlify Drop](https://app.netlify.com/drop).
2. Arrastra la carpeta `public/` al área de carga. Espera a que termine y abre la dirección HTTPS que te asignen.
3. Para actualizar, vuelve a desplegar la carpeta en el mismo sitio. [Guía de despliegue de Netlify](https://docs.netlify.com/deploy/create-deploys/).

### Si quieres tener tu propia copia en GitHub

Elige una de estas opciones. El repositorio debe tener `public/` y `worker-template/` en la raíz.

**Si ya ves este proyecto en GitHub**, inicia sesión, pulsa **Fork → Create a new fork**, selecciona tu cuenta y confirma. Comprueba que estás trabajando en tu copia. [Guía de GitHub sobre forks](https://docs.github.com/en/get-started/start-your-journey/fork-a-repo).

**Si tienes la carpeta descargada**, usa [GitHub Desktop](https://desktop.github.com/).

1. Descomprime el archivo si procede. En GitHub Desktop inicia sesión y elige **File → New repository**. Selecciona una ubicación nueva, fuera de cualquier repositorio privado.
2. En la nueva carpeta copia únicamente el contenido de esta distribución, incluido `.gitignore`. No copies la carpeta superior, directorios `.git` ajenos, copias de datos ni credenciales.
3. En **Changes** revisa los archivos. Escribe un resumen, pulsa **Commit to main** y luego **Publish repository**. Desmarca **Keep this code private** solo si quieres hacerlo público. [Guía de publicación de GitHub](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop).

### GitHub Pages

1. Crea en GitHub un repositorio para el sitio estático. Copia **el contenido** de `public/` en la raíz de ese repositorio, de modo que `index.html` quede en el primer nivel. Si conservas el proyecto completo en otro repositorio, déjalo separado.
2. En el repositorio del sitio abre **Settings → Pages**. En **Build and deployment** elige **Deploy from a branch**.
3. Selecciona la rama que contiene la web, normalmente `main`, elige **/(root)** y pulsa **Save**. Cuando termine la publicación, abre la URL HTTPS indicada en Pages. [Guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Cloudflare Pages con GitHub

1. Crea una cuenta en [Cloudflare](https://dash.cloudflare.com/). En **Workers & Pages** pulsa **Create application**, busca la opción **Pages** y elige importar un repositorio Git.
2. Conecta GitHub, autoriza solo el repositorio de esta PWA y selecciónalo. Elige la rama de producción, normalmente `main`.
3. Pon un nombre único al proyecto. Selecciona **None** como framework, usa `exit 0` como comando de compilación y **`public`** como directorio de salida. Deja el directorio raíz por defecto. No añadas secretos.
4. Pulsa **Save and Deploy**. Abre la URL de producción, no la vista previa de un commit. Guárdala para instalar la app y configurar el escáner. Los cambios en la rama de producción generan nuevos despliegues.

Consulta las guías de [integración Git](https://developers.cloudflare.com/pages/get-started/git-integration/) y [sitios estáticos](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/).

### Cloudflare Workers con archivos estáticos

1. Instala Node.js LTS y abre una terminal en la carpeta donde está este README.
2. Copia `wrangler.example.jsonc` a `wrangler.jsonc` y cambia `name` por un nombre único. Conserva `assets.directory` como `./public`.
3. Ejecuta `npx wrangler login` y acepta el acceso desde el navegador. Ejecuta `npx wrangler deploy` y abre la URL que aparece al finalizar. Repite el despliegue cuando actualices los archivos. [Guía de Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/).

## Prueba local y mantenimiento

Desde la raíz del proyecto ejecuta `python -m http.server 8080 --bind 127.0.0.1 --directory public` (en Windows puedes usar `py`). Abre `http://127.0.0.1:8080/`. Abrir el HTML con doble clic no permite instalar la PWA. Para probar en el móvil usa la versión HTTPS. Si cambias los recursos, incrementa la versión en `public/sw.js` y actualiza la lista de archivos si corresponde.

El catálogo utiliza los datos de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) bajo [The Unlicense](public/exercises/LICENSE). Las fotografías se consultan desde el repositorio de referencia y no se redistribuyen en esta carpeta. El proyecto de origen advierte que su licencia de datos no cubre necesariamente las fotos. Revisa los derechos de uso antes de publicar tu despliegue.

