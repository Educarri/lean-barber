# Lean Barber — Sistema de Reservas

Aplicación web para gestionar turnos de barbería. Los clientes reservan online con su cuenta de Google; el administrador gestiona la agenda desde un panel dedicado.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, CSS puro con variables |
| Lenguaje | TypeScript |
| ORM | Prisma 6 |
| Base de datos | PostgreSQL (Supabase) |
| Autenticación | NextAuth v5 (Google OAuth) |
| Deploy | Vercel |

## Requisitos previos

- Node.js 20+
- Una base de datos PostgreSQL (se recomienda [Supabase](https://supabase.com))
- Credenciales de Google OAuth ([Google Cloud Console](https://console.cloud.google.com))

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto (ver [`docs/variables-de-entorno.md`](docs/variables-de-entorno.md) para detalles):

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

## Instalación y desarrollo

```bash
npm install

# Aplicar migraciones y generar cliente Prisma
npx prisma db push

# Servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Servidor de producción |
| `npm run lint` | Linting con ESLint |
| `npx prisma studio` | UI para explorar la base de datos |

## Estructura del proyecto

```
src/
├── app/
│   ├── actions/          # Server Actions (appointment.ts, service.ts)
│   ├── admin/            # Panel administrador
│   │   ├── page.tsx      # Dashboard con tabla de turnos y métricas
│   │   ├── servicios/    # CRUD de servicios
│   │   ├── horarios/     # Gestión de slots disponibles
│   │   ├── clientes/     # Lista de clientes
│   │   ├── reservas/     # Crear reserva manual
│   │   └── calendario/   # Vista semanal
│   ├── api/auth/         # Handler de NextAuth
│   ├── auth/             # Página de login
│   ├── reserva/          # Flujo de reserva del cliente
│   │   ├── page.tsx      # Selección de servicio
│   │   ├── [serviceId]/  # Selección de fecha y hora
│   │   ├── confirmacion/ # Confirmación post-reserva
│   │   └── mis-turnos/   # Historial del cliente
│   ├── layout.tsx
│   └── page.tsx          # Landing
├── auth.ts               # Configuración NextAuth
└── lib/
    ├── prisma.ts         # Cliente Prisma singleton
    └── utils.ts          # Helpers (formatPrice, etc.)
prisma/
└── schema.prisma         # Modelos de base de datos
```

## Flujos principales

**Cliente:**
Landing → Login con Google → Elegir servicio → Elegir fecha/hora + teléfono → Confirmación → Ver mis turnos

**Administrador:**
Dashboard → Ver/filtrar turnos → Cambiar estado → Crear turno manual → Gestionar servicios/horarios → Ver calendario semanal

## Roles

- **USER** — cliente registrado, puede reservar y cancelar sus propios turnos
- **ADMIN** — acceso completo al panel `/admin`; se asigna directamente en la base de datos (`UPDATE "User" SET role = 'ADMIN' WHERE email = '...'`)

## Seguridad

La aplicación envía los siguientes headers HTTP en todas las respuestas:

- `Content-Security-Policy` — restringe fuentes de scripts, estilos e imágenes
- `X-Content-Type-Options: nosniff` — previene MIME-type sniffing
- `X-Frame-Options: DENY` — bloquea embebido en iframes

Ver [`docs/seguridad.md`](docs/seguridad.md) para más detalles.

## Deploy en Vercel

1. Conectar el repositorio en [vercel.com](https://vercel.com)
2. Agregar las variables de entorno en el panel de Vercel
3. El deploy es automático en cada push a `main`

> `NEXTAUTH_URL` no es necesaria en Vercel (se detecta automáticamente). Sí se necesita `NEXTAUTH_SECRET`.

## Documentación adicional

- [`docs/variables-de-entorno.md`](docs/variables-de-entorno.md) — referencia completa de env vars
- [`docs/seguridad.md`](docs/seguridad.md) — headers HTTP y consideraciones de seguridad
- [`docs/base-de-datos.md`](docs/base-de-datos.md) — modelos, índices y migraciones
