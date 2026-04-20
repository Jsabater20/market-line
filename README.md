# Market Line — E-commerce Full Stack

Plataforma de e-commerce completa con panel de administración, integración de pagos con MercadoPago, chat con IA y más. Construida con Next.js 14 (App Router) en el frontend y Node.js + Express + PostgreSQL en el backend.

> **Demo en vivo:** _próximamente_  
> **Admin de prueba:** `admin@marketline.com` / `Admin123!`

---
## Características principales

**Tienda pública**
- Catálogo con filtros por categoría, talla, color y precio
- Página de producto con galería, selector de variantes y reseñas
- Carrito persistente con gestión de cantidades
- Checkout con **MercadoPago** (tarjeta, Modo, transferencia, efectivo, cuotas)
- Historial de órdenes y seguimiento de estado
- Lista de deseos (wishlist) persistente
- Productos relacionados

**Cuenta de usuario**
- Registro, login y recuperación de contraseña por email
- Autenticación con **Google OAuth 2.0**
- Gestión de perfil y múltiples direcciones de envío (con selector de provincia/ciudad)
- Centro de notificaciones

**Panel de administración**
- Dashboard con gráficos de ventas (últimos 30 días) y top productos
- CRUD completo de productos con variantes, imágenes (Cloudinary) y stock
- Gestión de categorías, órdenes, usuarios y cupones de descuento
- Reabastecimiento de stock desde modal

**Extras**
- Chat con IA impulsado por **Gemini 1.5 Flash** con contexto del catálogo
- SEO con `generateMetadata`, Open Graph y Twitter Cards
- Diseño responsivo con modo claro/oscuro
- Páginas de soporte: Contacto, FAQ, Devoluciones

---

## Tech Stack

### Frontend
| Tecnología | Uso |
|-----------|-----|
| **Next.js 14** (App Router) | Framework con SSR, SSG y Server Components |
| **TypeScript** | Tipado estático |
| **Tailwind CSS** | Estilos utilitarios |
| **TanStack Query v5** | Data fetching, cache y sincronización |
| **Zustand** | Estado global (auth, carrito, wishlist) |
| **React Hook Form + Zod** | Formularios y validación |
| **Recharts** | Gráficos del dashboard |
| **Sonner** | Notificaciones toast |

### Backend
| Tecnología | Uso |
|-----------|-----|
| **Node.js + Express 4** | API REST |
| **TypeScript** | Tipado estático |
| **PostgreSQL + Prisma ORM** | Base de datos relacional |
| **Redis + BullMQ** | Caché y cola de tareas |
| **Socket.io** | Comunicación en tiempo real |
| **JWT + Passport.js** | Autenticación y autorización |
| **Cloudinary** | Almacenamiento de imágenes |
| **MercadoPago** | Procesamiento de pagos |
| **Resend** | Envío de emails transaccionales |
| **Google Gemini API** | Chat con IA |
| **Helmet + Rate Limit** | Seguridad |
| **Zod** | Validación de requests |

---

## Estructura del proyecto

```
market-line/
├── backend/               # API REST (Node.js + Express)
│   ├── prisma/
│   │   └── schema.prisma  # Modelos de la DB
│   └── src/
│       ├── config/        # DB, Redis, Cloudinary, etc.
│       ├── middleware/     # Auth, validación, errores
│       ├── modules/       # auth, products, orders, payments...
│       └── routes/        # Router principal
│
└── frontend/              # App web (Next.js 14)
    └── src/
        ├── app/
        │   ├── (shop)/    # Tienda pública
        │   ├── (auth)/    # Login, registro
        │   ├── (account)/ # Perfil, órdenes, direcciones
        │   └── (admin)/   # Panel de administración
        ├── components/    # UI reutilizable
        ├── lib/api/       # Clientes HTTP por módulo
        └── store/         # Zustand stores
```

---

## Primeros pasos

### Requisitos previos

- Node.js 20+
- PostgreSQL 15+
- Redis
- Cuentas en: Cloudinary, MercadoPago, Resend, Google Cloud (OAuth), Google AI Studio (Gemini)

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/market-line.git
cd market-line
```

### 2. Configurar el Backend

```bash
cd backend
npm install
cp .env.example .env
```

Completá el `.env` con tus credenciales (ver sección [Variables de entorno](#variables-de-entorno)).

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev     # Puerto 4000
```

### 3. Configurar el Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

Completá el `.env.local` y luego:

```bash
npm run dev     # Puerto 3000
```

---

## Variables de entorno

### Backend (`backend/.env`)

```env
# General
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000

# Base de datos
DATABASE_URL=postgresql://user:password@localhost:5432/marketline

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_ACCESS_SECRET=secreto_de_al_menos_32_caracteres
JWT_REFRESH_SECRET=otro_secreto_de_al_menos_32_caracteres
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/api/auth/google/callback

# MercadoPago
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
MERCADOPAGO_WEBHOOK_SECRET=

# Cloudinary
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=no-reply@marketline.com

# MeiliSearch
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=

# Google Gemini (Chat IA)
GEMINI_API_KEY=
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_MP_PUBLIC_KEY=APP_USR-...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=tu_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=market-line-products
```

---

## API — Endpoints principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Registro de usuario |
| `POST` | `/api/auth/login` | Login con email/contraseña |
| `GET` | `/api/auth/google` | Login con Google OAuth |
| `GET` | `/api/products` | Listar productos (con filtros y paginación) |
| `GET` | `/api/products/:slug` | Detalle de producto |
| `GET` | `/api/categories` | Listar categorías |
| `POST` | `/api/cart/items` | Agregar al carrito |
| `POST` | `/api/orders` | Crear orden |
| `POST` | `/api/payments/intent` | Crear preferencia de MercadoPago |
| `POST` | `/api/chat/message` | Enviar mensaje al chat IA |
| `GET` | `/api/admin/dashboard` | Estadísticas del dashboard |

---

## Deploy

El proyecto está configurado para desplegarse en:

- **Backend** → [Railway](https://railway.app) (ver `backend/railway.json`)
- **Frontend** → [Vercel](https://vercel.com) (ver `frontend/vercel.json`)

---

## Licencia

MIT — Proyecto de portfolio. Libre de usar como referencia o base.


---

## Capturas de pantalla

<!-- Reemplazá estas líneas con tus screenshots reales -->
| Tienda | Producto | Panel admin |
|--------|----------|-------------|
| ![home](docs/home.png) | ![product](docs/product.png) | ![admin](docs/admin.png) |

---

## Características principales

**Tienda pública**
- Catálogo con filtros por categoría, talla, color y precio
- Página de producto con galería, selector de variantes y reseñas
- Carrito persistente con gestión de cantidades
- Checkout con **Stripe** y **MercadoPago**
- Historial de órdenes y seguimiento de estado
- Lista de deseos (wishlist) persistente
- Productos relacionados

**Cuenta de usuario**
- Registro, login y recuperación de contraseña por email
- Autenticación con **Google OAuth 2.0**
- Gestión de perfil y múltiples direcciones de envío
- Centro de notificaciones

**Panel de administración**
- Dashboard con gráficos de ventas (últimos 30 días) y top productos
- CRUD completo de productos con variantes, imágenes (Cloudinary) y stock
- Gestión de categorías, órdenes, usuarios y cupones de descuento
- Reabastecimiento de stock desde modal

**Extras**
- Chat con IA impulsado por **Gemini 1.5 Flash** con contexto del catálogo
- SEO con `generateMetadata`, Open Graph y Twitter Cards
- Diseño responsivo con modo claro/oscuro
- Páginas de soporte: Contacto, FAQ, Devoluciones

---

## Tech Stack

### Frontend
| Tecnología | Uso |
|-----------|-----|
| **Next.js 14** (App Router) | Framework con SSR, SSG y Server Components |
| **TypeScript** | Tipado estático |
| **Tailwind CSS** | Estilos utilitarios |
| **TanStack Query v5** | Data fetching, cache y sincronización |
| **Zustand** | Estado global (auth, carrito, wishlist) |
| **React Hook Form + Zod** | Formularios y validación |
| **Recharts** | Gráficos del dashboard |
| **Stripe / MercadoPago** | Integración de pagos |
| **Sonner** | Notificaciones toast |

### Backend
| Tecnología | Uso |
|-----------|-----|
| **Node.js + Express 4** | API REST |
| **TypeScript** | Tipado estático |
| **PostgreSQL + Prisma ORM** | Base de datos relacional |
| **Redis + BullMQ** | Caché y cola de tareas |
| **Socket.io** | Comunicación en tiempo real |
| **JWT + Passport.js** | Autenticación y autorización |
| **Cloudinary** | Almacenamiento de imágenes |
| **Stripe + MercadoPago** | Procesamiento de pagos |
| **Resend** | Envío de emails transaccionales |
| **Google Gemini API** | Chat con IA |
| **Helmet + Rate Limit** | Seguridad |
| **Zod** | Validación de requests |

---

## Estructura del proyecto

```
market-line/
├── backend/               # API REST (Node.js + Express)
│   ├── prisma/
│   │   └── schema.prisma  # Modelos de la DB
│   └── src/
│       ├── config/        # DB, Redis, Cloudinary, etc.
│       ├── middleware/     # Auth, validación, errores
│       ├── modules/        # auth, products, orders, payments...
│       └── routes/         # Router principal
│
└── frontend/              # App web (Next.js 14)
    └── src/
        ├── app/
        │   ├── (shop)/    # Tienda pública
        │   ├── (auth)/    # Login, registro
        │   ├── (account)/ # Perfil, órdenes
        │   └── (admin)/   # Panel de administración
        ├── components/     # UI reutilizable
        ├── lib/api/        # Clientes HTTP por módulo
        └── store/          # Zustand stores
```

---

## Primeros pasos

### Requisitos previos

- Node.js 20+
- PostgreSQL 15+
- Redis
- Cuentas en: Cloudinary, Stripe, Resend, Google Cloud (OAuth), Google AI Studio (Gemini)

---

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/market-line.git
cd market-line
```

---

### 2. Configurar el Backend

```bash
cd backend
npm install
```

Creá el archivo de variables de entorno:

```bash
cp .env.example .env
```

Completá el `.env` con tus credenciales (ver sección [Variables de entorno](#variables-de-entorno)).

Ejecutá las migraciones y el seed inicial:

```bash
npx prisma migrate dev
npx prisma db seed
```

Iniciá el servidor:

```bash
npm run dev     # Desarrollo (puerto 4000)
```

---

### 3. Configurar el Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

Completá el `.env.local` y luego:

```bash
npm run dev     # Desarrollo (puerto 3000)
```

---

## Variables de entorno

### Backend (`backend/.env`)

```env
# General
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000

# Base de datos
DATABASE_URL=postgresql://user:password@localhost:5432/marketline

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_ACCESS_SECRET=tu_secreto_acceso
JWT_REFRESH_SECRET=tu_secreto_refresh
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/api/auth/google/callback

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# MercadoPago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_WEBHOOK_SECRET=

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=noreply@marketline.com

# Google Gemini (Chat IA)
GEMINI_API_KEY=
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_MP_PUBLIC_KEY=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=market-line-products
```

---

## API — Endpoints principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Registro de usuario |
| `POST` | `/api/auth/login` | Login con email/contraseña |
| `GET` | `/api/auth/google` | Login con Google OAuth |
| `GET` | `/api/products` | Listar productos (con filtros y paginación) |
| `GET` | `/api/products/:slug` | Detalle de producto |
| `GET` | `/api/categories` | Listar categorías |
| `POST` | `/api/cart/items` | Agregar al carrito |
| `POST` | `/api/orders` | Crear orden |
| `POST` | `/api/payments/stripe/intent` | Crear intento de pago |
| `POST` | `/api/chat/message` | Enviar mensaje al chat IA |
| `GET` | `/api/admin/dashboard` | Estadísticas del dashboard |

---

## Licencia

MIT — Proyecto de portfolio. Libre de usar como referencia o base.
