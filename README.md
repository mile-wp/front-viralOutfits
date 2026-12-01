# Viral Outfits

**Grupo 6 - Jueves noche**

Aplicación web de e-commerce de indumentaria con remeras, pantalones, calzado, abrigos y accesorios.

## Ejecución local

Requiere Node.js y npm.

```bash
npm install
npm run dev
```

## Ejecución completa con Docker Compose

Requiere Docker Desktop (o Docker Engine) con Docker Compose. Este repositorio contiene el frontend; el backend Spring Boot está en el repositorio hermano `back-viralOutfits`. Para usar Compose, ambos repositorios deben estar clonados en carpetas hermanas:

```text
apis/
  front-viralOutfits/
  back-viralOutfits/
```

Desde la carpeta del frontend:

1. Copiar `.env.example` a `.env`.
2. Construir y levantar frontend, backend y MySQL:

   ```bash
   docker compose up --build -d
   ```

3. Abrir <http://localhost:5173>.

El frontend se sirve con Nginx y conserva el fallback de rutas de React. La API queda disponible en `http://localhost:8080`. MySQL queda aislado dentro de la red de Compose y no publica su puerto en el host. El backend espera a que la base de datos pase su healthcheck antes de iniciar. Los datos de MySQL persisten en el volumen `mysql_data`.

### Configuración

Las variables están documentadas en `.env.example`. Los valores de contraseña incluidos son solo para desarrollo local; reemplazarlos antes de cualquier uso compartido o despliegue. Los cambios en `VITE_API_URL` o `VITE_USE_MOCK` requieren reconstruir el frontend:

```bash
docker compose up --build -d
```

`VITE_USE_MOCK=false` conecta el frontend con el backend; usar `true` para cargar los JSON locales de `public/data`.

Para detener los servicios:

```bash
docker compose down
```
