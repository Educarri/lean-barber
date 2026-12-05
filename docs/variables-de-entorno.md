# Variables de entorno

Crear `.env` en la raíz. Nunca commitear este archivo.

## Base de datos (Supabase / PostgreSQL)

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
```

- `DATABASE_URL` — conexión con PgBouncer (pooling), usada por Prisma en runtime
- `DIRECT_URL` — conexión directa, usada por Prisma para migraciones (`prisma db push`)

Ambas URLs se obtienen en el panel de Supabase → Project Settings → Database → Connection string.

## NextAuth

```env
NEXTAUTH_URL="https://tu-dominio.vercel.app"
NEXTAUTH_SECRET="..."
```

- `NEXTAUTH_URL` — URL pública de la app. En Vercel no es necesaria (se detecta sola); sí es necesaria en desarrollo local.
- `NEXTAUTH_SECRET` — clave secreta para firmar cookies y tokens. Generar con:
  ```bash
  openssl rand -base64 32
  ```
  **Rotar esta clave en producción si alguna vez fue expuesta.**

## Google OAuth

```env
GOOGLE_CLIENT_ID="....apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-..."
```

Obtener en [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client IDs.

En la configuración del OAuth client, agregar como URI de redirección autorizada:
- Desarrollo: `http://localhost:3000/api/auth/callback/google`
- Producción: `https://tu-dominio.vercel.app/api/auth/callback/google`

## Resumen

| Variable | Requerida | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | PostgreSQL con pooling |
| `DIRECT_URL` | Sí | PostgreSQL directo (migraciones) |
| `NEXTAUTH_URL` | Solo en local | URL pública de la app |
| `NEXTAUTH_SECRET` | Sí | Secret para sesiones |
| `GOOGLE_CLIENT_ID` | Sí | OAuth Google |
| `GOOGLE_CLIENT_SECRET` | Sí | OAuth Google |
