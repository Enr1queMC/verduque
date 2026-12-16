# Guía de Verduque (App Android + Web Pública)

## 1. Conectar Firebase (si aún no creaste `.env`)
1. Copia `.env.example` y renómbralo a `.env`.
2. Pega tus claves reales de Firebase (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, etc.) y tu URL de Hosting en `VITE_HOSTING_URL` (por ejemplo `https://tu-proyecto.web.app`).
3. Inicia sesión en Firebase CLI desde la terminal:
   ```powershell
   firebase login
   firebase use --add
   ```
4. Sube las reglas de seguridad de Firestore:
   ```powershell
   firebase deploy --only firestore:rules
   ```

## 2. Comprobar la seguridad de Firestore
Las reglas en `firestore.rules` permiten:
- **Lectura pública** (`allow read: if true`) para que la página web de clientes funcione sin registro.
- **Escritura solo para el dueño autenticado** (`allow create, update, delete: if request.auth != null`).

**Cómo comprobarlo:**
1. En Firebase Console → **Firestore Database** → pestaña **Reglas (Rules)** → haz clic en **Playground de reglas (Rules Playground)**.
2. Prueba una operación **`get`** o **`list`** en `/products/prueba` con **Autenticado = desactivado**: debe decir **Simulación permitida (verde)**.
3. Prueba una operación **`create`** o **`update`** en `/products/prueba` con **Autenticado = desactivado**: debe decir **Simulación denegada (rojo)**.
4. Cambia **Autenticado = activado** (con cualquier UID) y vuelve a probar **`create`**: debe decir **Simulación permitida (verde)**.

## 3. ¡MUY IMPORTANTE! Tu clave de firma (`keystore`)
El archivo de firma está en:
`keystore\verduque-release.jks`
- **NUNCA pierdas este archivo ni su contraseña (`Verduque2026!`, alias `verduque`).**
- Si lo pierdes, Android **NO dejará actualizar** la app instalada encima de la anterior y tu tío tendría que desinstalarla (perdiendo sus datos locales).
- **Guarda una copia** en Google Drive, correo o una memoria USB segura.

## 4. Cómo publicar una versión nueva en 1 solo paso
Cuando quieras sacar una nueva versión (por ejemplo `1.1`):
```powershell
.\release.ps1 -VersionName "1.1" -Notas "Mejoramos la calculadora y agregamos más emojis"
```
Si la actualización es obligatoria (no se puede posponer):
```powershell
.\release.ps1 -VersionName "1.2" -Notas "Actualización importante de seguridad" -Obligatoria $true
```
Este script automáticamente:
1. Sube el `versionCode` y `versionName`.
2. Compila la App del Dueño y genera el APK firmado.
3. Copia el APK a `hosting-public\downloads\`.
4. Actualiza `hosting-public\version.json`.
5. Compila la Web Pública y publica todo en Firebase Hosting.
