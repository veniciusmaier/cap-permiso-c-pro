# CAP & Permiso C PRO — versión inicial

Aplicación web progresiva (PWA) responsive para instalar en Android y Windows.

## Requisitos
- Node.js 20.19+ (recomendado)
- npm

## Ejecutar en Windows
1. Instala Node.js desde https://nodejs.org/
2. Descomprime este proyecto en una carpeta, por ejemplo `C:\\CAP-Permiso-C-PRO`.
3. Abre esa carpeta en Visual Studio Code o abre CMD dentro de ella.
4. Ejecuta:
   ```bash
   npm install
   npm run dev
   ```
5. Abre la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Crear la versión de producción
```bash
npm run build
npm run preview
```

## Instalar
Para instalarla como app en Android y Windows, primero habrá que publicar la compilación en un hosting HTTPS. Después:
- Android/Chrome: menú ⋮ → Instalar aplicación.
- Windows/Chrome o Edge: icono Instalar en la barra de direcciones o menú del navegador → Instalar.

## Qué incluye esta primera versión
- Panel de inicio.
- Modo estudio con filtros por permiso y tema.
- Simulacro de práctica de 10 preguntas.
- Corrección y explicación en español.
- Seguimiento local de respuestas y precisión.
- PWA preparada para instalación.

## Importante: contenido
El banco incluido contiene 20 preguntas originales de práctica para probar el funcionamiento. No son preguntas oficiales de DGT/AEOL ni una lista verificada de preguntas más frecuentes. No debe usarse como único material para preparar el examen. Para ampliar el banco con rigor, cada bloque debe contrastarse con normativa vigente y fuentes oficiales (DGT, BOE y normativa UE aplicable); los materiales AEOL del alumno solo deben incorporarse si el usuario tiene derecho a utilizarlos.
