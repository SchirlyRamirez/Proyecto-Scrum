# 🎫 EstadioApp — Once Caldas App

Sistema full-stack de reserva y venta de boletas para partidos de fútbol. Permite a los hinchas elegir zona y silla en un mapa visual del estadio, reservar por 15 minutos o comprar directamente, y a los administradores gestionar partidos, estadios, localidades y ver reportes de ventas.

> Proyecto académico — Ingeniería de Sistemas y Computación, Universidad de Caldas.

## ✨ Funcionalidades

**Aficionados**
- Registro e inicio de sesión con JWT.
- Listado de próximos partidos.
- Selector visual de sillas por localidad (zona, fila, número).
- Reserva temporal (15 minutos, con expiración automática) o compra directa.
- Métodos de pago simulados: Tarjeta, Nequi, PSE.
- Historial de boletas y cancelación de boletas activas.
- Edición de perfil.

**Administradores**
- CRUD de partidos, estadios y localidades.
- Simulación de resultados de partidos (goles, posesión, tarjetas, tiros al arco).
- Finalización manual de partidos reales.
- Cancelación de partidos (con reembolso/cancelación automática de boletas asociadas).
- Reportes de ventas: ingresos totales, ventas por partido y por localidad.

## 🧱 Stack técnico

| Capa | Tecnología |
|---|---|
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth | JWT + bcrypt |
| Seguridad | Helmet, CORS configurado |
| Frontend | Astro, TailwindCSS, TypeScript |
| Testing | `node:test` (backend) |
| Calidad | ESLint + Prettier |

## 📁 Estructura del proyecto

```
.
├── backend/                 # API REST (Express + MongoDB)
│   ├── config/               # Conexión a MongoDB
│   ├── controllers/          # Lógica de negocio
│   ├── middleware/           # Auth (JWT) y manejo de errores
│   ├── models/                # Esquemas de Mongoose
│   ├── routes/                # Definición de endpoints
│   ├── tests/                  # Tests unitarios
│   ├── seed.js                 # Datos de ejemplo: usuarios y partidos
│   └── seed-estadios.js        # Datos de ejemplo: estadio y localidades
└── frontend/
    └── vigorous-visual/      # Sitio Astro + Tailwind
        └── src/
            ├── components/    # Selector de sillas, mapa, formularios, navbar...
            ├── layouts/
            ├── lib/           # Cliente API (fetch + JWT)
            └── pages/         # login, registro, home, comprar, historial, perfil, admin
```

## 🚀 Cómo correr el proyecto localmente

### Requisitos previos
- Node.js 18+
- Una base de datos MongoDB (local o [MongoDB Atlas](https://www.mongodb.com/atlas) gratuito)

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/<tu-usuario>/<tu-repo>.git
cd <tu-repo>

# Backend
cd backend
npm install

# Frontend
cd ../frontend/vigorous-visual
npm install
```

### 2. Configurar variables de entorno

**Backend** — copia `backend/.env.example` a `backend/.env` y completa tus valores:

```bash
cd backend
cp .env.example .env
```

```env
MONGODB_URI=mongodb://localhost:27017/estadio-app
JWT_SECRET=una_clave_secreta_larga_y_aleatoria
JWT_EXPIRES_IN=30d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:4321
```

**Frontend** — copia `frontend/vigorous-visual/.env.example` a `.env`:

```bash
cd frontend/vigorous-visual
cp .env.example .env
```

```env
PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Poblar la base de datos (opcional pero recomendado)

```bash
cd backend
npm run seed:estadios   # crea un estadio con sus localidades
npm run seed            # crea un admin, un usuario de prueba y partidos de ejemplo
```

Esto crea las siguientes cuentas de prueba:

| Rol | Email | Contraseña |
|---|---|---|
| ADMIN | admin@estadioapp.com | Admin123! |
| AFICIONADO | demo@estadioapp.com | Demo123! |

### 4. Levantar los servidores

```bash
# Terminal 1 — backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — frontend (http://localhost:4321)
cd frontend/vigorous-visual
npm run dev
```

## 🧪 Tests y calidad de código

```bash
cd backend
npm test              # ejecuta los tests con node:test
npm run test:coverage # con cobertura
npm run lint           # ESLint
npm run lint:fix
```

## 🔌 Principales endpoints de la API

Base URL: `http://localhost:5000/api`

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/register` | Público | Registro de usuario |
| POST | `/auth/login` | Público | Login, devuelve JWT |
| GET | `/auth/me` | Privado | Usuario autenticado actual |
| GET | `/partidos` | Público | Lista de partidos programados |
| GET | `/partidos/:id` | Público | Detalle de un partido |
| GET | `/partidos/:id/disponibilidad?localidad=ID` | Público | Sillas ocupadas por localidad |
| GET | `/localidades?estadio=ID` | Público | Localidades de un estadio |
| POST | `/reservar` | Privado | Reservar silla (15 min) |
| POST | `/comprar` | Privado | Comprar boleta directamente |
| GET | `/historial` | Privado | Historial de boletas del usuario |
| PATCH | `/cancelar/:id` | Privado | Cancelar una boleta propia |
| GET / PATCH | `/usuario/:id` | Privado (dueño o admin) | Ver / editar perfil |
| GET | `/admin/usuarios` `/admin/partidos` `/admin/boletas` | Admin | Listados administrativos |
| GET | `/admin/reportes/ventas` | Admin | Reporte de ingresos |
| POST/PATCH/DELETE | `/admin/partidos...` | Admin | CRUD y simulación de partidos |
| POST | `/admin/estadios`, `/admin/localidades` | Admin | Crear estadios/localidades |
| GET | `/health` | Público | Health check |

## 🔒 Notas de seguridad

- Las contraseñas se almacenan con `bcrypt` y nunca se devuelven en las respuestas (`select: false`).
- Las rutas de admin están protegidas por JWT + verificación de rol.
- El perfil de usuario solo puede ser consultado/editado por su dueño o un admin.
- La reserva/compra de una silla está protegida a nivel de base de datos con índices únicos parciales, para evitar que dos personas compren la misma silla en una condición de carrera.
- `backend/.env` nunca se sube al repositorio (ver `.gitignore`); usa siempre `.env.example` como plantilla.

## 📄 Licencia

Este proyecto está bajo la licencia MIT — ver el archivo [LICENSE](LICENSE).
