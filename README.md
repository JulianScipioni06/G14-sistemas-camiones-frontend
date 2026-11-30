# Sistema de Gestión Logística y Flota — Frontend (Grupo 14)

Aplicación web SPA desarrollada con **React, TypeScript y Vite** para la administración operativa y financiera de una empresa de transporte de cargas.

## Tecnologías

- **Framework y Lenguaje:** React + TypeScript + Vite
- **Gestor de Paquetes:** `pnpm`
- **Cliente HTTP y Enrutamiento:** Axios + React Router
- **Estandarización:** ESLint + TypeScript

## Funcionalidades

- **Estructura Global:** Header, menú lateral de navegación, Footer, Perfil de usuario y Dashboard con métricas y accesos rápidos.
- **Autenticación:** Login con JWT, registro de usuarios y recuperación de contraseña.
- **Módulos de Gestión (10 entidades):** Usuarios, Choferes, Camiones, Acoplados, Clientes, Viajes, Reparaciones, Ingresos, Gastos e Incidencias.
- **Operaciones por Entidad:** Listado con paginado, selector de registros por página y búsqueda dinámica; vista de detalle y edición en formulario; alta, baja y exportación de listados a **PDF** y **Excel (`.xlsx`)**.

## Instalación y ejecución local

1. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone [https://github.com/JulianScipioni06/G14-sistemas-camiones-frontend.git](https://github.com/JulianScipioni06/G14-sistemas-camiones-frontend.git)
   cd G14-sistemas-camiones-frontend
   pnpm install
   ```

2. Crear el archivo `.env` en la raíz a partir de `sample.env` (`.env` está ignorado en Git):
   ```bash
   cp sample.env .env
   ```
   Verificar que `VITE_API_URL` apunte a la API local (`http://localhost:3000/api/v1`).

3. Iniciar el entorno de desarrollo:
   ```bash
   pnpm dev
   ```
   La aplicación quedará disponible en `http://localhost:5173`.

4. Otros scripts disponibles:
   ```bash
   pnpm build   # Genera el bundle de producción en dist/
   pnpm lint    # Verifica reglas de estilo y tipado
   ```