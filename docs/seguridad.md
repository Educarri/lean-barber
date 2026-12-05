# Seguridad

## Headers HTTP

Configurados en `next.config.ts` y aplicados a todas las rutas (`/(.*)`).

### Content-Security-Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline';
style-src 'self' 'unsafe-inline';
img-src 'self' data: https://*.googleusercontent.com;
font-src 'self' data:;
connect-src 'self';
frame-ancestors 'none';
frame-src 'none';
form-action 'self';
base-uri 'self'
```

**Notas:**
- `'unsafe-inline'` en `script-src` y `style-src` es necesario porque Next.js App Router inyecta scripts inline de hidratación y el app usa `style` props inline. Para CSP estricta con nonces se requiere un middleware dedicado (ver [guía oficial de Next.js](https://nextjs.org/docs/app/guides/content-security-policy)).
- `next/font/google` descarga la fuente Inter en build time y la sirve desde el dominio propio, por eso `font-src 'self'` es suficiente (no se necesita `fonts.googleapis.com`).
- `https://*.googleusercontent.com` cubre las fotos de perfil de usuarios de Google.

### X-Content-Type-Options

```
X-Content-Type-Options: nosniff
```

Previene que el browser interprete respuestas con un MIME type distinto al declarado (MIME sniffing attacks).

### X-Frame-Options

```
X-Frame-Options: DENY
```

Impide que la aplicación sea embebida en un `<iframe>` de otro origen (clickjacking). La directiva `frame-ancestors 'none'` del CSP cumple la misma función para browsers modernos; `X-Frame-Options` actúa como fallback para browsers más antiguos.

## Autenticación

- Login exclusivamente via Google OAuth (NextAuth v5)
- Las sesiones se almacenan en base de datos via `PrismaAdapter`
- El rol `ADMIN` se asigna directamente en la BD; no se puede obtener vía OAuth

## Autorización

- Todas las rutas `/admin/*` verifican `session.user.role === 'ADMIN'` en el servidor
- Las Server Actions de escritura validan la sesión antes de ejecutar

## Pendientes de producción

- [ ] Rotar `NEXTAUTH_SECRET` si fue expuesto alguna vez (`openssl rand -base64 32` + actualizar en Vercel env vars)
- [ ] Considerar implementar CSP con nonces para eliminar `'unsafe-inline'` de `script-src`
