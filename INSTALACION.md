# 🚀 EM Social Club — Guía de Instalación Completa
## Electromovil Salamanca C.B.

---

## 📋 Resumen del proyecto

| Elemento | Tecnología |
|----------|-----------|
| Frontend | React 18 |
| Backend/BD | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Hosting recomendado | Vercel (gratis) |
| Dominio | Tu dominio propio (opcional) |

---

## 🔧 PASO 1 — Crear proyecto en Supabase

1. Ve a **https://supabase.com** → "Start your project" → Regístrate gratis
2. Haz clic en **"New Project"**
3. Configura:
   - **Name:** em-social-club
   - **Database Password:** Pon una contraseña fuerte (guárdala)
   - **Region:** West EU (Ireland) — el más cercano a España
4. Espera ~2 minutos mientras se crea

---

## 🗄️ PASO 2 — Configurar la base de datos

1. En tu proyecto Supabase, ve al menú lateral → **SQL Editor**
2. Haz clic en **"New query"**
3. Copia el contenido completo de `supabase_schema.sql` de este proyecto
4. Pega el SQL y haz clic en **"Run"** (▶️)
5. Verifica que no hay errores en la consola inferior

---

## 🔑 PASO 3 — Crear el usuario administrador

### 3a. Registrar el email del admin en Supabase Auth:
1. En Supabase: **Authentication** → **Users** → **Invite user**
2. Pon el email del administrador (ej: `admin@electromovil.com`)
3. El admin recibirá un email para establecer su contraseña

### 3b. Dar rol de administrador:
1. En Supabase: **SQL Editor** → Nueva query
2. Ejecuta esto (cambia el email por el del admin):

```sql
UPDATE auth.users 
SET raw_user_meta_data = jsonb_set(
  COALESCE(raw_user_meta_data, '{}'::jsonb),
  '{rol}', '"admin"'
)
WHERE email = 'admin@electromovil.com';
```

3. Haz clic en **Run**

---

## ⚙️ PASO 4 — Configurar el proyecto local

### Requisitos previos:
- Node.js 18+ instalado (descargar en https://nodejs.org)
- Git instalado (opcional pero recomendado)

### Instalación:

```bash
# 1. Descomprime el proyecto o clona desde Git
cd em-social-club

# 2. Instala dependencias
npm install

# 3. Configura variables de entorno
cp .env.local.example .env.local
```

### Rellenar .env.local:
Abre el archivo `.env.local` y completa con tus datos de Supabase:

```
REACT_APP_SUPABASE_URL=https://XXXXXXXXXXXX.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **¿Dónde encuentro estos datos?**
> Supabase → Settings (⚙️) → API → Project URL y anon public key

### Ejecutar en local:
```bash
npm start
# Abre: http://localhost:3000
```

---

## 🌐 PASO 5 — Desplegar en Vercel (gratis)

### 5a. Subir el código a GitHub:
1. Ve a https://github.com → "New repository"
2. Nombre: `em-social-club`
3. Sigue las instrucciones para subir el código:
```bash
git init
git add .
git commit -m "EM Social Club inicial"
git remote add origin https://github.com/TU_USUARIO/em-social-club.git
git push -u origin main
```

### 5b. Conectar con Vercel:
1. Ve a https://vercel.com → "Sign Up" con tu cuenta GitHub
2. Haz clic en **"Add New Project"**
3. Importa tu repositorio `em-social-club`
4. En **"Environment Variables"** añade:
   - `REACT_APP_SUPABASE_URL` → tu URL de Supabase
   - `REACT_APP_SUPABASE_ANON_KEY` → tu clave anon

5. Haz clic en **"Deploy"**
6. En ~2 minutos tendrás tu app en: `em-social-club.vercel.app`

---

## 🔒 PASO 6 — Configurar autenticación en Supabase

### Configurar la URL de redirección:
1. Supabase → **Authentication** → **URL Configuration**
2. **Site URL:** `https://em-social-club.vercel.app` (o tu dominio)
3. **Redirect URLs:** añade `https://em-social-club.vercel.app/**`

### Personalizar email de recuperación (recomendado):
1. Supabase → **Authentication** → **Email Templates**
2. Edita el template "Reset Password" con el nombre "Electromovil Salamanca"

---

## 📱 PASO 7 — Crear socios desde el panel admin

1. Entra en la app con el email/contraseña del admin
2. Verás el **Panel de Administrador**
3. Ve a **"Nuevo socio"**
4. Rellena los datos del socio (nombre, teléfono, email, contraseña inicial)
5. El socio recibirá sus credenciales y podrá acceder con su email/contraseña

---

## 🏠 Opción de dominio propio (opcional, ~10€/año)

1. Compra un dominio en Namecheap o Cloudflare: ej. `emsocialclub.es`
2. En Vercel → tu proyecto → **Settings** → **Domains**
3. Añade tu dominio y sigue las instrucciones DNS

---

## 💰 Costes estimados

| Servicio | Plan gratuito | Límites gratuitos |
|----------|--------------|-------------------|
| Supabase | ✅ Gratis | 500MB BD, 2GB transfers, 50.000 usuarios |
| Vercel | ✅ Gratis | Despliegues ilimitados, 100GB bandwidth |
| Dominio | ❌ ~10€/año | (opcional) |

**Coste total: 0€/mes** para un volumen normal de una tienda

---

## 🔄 Actualizar la app

Para actualizar cuando hay cambios:
```bash
git add .
git commit -m "Actualización: descripción"
git push
```
Vercel se actualiza automáticamente.

---

## 📞 Flujo de trabajo diario

### Cuando llega un socio:
1. Admin entra en el panel
2. Busca al socio por nombre, teléfono o escaneando el QR
3. Añade la reparación o el protector
4. El sistema avisa automáticamente si tiene protector gratis

### Cuando viene un cliente nuevo:
1. Admin → "Nuevo socio"
2. Rellena sus datos
3. Le da las credenciales para que acceda desde su móvil
4. El cliente ya puede ver su ficha, QR y estado de protectores

---

## ❓ Preguntas frecuentes

**¿El socio puede cambiar su contraseña?**
Sí, desde la app puede usar "Recuperar contraseña" con su email.

**¿Puedo añadir más admins?**
Sí, repite el paso 3 con otro email.

**¿Los datos están seguros?**
Sí. Cada socio solo ve sus propios datos. La base de datos tiene Row Level Security activado.

**¿Funciona sin internet?**
No, necesita conexión. Funciona bien con datos móviles.

**¿Puedo usar una pistola lectora de códigos de barras USB?**
Sí, en el buscador del panel admin, haz clic en el campo de búsqueda y escanea con la pistola. Funciona como teclado USB.
