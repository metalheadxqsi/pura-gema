# Pura Gema — Landing Page & Catálogo Web

Sitio web editorial y catálogo en pesos colombianos (COP) para **Pura Gema**, especializado en esmeraldas de Boyacá (**Chivor** y **Coscuez** con tratamiento **F1 aceite de palma**), joyería en **oro macizo 18k**, **oro laminado 18k**, piezas personalizadas y dinámica transparente de rifas tipo **Lotería de Boyacá**.

## Cómo editar el contenido sin tocar código

### Opción 1: Editor local visual en `/admin` (recomendado)
1. Ingresa a `/admin` (por ejemplo, `http://localhost:5173/admin` en desarrollo o `https://tudominio.com/admin` en producción).
2. Inicia sesión con la contraseña configurada en `VITE_ADMIN_PASSWORD` (por defecto: `puragema2026`).
3. Agrega, edita o marca piezas como **Vendida** / **En rifa**, o ajusta los textos de marca y WhatsApp.
4. Haz clic en **Descargar catalogo.json** y reemplaza el archivo `src/data/catalogo.json` en el proyecto.

### Opción 2: Editar `src/data/catalogo.csv` y convertir a JSON
1. Edita `src/data/catalogo.csv` en Excel, LibreOffice o Google Sheets (separa múltiples fotos con `|`, por ejemplo `/images/anillo-chivor.jpg|/images/hero-esmeralda.jpg`).
2. Ejecuta:
   ```bash
   npm run sync:catalogo
   ```
   Esto actualiza automáticamente el arreglo `piezas` en `src/data/catalogo.json` conservando los textos de marca y secciones.

### Opción 3: Editar `src/data/catalogo.json` directamente
Todos los textos de portada, número de WhatsApp (`marca.whatsappNumero`), notas de envío/garantía y fichas de producto viven en `src/data/catalogo.json`.

## Imágenes locales
Coloca tus fotografías optimizadas en `public/images/` y referéncialas en el campo `imagenes` como `/images/nombre-archivo.jpg`.

## Desarrollo local y compilación
```bash
npm install
npm run dev
npm run build
```

## Despliegue en Vercel o Netlify
El repositorio incluye `vercel.json` y `netlify.toml` con reescritura SPA (`/* -> /index.html`) para que `/admin` funcione al recargar la página.

1. Configura la variable de entorno opcional `VITE_ADMIN_PASSWORD` en el panel de Vercel o Netlify si deseas cambiar la contraseña por defecto (`puragema2026`).
2. Comando de compilación: `npm run build` · Directorio de salida: `dist`.
