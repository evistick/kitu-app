# Cómo generar el IPA de Kitu

Notas para reconstruir el `.ipa` del iPhone cada vez que se pida. La app es una web
(`www/`, generada por `npm run build`) envuelta en **Capacitor** (`ios/`). El IPA se
genera **sin firma** (unsigned) y se instala por **sideload** en el iPhone.

---

## Camino A — GitHub Actions (recomendado, sin necesidad de Mac)

El workflow `.github/workflows/build-ios.yml` compila en un runner **macOS Intel** y publica
el IPA automáticamente en cada push a `main`. Repo: `https://github.com/evistick/kitu-app`.

1. Editar la app web en la raíz (`app.js`, `styles.css`, `store.js`, `index.html`, etc.).
2. Si se quiere probar el build en local: `npm run build` (copia todo a `www/` y regenera
   `standalone-app.js`). El workflow ya lo hace por ti.
3. `git add . && git commit -m "..." && git push origin main`.
   - También se puede lanzar a mano: Actions → **Build iOS IPA (Kitu)** → *Run workflow*.
4. Esperar la build (≈4-6 min) y verificar su resultado:
   - Estado: https://github.com/evistick/kitu-app/actions
   - API: `GET https://api.github.com/repos/evistick/kitu-app/actions/runs`
5. Resultados de la build:
   - **Release estable (sin login, link fijo):**
     `https://github.com/evistick/kitu-app/releases/download/test-build/Kitu-unsigned.ipa`
   - **Artefacto** `Kitu-ipa` en la página de Actions (requiere login, expira a los 30 días).

> El tag/release `test-build` se borra y re-crea en cada build con el IPA nuevo, así el link de
> descarga nunca cambia. Por eso el archivo local `build/Kitu-unsigned.ipa` puede
> re-descargarse desde ese link tras cada build.

### Qué hace el workflow

`npm ci` → `npm run build` → `npx cap sync ios` → `pod install` → `xcodebuild archive`
con `CODE_SIGNING_ALLOWED=NO` → empaqueta `Payload/Kitu.app` en `Kitu-unsigned.ipa` →
sube artefacto `Kitu-ipa` → lo publica como asset del release `test-build`
(`GH_TOKEN: ${{ github.token }}`, permiso `contents: write`).

### Notas

- **Runner:** `macos-15-intel`. `macos-14` ya fue retirado y `macos-15` (arm64) suele
  quedarse en cola por falta de capacidad; la imagen Intel compila igual para iOS.
- **Carpeta `ios/`:** ya está versionada en el repo (proyecto Capacitor con bundle id
  `com.kitu.app`). No hace falta `npx cap add ios`; si algún día se borra, se regenera con
  `npx cap add ios` y se commitea.
- **Windows:** si `npx` está bloqueado por ExecutionPolicy, usar:
  `node node_modules/@capacitor/cli/bin/capacitor sync ios`.
- **Descargar el IPA en Windows (PowerShell):**
  ```powershell
  New-Item -ItemType Directory -Force build | Out-Null
  Invoke-WebRequest -Uri "https://github.com/evistick/kitu-app/releases/download/test-build/Kitu-unsigned.ipa" -OutFile "build/Kitu-unsigned.ipa"
  ```
  O con curl: `curl -L -o build/Kitu-unsigned.ipa https://github.com/evistick/kitu-app/releases/download/test-build/Kitu-unsigned.ipa`.

---

## Camino B — Local en un Mac (necesita Xcode)

```bash
git clone https://github.com/evistick/kitu-app.git
cd kitu-app
npm ci
npm run build
npx cap sync ios
(cd ios/App && pod install)

# IPA sin firmar (para sideload)
xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release \
  -archivePath build/Kitu.xcarchive -destination 'generic/platform=iOS' \
  archive CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY=""

mkdir -p build/ipa/Payload
cp -R build/Kitu.xcarchive/Products/Applications/App.app build/ipa/Payload/Kitu.app
(cd build/ipa && zip -r ../Kitu-unsigned.ipa Payload)
```

### IPA firmado (si `build-ios.yml` no alcanza)

- Abrir `ios/App/App.xcworkspace` en Xcode → target **App** → **Signing & Capabilities** →
  elegir **Team** (cuenta gratis = 7 días; desarrollador = sin expiración).
- `Product → Archive` → Organizer → **Distribute App** (*Development* o *Ad Hoc*) → *Export*.

---

## Datos del proyecto iOS

- **Bundle ID:** `com.kitu.app` (en `capacitor.config.json`, `appId`).
- **App name:** `Kitu`.
- **webDir:** `www` — `npm run build` genera `www/` y `npx cap sync ios` lo copia a
  `ios/App/App/public` (esa carpeta está en `.gitignore`, se regenera).
- **Info.plist** (`ios/App/App/Info.plist`): nombre visible `Kitu`, orientaciones vertical y
  horizontal. La app usa HTTPS para Supabase, OSRM, Nominatim y tiles de OpenStreetMap, así
  que no necesita excepciones de ATS. Si en el futuro se agrega cámara/fotos para los
  documentos Pro, añadir `NSCameraUsageDescription` y `NSPhotoLibraryUsageDescription`.
- **Icono/splash:** `ios/App/App/Assets.xcassets` (AppIcon y Splash).
- **Dependencias nativas:** `package.json` usa `@capacitor/ios` 6.x; `ios/App/Podfile` jala
  los pods desde `node_modules/@capacitor/ios`.

---

## Instalación en el iPhone (sideload del IPA unsigned)

- Herramientas: **Sideloadly** (Windows/Mac), **AltStore** o **SideStore**. También se puede
  usar **LiveContainer** (el nombre viejo del workflow venía de ahí).
- Cuenta: Apple ID gratis → validez **7 días** (renovar con "Refresh" en SideStore/AltStore).
- Pasos con Sideloadly: descargar `Kitu-unsigned.ipa` → abrir Sideloadly → colocar el `.ipa`
  → Apple ID → instalar. La primera vez hay que confiar en el perfil en
  *Ajustes → General → VPN y gestión de dispositivos*.
- Con SideStore: copiar el `.ipa` al iPhone y abrirlo con SideStore ("Open in SideStore").

---

## Checklist al cambiar la app

1. ¿Cambio solo la **UI web**? → editar los archivos de la raíz (`app.js`, `styles.css`,
   `store.js`, `index.html`, `config.js`, etc.), hacer commit y push a `main`. El workflow
   corre `npm run build` y `cap sync` por ti.
2. ¿Cambio en **iOS nativo** (Info.plist, iconos, splash, Podfile)? → editar dentro de
   `ios/App/App/...` y hacer push para reconstruir el IPA.
3. ¿Quiero probar en local? → `npm run build` y servir `www/` (o abrir `index.html`); la app
   necesita internet para Supabase, rutas OSRM y mapas.
4. Copia local del IPA: `build/Kitu-unsigned.ipa` (ignorada por git; se sobreescribe desde
   el link del release).
5. Si el workflow falla, revisar los logs en Actions. Errores comunes:
   - `pod install` falla por red → reintentar el job.
   - `xcodebuild` no encuentra el scheme → verificar que `ios/App/App.xcodeproj` tenga el
     scheme `App` compartido.
   - `gh release create` falla por permisos → confirmar `permissions: contents: write` en
     el workflow (ya está configurado).
