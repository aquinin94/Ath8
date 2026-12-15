# Producción — athl8nutrition.com

Guía de cómo está publicado el sitio y cómo mantenerlo.

## Resumen

| Qué | Dónde |
|---|---|
| Código | GitHub `aquinin94/Ath8`, rama única **`master`** |
| Hosting | **Vercel** (proyecto Ath8, plan Hobby) |
| Dominio y DNS | **Hostinger** (hPanel → Dominios → athl8nutrition.com) |
| Correo | **Hostinger Email**: `notify@` envía, `hello@` y `notify@` reciben |
| URL pública | https://www.athl8nutrition.com (`athl8nutrition.com` redirige con 308 a `www`) |

## Publicar cambios

Cada `git push` a **`master`** despliega solo a producción en Vercel.
No hay más ramas: se trabaja directo sobre `master`.

Si cambias una variable de entorno en Vercel, hay que **redesplegar**
(Deployments → último → ⋯ → Redeploy) para que la tome.

## Formulario de contacto ("Send us a message")

- La página llama a `POST /api/contact` (`src/app/api/contact/route.ts`), que envía
  el mensaje por SMTP de Hostinger con `nodemailer`.
- Remitente: `notify@athl8nutrition.com`. Destinatarios: `hello@athl8nutrition.com`
  y `notify@athl8nutrition.com`.
- El campo `Reply-To` es el correo de quien llenó el formulario: al responder
  desde hello@ le contestas directo al cliente.
- Anti-spam: campo oculto `hp_check` (honeypot). Si llega con contenido, la API
  responde 400 y no envía. Se llama así (y no `website`) para que el
  autocompletar de los celulares no lo rellene.

### Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `notify@athl8nutrition.com` |
| `SMTP_PASS` | contraseña del buzón notify@ (**solo en Vercel / `.env.local`, nunca en el repo**) |
| `SMTP_FROM` | `notify@athl8nutrition.com` |
| `CONTACT_TO` | `hello@athl8nutrition.com,notify@athl8nutrition.com` (varios correos separados por coma, sin espacios) |

La contraseña de notify@ se cambia en **hPanel → Emails → Email Accounts →
notify@athl8nutrition.com → Change password**. Si se cambia ahí, hay que
actualizar `SMTP_PASS` en Vercel y redesplegar.

### Si el formulario falla

Vercel → proyecto → **Logs**, buscar `Contact form`:

- `SMTP is not configured` → falta `SMTP_HOST`, `SMTP_USER` o `SMTP_PASS`.
- `535` / `Invalid login` → usuario o contraseña de notify@ incorrectos.
- `ETIMEDOUT` → problema de red/puerto con `smtp.hostinger.com`.

Nota: Railway (plan Hobby) bloquea SMTP saliente; por eso el sitio está en Vercel.

## DNS en Hostinger

Registros que apuntan el sitio a Vercel (no cambiar):

| Tipo | Nombre | Valor |
|---|---|---|
| A | `@` | `216.198.79.1` |
| CNAME | `www` | `6568547018e46abd.vercel-dns-017.com` |

**No debe existir** ningún registro `AAAA` ni `ALIAS` en `@` (los crea Hostinger
si se activa su CDN o un sitio web en ese dominio, y rompen la conexión con Vercel).

Registros de correo (**no tocar**): `MX` mx1/mx2.hostinger.com, `TXT @` SPF,
`TXT _dmarc`, `CNAME hostingermail-a/b/c._domainkey` (DKIM), `autoconfig`,
`autodiscover`.

Otros subdominios existentes (`dev`, `devpos` → Railway; `demo`, `dev1`,
`devpos1` → CDN Hostinger) son independientes de este sitio.

## Páginas ocultas

`/shop`, `/pos`, `/admin`, `/plans` y `/account` redirigen a la home
(`HIDDEN_ROUTES` en `next.config.ts`). Para reactivar una, quítala de esa lista.

## Correr en local

Requiere **Node.js 20.9 o superior**.

```bash
cp .env.example .env.local   # y rellena SMTP_PASS
npm install
npm run dev
```
