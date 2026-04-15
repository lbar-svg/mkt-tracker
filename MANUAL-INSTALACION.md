# Manual de instalación — MKT Tracker
## Netlify + Supabase · Guía paso a paso

---

## Qué necesitas antes de empezar

- Cuenta en **GitHub** (gratuita) → https://github.com
- Cuenta en **Netlify** (gratuita) → https://netlify.com
- Cuenta en **Supabase** (gratuita) → https://supabase.com
- **Node.js** instalado en tu computadora → https://nodejs.org (versión 18 o superior)

---

## PASO 1 — Preparar los archivos en tu computadora

1. Crea una carpeta llamada `mkt-tracker` en tu escritorio.
2. Copia dentro de ella exactamente esta estructura:

```
mkt-tracker/
├── netlify.toml
├── package.json
├── supabase-setup.sql      ← solo para referencia, no se sube
├── netlify/
│   └── functions/
│       └── tasks.js
└── public/
    └── index.html
```

3. Abre una terminal (CMD en Windows, Terminal en Mac) dentro de la carpeta `mkt-tracker`.
4. Ejecuta este comando para instalar dependencias:

```bash
npm install
```

Verás que se crea una carpeta `node_modules`. Eso es correcto.

---

## PASO 2 — Crear la base de datos en Supabase

1. Ve a https://supabase.com e inicia sesión.
2. Haz clic en **"New project"**.
3. Ponle un nombre (por ejemplo: `mkt-tracker`), elige una contraseña segura y selecciona la región más cercana a Perú (puede ser `South America (São Paulo)`).
4. Espera 1-2 minutos a que el proyecto se cree.
5. En el menú lateral izquierdo, haz clic en **"SQL Editor"**.
6. Haz clic en **"New query"**.
7. Abre el archivo `supabase-setup.sql` de tu carpeta, copia todo su contenido y pégalo en el editor.
8. Haz clic en el botón **"Run"** (ícono de triángulo / play).
9. Deberías ver el mensaje `Success. No rows returned`. La tabla está creada.

---

## PASO 3 — Obtener las credenciales de Supabase

1. En el menú lateral de Supabase, haz clic en el ícono de **engranaje (Settings)** al fondo.
2. Haz clic en **"API"**.
3. Anota (copia en un bloc de notas) estos dos valores:

| Variable | Dónde encontrarla |
|---|---|
| `SUPABASE_URL` | Sección **"Project URL"** — empieza con `https://` |
| `SUPABASE_SERVICE_ROLE_KEY` | Sección **"Project API keys"** → fila **"service_role"** → haz clic en **"Reveal"** |

> ⚠️ La `service_role` key es secreta. No la compartas ni la pongas en el código. Solo va en Netlify.

---

## PASO 4 — Subir el proyecto a GitHub

1. Ve a https://github.com e inicia sesión.
2. Haz clic en el botón **"+"** (esquina superior derecha) → **"New repository"**.
3. Ponle el nombre `mkt-tracker`, márcalo como **Private** y haz clic en **"Create repository"**.
4. En la página que aparece, copia los comandos de la sección **"…or push an existing local repository from the command line"**. Son algo así:

```bash
git remote add origin https://github.com/TU_USUARIO/mkt-tracker.git
git branch -M main
git push -u origin main
```

5. En la terminal, dentro de tu carpeta `mkt-tracker`, ejecuta:

```bash
git init
git add .
git commit -m "primer deploy"
```

6. Luego pega y ejecuta los tres comandos que copiaste de GitHub.
7. Recarga la página de GitHub. Deberías ver tus archivos ahí.

---

## PASO 5 — Conectar el repositorio a Netlify

1. Ve a https://app.netlify.com e inicia sesión.
2. Haz clic en **"Add new site"** → **"Import an existing project"**.
3. Haz clic en **"GitHub"** y autoriza el acceso.
4. Busca y selecciona el repositorio `mkt-tracker`.
5. En la configuración del deploy, verifica que diga:
   - **Base directory**: vacío (déjalo en blanco)
   - **Build command**: `npm install` ← escribe esto si no aparece
   - **Publish directory**: `public`
6. NO hagas clic en Deploy todavía. Primero configura las variables.

---

## PASO 6 — Configurar las variables de entorno en Netlify

1. Antes de hacer deploy, en esa misma pantalla busca la sección **"Environment variables"** y haz clic en **"Add variable"**.
2. Añade la primera variable:
   - **Key**: `SUPABASE_URL`
   - **Value**: pega la URL que copiaste de Supabase
3. Haz clic en **"Add variable"** de nuevo:
   - **Key**: `SUPABASE_SERVICE_ROLE_KEY`
   - **Value**: pega la service role key que copiaste de Supabase
4. Ahora sí haz clic en **"Deploy site"**.

---

## PASO 7 — Verificar que todo funciona

Netlify tarda 1-3 minutos en el primer deploy. Cuando termine:

1. Haz clic en la URL que te da Netlify (algo como `https://nombre-aleatorio.netlify.app`).
2. Deberías ver el dashboard con todas las tareas cargadas.
3. El indicador en la barra superior debe mostrar **"Servidor conectado"** en verde.
4. Prueba añadir una tarea, cambiarle el estado, y luego ábrela desde otro dispositivo o navegador. Los cambios deben aparecer al hacer clic en **"Actualizar"**.

Para verificar que la API funciona directamente, visita:
```
https://tu-sitio.netlify.app/api/tasks
```
Deberías ver un JSON con todas las tareas.

---

## PASO 8 — Poner un dominio personalizado (opcional)

1. En tu sitio en Netlify, ve a **Site configuration** → **Domain management**.
2. Haz clic en **"Add a domain"** y sigue las instrucciones.
3. Netlify incluye HTTPS gratuito automáticamente.

---

## Cómo hacer cambios en el futuro

Cada vez que modifiques un archivo y quieras publicar los cambios:

```bash
git add .
git commit -m "descripción del cambio"
git push
```

Netlify detecta el push automáticamente y hace un nuevo deploy en 1-2 minutos.

---

## Solución de errores comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| El indicador dice "Sin datos del servidor" | Variables de entorno mal configuradas | Ve a Netlify → Site config → Environment variables y verifica que estén bien escritas. Luego haz un nuevo deploy. |
| Error al abrir `/api/tasks` | La tabla no existe en Supabase | Ejecuta el SQL del Paso 2 de nuevo. |
| La página carga pero no guarda cambios | `service_role` key incorrecta | Cópiala de nuevo desde Supabase Settings → API → service_role → Reveal. |
| Deploy falla en Netlify | Error en `tasks.js` o falta `package.json` | Revisa los logs de deploy en Netlify → Deploys → haz clic en el deploy fallido. |
| Funciona en una PC pero no en otra | Caché del navegador | Presiona el botón "Actualizar" del dashboard o Ctrl+F5 en el navegador. |

---

## Resumen de lo que hace cada archivo

- `netlify.toml` — le dice a Netlify cómo construir el sitio y dónde están las funciones
- `package.json` — lista las dependencias del backend (Supabase)
- `netlify/functions/tasks.js` — el servidor que lee y guarda en Supabase
- `public/index.html` — toda la interfaz visual del dashboard
- `supabase-setup.sql` — el script que crea la tabla en la base de datos
