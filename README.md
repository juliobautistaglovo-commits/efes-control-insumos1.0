# EFES · Control de Insumos — App multiplataforma

Con este proyecto, el mismo dashboard que ya venías usando se convierte en:

- **App instalable en el celular** (Android e iPhone) — PWA, vía GitHub Pages.
- **App de escritorio para Windows** (`.exe`) — instalador real, compilado automáticamente.
- **App de escritorio para Mac** (`.dmg`) — instalador real, compilado automáticamente.

Todo desde el mismo código, sin que vos ni nadie del equipo necesiten una Mac, Xcode, ni cuentas de desarrollador pagas. GitHub hace el trabajo pesado gratis.

---

## ⚠️ Importante: cómo funcionan los datos acá

Cada instalación (cada celular, cada PC) **guarda sus propios datos en ese dispositivo** — ya no comparten el mismo storage de Claude. Esto significa:

- Si el encargado de Patagonia carga datos desde su celular, esos datos quedan guardados *en ese celular*. No los ves automáticamente vos ni los demás locales — **a menos que configures la Base de Datos Central (ver más abajo)**, que es justamente la solución a esto.
- Lo que sí mejora siempre, con o sin base central: dentro de cada dispositivo, los datos **ya no se pierden nunca** al cerrar la app.

---

## 🗄️ Base de datos central (los 12 locales comparten lo mismo)

Esto convierte una Google Sheet tuya en la base de datos compartida. Es gratis, no necesita servidor propio, y lo administrás vos mismo desde Google. Setup: 10 minutos, una sola vez.

### Paso A — Crear la Google Sheet

1. Andá a [sheets.google.com](https://sheets.google.com) → **Hoja de cálculo en blanco**.
2. Ponele de nombre "EFES Control de Insumos - DB".

### Paso B — Pegar el código

1. Arriba, menú **Extensiones** → **Apps Script**. Se abre una pestaña nueva con un editor de código.
2. Te va a aparecer un archivo `Code.gs` con código de ejemplo (`function myFunction() {}`) — **borralo todo**.
3. Abrí el archivo `backend/Code.gs` de este proyecto, copiá **todo** el contenido, y pegalo en el editor de Apps Script.
4. Arriba a la izquierda, tocá el ícono de **guardar** (disquete) o `Ctrl+S` / `Cmd+S`.

### Paso C — Publicarlo como servicio web

1. Arriba a la derecha, botón azul **Implementar** (Deploy) → **Nueva implementación**.
2. Al lado de "Seleccionar tipo", tocá el ícono de engranaje ⚙️ → elegí **Aplicación web**.
3. Completá:
   - **Ejecutar como:** Yo (tu cuenta de Google)
   - **Quién tiene acceso:** Cualquier usuario
4. Tocá **Implementar**.
5. Google te va a pedir autorizar permisos (es tu propio script accediendo a tu propia Sheet) — tocá **Autorizar acceso**, elegí tu cuenta, y si te avisa "Google no verificó esta app", tocá **Avanzado** → **Ir a [nombre del proyecto] (no seguro)** → **Permitir**. Es seguro: es código que pegaste vos mismo.
6. Te va a dar una **URL que termina en `/exec`** — copiala, es la que necesitás.

### Paso D — Conectar el dashboard

1. Abrí el dashboard (la PWA o la app de escritorio).
2. Andá a la pestaña **Datos** → sección **"Base de datos central"**.
3. Pegá la URL del Paso C → tocá **Guardar**.
4. Si ese dispositivo ya tenía datos cargados, te va a preguntar si querés subirlos a la nube antes de sincronizar — decí que **sí** la primera vez.
5. Repetí este Paso D en cada celular/PC de cada local, pegando la **misma URL** en todos. A partir de ahí, todos comparten los mismos datos.

### Cómo se usa día a día

- Al abrir el dashboard, sincroniza solo y trae lo último cargado por cualquier local.
- Cada vez que guardás un movimiento o un insumo, se sube a la nube al instante (si hay internet).
- Botón **"Sincronizar ahora"** en la pestaña Datos: por si querés forzar traer lo último sin esperar a reabrir la app.
- Si un local se queda sin internet, sigue funcionando 100% local (no se pierde nada) y sincroniza solo la próxima vez que tenga señal.
- Podés abrir la Google Sheet en cualquier momento para ver los datos crudos, hacer una copia de seguridad manual, o auditar.

---

## Paso 1 — Crear el repositorio en GitHub (5 minutos, gratis)

1. Si no tenés cuenta, creá una en [github.com](https://github.com/signup) (gratis).
2. Arriba a la derecha, tocá el **+** → **New repository**.
3. Nombre: `efes-control-insumos`. Dejalo **Public** (necesario para que GitHub Pages sea gratis) o **Private** si tenés plan que lo permita. Click **Create repository**.
4. En la página del repo recién creado, tocá **uploading an existing file** (link que aparece en el medio de la página).
5. Arrastrá **todos los archivos y carpetas** de este proyecto (toda la carpeta `efes-app`, manteniendo la estructura de subcarpetas `web/`, `electron/`, `.github/`). Si el navegador no te deja arrastrar carpetas completas, subilas una por una — GitHub respeta las subcarpetas.
6. Click **Commit changes**.

## Paso 2 — Activar GitHub Pages (para la app del celular)

1. En el repo, andá a **Settings** → **Pages** (menú de la izquierda).
2. En "Build and deployment" → **Source**, elegí **GitHub Actions**.
3. Listo — no hace falta nada más, el workflow que ya está en `.github/workflows/deploy-pages.yml` se encarga solo.
4. Andá a la pestaña **Actions** del repo y esperá a que termine el workflow "Publicar la app web (PWA) en GitHub Pages" (1-2 minutos, ícono verde ✅ cuando termina).
5. Tu URL va a ser: `https://TU-USUARIO.github.io/efes-control-insumos/`

## Paso 3 — Instalar la PWA en cada celular

**Android (Chrome):** abrir la URL del Paso 2 → tocar el menú ⋮ → **Instalar app** (o **Agregar a pantalla de inicio**).

**iPhone (Safari):** abrir la URL → tocar el ícono de compartir (cuadrado con flecha) → **Agregar a inicio**.

Queda un ícono igual a una app nativa, abre en pantalla completa, y funciona sin internet una vez instalada.

## Paso 4 — Conseguir los instaladores de Windows y Mac

1. Apenas subiste los archivos en el Paso 1, el workflow "Build desktop installers" ya arrancó solo. Andá a la pestaña **Actions**.
2. Esperá a que termine (10-15 minutos la primera vez, compila en una PC con Windows real y una Mac real, ambas de GitHub).
3. Click en el run que terminó → abajo de todo vas a ver dos archivos para descargar: **windows-installer** y **mac-installer** (vienen comprimidos en .zip, así es como los entrega GitHub).
4. Descomprimí y vas a encontrar el `.exe` (Windows) o `.dmg` (Mac) — se lo pasás a cada local por mail, Drive, o como prefieras, y lo instalan haciendo doble clic como cualquier programa.

### Nota sobre "Windows protegió tu PC" / "Mac no puede verificar el desarrollador"

Como estos instaladores no están firmados con un certificado pago (cuestan unos US$200-400/año), Windows y Mac van a mostrar una advertencia la primera vez. Se resuelve así:
- **Windows:** click en "Más información" → "Ejecutar de todas formas".
- **Mac:** click derecho sobre la app → **Abrir** → confirmar en el cuadro de diálogo (solo la primera vez).

Si en algún momento querés evitar esa advertencia para todo el equipo, se puede comprar un certificado de firma de código y lo agregamos al workflow — es un paso opcional para más adelante.

## Paso 5 — Actualizaciones futuras

Cada vez que quieras subir una mejora del dashboard: actualizás el archivo `web/index.html` en GitHub (botón de lápiz ✏️ para editar, o volvés a subir el archivo) y los dos workflows se disparan solos — la PWA se actualiza en todos los celulares la próxima vez que la abran con internet, y quedan nuevos instaladores de Windows/Mac listos en Actions.

---

## Estructura del proyecto

```
efes-app/
├── web/              → la app (PWA): HTML, manifest, service worker, íconos
├── electron/          → wrapper de escritorio (Windows/Mac)
├── backend/            → Code.gs — base de datos central (Google Apps Script)
├── package.json       → configuración de compilación (electron-builder)
└── .github/workflows/ → compila Windows+Mac y publica la PWA, automático
```
