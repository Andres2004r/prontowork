# ProntoWork

Plataforma web colombiana que conecta trabajadores temporales con empleadores.

## Tecnologías

- **Backend:** Node.js + Fastify
- **Frontend:** React + Vite + Tailwind CSS
- **Base de datos:** PostgreSQL + PostGIS
- **Chat:** Socket.io
- **Mapas:** OpenStreetMap + Leaflet

## Instalación local

### Requisitos
- Node.js v20+
- PostgreSQL 16 + PostGIS

### Backend
```bash
cd packages/backend
cp .env.example .env
# Editar .env con tus credenciales
npm install
npm run dev
```

### Frontend
```bash
cd packages/frontend
cp .env.example .env
npm install
npm run dev
```

## Variables de entorno

Ver `.env.example` en cada carpeta.

## Equipo

| Rol | Nombre |
|-----|--------|
| Desarrollador Full Stack | Andrés Felipe Ramirez|

> Proyecto desarrollado íntegramente por Andrés — diseño, frontend, backend, base de datos y despliegue.