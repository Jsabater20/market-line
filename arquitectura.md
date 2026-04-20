# Market Line — E-Commerce Full Stack

Proyecto de e-commerce completo con soporte para múltiples medios de pago, panel de administración, búsqueda avanzada y notificaciones en tiempo real.

---

## Stack Tecnológico

### Frontend
| Tecnología | Uso |
|---|---|
| **Next.js 14** (App Router) | Framework principal — SSR/SSG para SEO óptimo |
| **Tailwind CSS + shadcn/ui** | Estilos y componentes UI |
| **Zustand** | Estado global (carrito, sesión) |
| **TanStack Query** | Fetching, caché e invalidación |
| **React Hook Form + Zod** | Formularios y validación |
| **Stripe Elements / MercadoPago SDK** | UI de pagos |

### Backend
| Tecnología | Uso |
|---|---|
| **Node.js + Express** | Runtime y servidor HTTP |
| **TypeScript** | Tipado estático en todo el proyecto |
| **Prisma** | ORM para PostgreSQL |
| **JWT** (access + refresh tokens) | Autenticación stateless |
| **OAuth2** (Google, GitHub) | Login social |
| **Zod** | Validación de schemas (compartido con frontend) |
| **BullMQ + Redis** | Colas de jobs (emails, procesamiento de órdenes) |
| **Socket.io** | Notificaciones en tiempo real |

### Base de Datos y Almacenamiento
| Tecnología | Uso |
|---|---|
| **PostgreSQL** | Base de datos principal |
| **Redis** | Caché y sesiones |
| **MeiliSearch** | Búsqueda full-text del catálogo |
| **Cloudinary / AWS S3** | Imágenes y archivos |

### Infraestructura
| Tecnología | Uso |
|---|---|
| **Docker + Docker Compose** | Entorno de desarrollo local |
| **Kubernetes** | Orquestación en producción |
| **GitHub Actions** | CI/CD |
| **Vercel** | Deploy del frontend |
| **Railway / Render / AWS EC2** | Deploy del backend |

---

## Estructura del Proyecto

```
market-line/
├── frontend/                        # Next.js App
│   ├── app/
│   │   ├── (auth)/                  # login, register, reset-password
│   │   ├── (shop)/                  # catálogo, producto, búsqueda
│   │   ├── cart/                    # carrito de compras
│   │   ├── checkout/                # flujo de pago
│   │   ├── account/                 # perfil, órdenes, direcciones
│   │   └── admin/                   # panel de administración
│   ├── components/                  # componentes reutilizables
│   ├── hooks/                       # custom hooks
│   ├── lib/                         # api client, helpers, utils
│   └── store/                       # Zustand stores
│
├── backend/                         # Express API REST
│   └── src/
│       ├── modules/
│       │   ├── auth/                # autenticación y autorización
│       │   ├── users/               # gestión de usuarios
│       │   ├── products/            # catálogo de productos
│       │   ├── categories/          # categorías y subcategorías
│       │   ├── cart/                # carrito persistente
│       │   ├── orders/              # gestión de órdenes
│       │   ├── payments/            # Stripe + MercadoPago + PayPal
│       │   ├── reviews/             # reseñas y ratings
│       │   ├── notifications/       # notificaciones en tiempo real
│       │   ├── coupons/             # cupones y descuentos
│       │   └── admin/               # panel de administración API
│       ├── middleware/              # auth, rate-limit, error handler
│       ├── jobs/                    # BullMQ workers
│       ├── prisma/                  # schema y migraciones
│       └── config/                  # variables de entorno y setup
│
└── shared/                          # Tipos y schemas Zod compartidos
```

---

## Modelo de Datos

```
User          → Profile, Address[], Order[], Review[], Cart
Category      → subcategories (árbol recursivo), Product[]
Product       → ProductImage[], ProductVariant[], Review[], Category
ProductVariant→ SKU, stock, price, attributes (talla, color, etc.)
Cart          → CartItem[] → ProductVariant
Order         → OrderItem[], Payment, Address (snapshot), status
Payment       → provider (stripe/mp/paypal), status, webhookEvents[]
Coupon        → descuento fijo/porcentaje, uso máximo, expiración
Review        → rating, texto, User, Product (solo compradores verificados)
Notification  → User, tipo, leída, payload JSON
```

---

## Flujo de Pago

```
Checkout → crear Order (status: PENDING)
        → llamar POST /payments/create-intent
        → Stripe PaymentIntent o MercadoPago Preference
                ↓
Usuario paga en frontend (Stripe Elements / MP Brick)
                ↓
Webhook llega al backend (verificado con firma secreta)
        → Order status: PAID
        → Descontar stock (transacción atómica Prisma)
        → Emitir job: enviar email de confirmación
        → Notificación en tiempo real (Socket.io)
```

### Proveedores de Pago Soportados

| Proveedor | Métodos |
|---|---|
| **Stripe** | Tarjetas internacionales, Apple Pay, Google Pay |
| **MercadoPago** | LATAM — tarjetas, transferencia bancaria, efectivo |
| **PayPal** | Opción adicional internacional |

---

## Seguridad

- Rate limiting por IP con `express-rate-limit`
- Headers HTTP seguros con `Helmet.js`
- CORS estricto por dominio
- Sanitización y validación de inputs con Zod en todos los endpoints
- Firma y verificación de webhooks de pago (HMAC)
- Refresh token rotation para detección de robo de tokens
- RBAC con roles: `CUSTOMER`, `ADMIN`, `SUPER_ADMIN`
- Logs de auditoría para operaciones sensibles

---

## Panel de Administración

- Dashboard con métricas: ventas, conversión, stock bajo
- CRUD de productos con variantes e imágenes (drag & drop)
- Gestión de órdenes y cambio de estado
- Gestión de usuarios y roles
- Cupones y descuentos
- Configuración de proveedores de pago
- Gestión de reembolsos vía API de Stripe/MercadoPago

---

## Funcionalidades Principales

- **Búsqueda avanzada** con filtros, facetas y autocompletado (MeiliSearch)
- **Wishlist** y compartir productos
- **Reviews y ratings** verificados (solo usuarios con compra confirmada)
- **Carrito persistente** sincronizado con DB para usuarios autenticados
- **Variantes de producto** (talla, color, material, etc.)
- **Stock en tiempo real** con bloqueo optimista durante checkout
- **Emails transaccionales** (confirmación, envío, devolución) via Resend/SendGrid
- **Notificaciones push** en tiempo real con Socket.io
- **Reembolsos** gestionados desde el panel de admin

---

## Variables de Entorno (resumen)

```env
# Base de datos
DATABASE_URL=

# Redis
REDIS_URL=

# Auth
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Pagos
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_WEBHOOK_SECRET=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=

# Almacenamiento
CLOUDINARY_URL=

# Email
RESEND_API_KEY=

# Búsqueda
MEILISEARCH_HOST=
MEILISEARCH_API_KEY=
```

---

## Roles y Permisos

| Acción | CUSTOMER | ADMIN | SUPER_ADMIN |
|---|:---:|:---:|:---:|
| Ver catálogo | ✓ | ✓ | ✓ |
| Comprar / pagar | ✓ | ✓ | ✓ |
| Escribir reseñas | ✓ | ✓ | ✓ |
| Gestionar productos | — | ✓ | ✓ |
| Gestionar órdenes | — | ✓ | ✓ |
| Gestionar usuarios | — | — | ✓ |
| Configurar pagos | — | — | ✓ |
| Acceso completo admin | — | — | ✓ |

---

## Roadmap

- [x] Arquitectura definida
- [ ] Setup inicial: monorepo, Docker, CI/CD
- [ ] Módulo Auth (registro, login, OAuth2, refresh tokens)
- [ ] Módulo Products + Categories + variantes
- [ ] Módulo Cart (persistente)
- [ ] Módulo Orders
- [ ] Módulo Payments (Stripe + MercadoPago)
- [ ] Módulo Reviews
- [ ] Módulo Notifications (Socket.io)
- [ ] Módulo Coupons
- [ ] Panel de Administración
- [ ] Búsqueda con MeiliSearch
- [ ] Emails transaccionales
- [ ] Tests (unit + integration + e2e)
- [ ] Deploy producción
