# Base de datos

PostgreSQL gestionado en [Supabase](https://supabase.com). ORM: Prisma 6.

## Modelos

### User
Usuarios registrados via Google OAuth. El campo `role` determina el nivel de acceso.

| Campo | Tipo | Notas |
|---|---|---|
| id | String (cuid) | PK |
| name | String? | Nombre de Google |
| email | String? unique | Email de Google |
| image | String? | URL foto de perfil |
| role | String | `"USER"` o `"ADMIN"` (default: USER) |
| phone | String? | Teléfono, se solicita al reservar |

### Service
Servicios ofrecidos por el estudio (ej: Manicuría, Esmaltado, Spa).

| Campo | Tipo | Notas |
|---|---|---|
| id | String (cuid) | PK |
| name | String | Nombre del servicio |
| description | String? | |
| price | Decimal(10,2) | Precio en ARS |
| duration | Int | Duración en minutos |
| imageUrl | String? | Imagen representativa |
| isActive | Boolean | Si aparece en el flujo de reserva |

### Appointment
Turnos reservados.

| Campo | Tipo | Notas |
|---|---|---|
| id | String (cuid) | PK |
| date | String | Formato `YYYY-MM-DD` |
| time | String | Formato `HH:MM` |
| userId | String | FK → User |
| serviceId | String | FK → Service |
| status | String | `"CONFIRMED"` o `"CANCELLED"` |

**Índices:** `[date]`, `[status]`, `[userId]`, `[date, status]`

### AvailableSlot
Horarios habilitados por la administradora. Un slot debe existir para que un cliente pueda reservar esa fecha/hora.

| Campo | Tipo | Notas |
|---|---|---|
| id | String (cuid) | PK |
| date | String | Formato `YYYY-MM-DD` |
| time | String | Formato `HH:MM` |
| — | — | `@@unique([date, time])` |

### Modelos de NextAuth
`Account`, `Session`, `VerificationToken` — gestionados automáticamente por NextAuth + PrismaAdapter.

## Comandos útiles

```bash
# Aplicar cambios del schema a la BD (desarrollo y producción)
npx prisma db push

# Abrir Prisma Studio (explorador visual)
npx prisma studio

# Regenerar el cliente Prisma después de cambiar el schema
npx prisma generate

# Promover un usuario a ADMIN (ejecutar en Supabase SQL editor o psql)
UPDATE "User" SET role = 'ADMIN' WHERE email = 'tu@email.com';
```

## Conexión

Prisma usa dos URLs (ver `docs/variables-de-entorno.md`):
- `DATABASE_URL` con PgBouncer para el runtime de la app (pooling de conexiones)
- `DIRECT_URL` con conexión directa para las migraciones (`prisma db push`)

Esta configuración es requerida por Supabase para funcionar con Prisma correctamente.
