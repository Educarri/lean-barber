# 💈 Lean Barber — Sistema de Reservas Online

Aplicación web mobile-first para gestionar turnos de barbería. Los clientes pueden explorar servicios y reservar turno en pocos pasos con su cuenta de Google; el administrador gestiona la agenda, horarios, servicios y clientes desde un panel dedicado.

---

## Funcionalidades principales

### Para clientes
- **Landing con carrusel** e información de horarios, ubicación y redes sociales.
- **Inicio de sesión con Google** (NextAuth v5).
- **Catálogo de servicios** con duración, precio e imagen.
- **Reserva de turno paso a paso:** selección de fecha y horario disponible en tiempo real + teléfono de contacto.
- **Mis turnos:** consulta de próximos turnos, historial y cancelación propia (liberando automáticamente el horario).

### Para el administrador (`/admin`)
- **Dashboard:** vista general de turnos con filtros por estado/fecha y métricas rápidas.
- **Gestión de estados:** confirmar, marcar como realizado, no asistió, reprogramar o cancelar turnos.
- **Recordatorios por WhatsApp:** accesos directos con mensajes prearmados (recordatorio, modificación, agradecimiento y aviso de agenda abierta).
- **Calendario semanal:** visualización organizada de lunes a domingo.
- **Gestión de horarios:** carga individual o masiva de turnos disponibles y limpieza de horarios vencidos.
- **Gestión de servicios:** crear, editar, ocultar/mostrar o eliminar servicios.
- **Reserva manual:** carga de turnos directamente desde el panel para clientes presenciales o por WhatsApp.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) |
| Interfaz | React 19, CSS puro con variables (tema oscuro premium) |
| Lenguaje | TypeScript |
| ORM | Prisma 6 |
| Base de datos | PostgreSQL (compatible con Supabase, Neon, Railway o local) |
| Autenticación | NextAuth v5 (Google OAuth) |
| Deploy recomendado | Vercel |

---

## Requisitos previos

- **Node.js 20+** y `npm`
- Una base de datos **PostgreSQL** (por ejemplo, [Supabase](https://supabase.com) o una instancia local)
- Credenciales de **Google OAuth** creadas en [Google Cloud Console](https://console.cloud.google.com) con la URL de callback autorizada:
  - Desarrollo: `http://localhost:3000/api/auth/callback/google`
  - Producción: `https://TU_DOMINIO/api/auth/callback/google`

---

## Instalación local paso a paso

### 1. Clonar el repositorio

```bash
git clone https://github.com/educarri/lean-barber.git
cd lean-barber
```

### 2. Instalar dependencias

```bash
npm install
```

> El script `postinstall` ejecuta automáticamente `prisma generate`.

### 3. Configurar variables de entorno

Copiá el archivo de ejemplo `.env.example` a `.env` en la raíz del proyecto y completalo con tus propios valores:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
NEXTAUTH_SECRET="genera-un-secreto-aleatorio-seguro"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="tu-google-client-id"
GOOGLE_CLIENT_SECRET="tu-google-client-secret"
```

> **Importante:** Nunca subas el archivo `.env` al repositorio (está incluido en `.gitignore`). Para generar `NEXTAUTH_SECRET` podés ejecutar `openssl rand -base64 32`.

### 4. Inicializar la base de datos

Aplicá el esquema de Prisma a tu base de datos PostgreSQL:

```bash
npx prisma db push
```

*(Opcional)* Cargá los servicios iniciales de ejemplo definidos en `prisma/seed.ts`:

```bash
npx tsx prisma/seed.ts
```

### 5. Levantar el servidor de desarrollo

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

### 6. Asignar rol de administrador

1. Iniciá sesión al menos una vez en la aplicación con la cuenta de Google que va a administrar la barbería.
2. Actualizá el rol de ese usuario directamente en tu base de datos PostgreSQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'tu-correo@ejemplo.com';
```

3. Cerrá sesión y volvé a ingresar para acceder a `/admin`.

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Compila la aplicación para producción |
| `npm start` | Inicia el servidor de producción |
| `npm run lint` | Ejecuta el análisis de ESLint |
| `npx prisma studio` | Abre la interfaz visual de Prisma para explorar la base de datos |

---

## Estructura del proyecto

```text
prisma/
├── migrations/           # Historial de migraciones SQL
├── schema.prisma         # Modelos: User, Service, Appointment, AvailableSlot, NextAuth
└── seed.ts               # Servicios de ejemplo para barbería
public/
└── images/               # Carrusel principal e imágenes de servicios
src/
├── app/
│   ├── actions/          # Server Actions (turnos y servicios)
│   ├── admin/            # Panel de administración (dashboard, calendario, servicios, horarios, clientes, reservas)
│   ├── api/auth/         # Handler de NextAuth
│   ├── auth/             # Pantalla de inicio de sesión
│   ├── reserva/          # Flujo de reserva del cliente y "Mis turnos"
│   ├── globals.css       # Variables de diseño y estilos globales
│   ├── layout.tsx        # Layout principal y metadatos
│   └── page.tsx          # Landing principal
├── auth.ts               # Configuración de NextAuth v5
└── lib/
    ├── availableSlots.ts # Lógica de disponibilidad y limpieza de horarios vencidos
    ├── prisma.ts         # Cliente Prisma singleton
    └── utils.ts          # Utilidades (precios, normalización de teléfonos)
```

---

## Deploy en Vercel

1. Importá el repositorio en [vercel.com](https://vercel.com).
2. Cargá las variables de entorno (`DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) en **Settings → Environment Variables**.
3. Agregá la URL de producción en los orígenes y callbacks autorizados de Google Cloud Console.
4. Cada push a `main` despliega automáticamente.

> En Vercel no es obligatorio definir `NEXTAUTH_URL` (se detecta automáticamente).

---

## Documentación adicional

- [`Manual_Admin.md`](Manual_Admin.md) — guía de uso del panel de administración y carga de fotos.
- [`docs/variables-de-entorno.md`](docs/variables-de-entorno.md) — detalle de variables de entorno.
- [`docs/base-de-datos.md`](docs/base-de-datos.md) — modelos, índices y migraciones.
- [`docs/seguridad.md`](docs/seguridad.md) — headers HTTP y buenas prácticas de seguridad.
