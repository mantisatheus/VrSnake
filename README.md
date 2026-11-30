# VrSnake

A Vite-powered TypeScript web project.

## Development

```powershell
npm install
npm run dev
```

Open the URL printed by Vite.

## Quest 2 LAN testing

Vite listens on the local network. To enable HTTPS for WebXR, create a local certificate with [mkcert](https://github.com/FiloSottile/mkcert):

```powershell
New-Item -ItemType Directory -Force .cert
mkcert -cert-file .cert/dev-cert.pem -key-file .cert/dev-key.pem <PC-LAN-IP> localhost 127.0.0.1
mkcert -CAROOT
```

Replace `<PC-LAN-IP>` with the computer's LAN address. Vite uses the certificate files when both are present; without them it serves HTTP. Copy only `rootCA.pem` from the directory printed by `mkcert -CAROOT` to the headset and install it as a trusted CA certificate. Do not copy or share `rootCA-key.pem` or `.cert/dev-key.pem`. Then open `https://<PC-LAN-IP>:5173/` in Quest Browser.

## Validation

```powershell
npm run test
npm run check
npm run build
```

Use `npm run test:watch` during incremental development.

## Structure

- `src/` - application TypeScript, styles, and source assets
- `public/` - files copied directly to the production build
- `dist/` - generated production build
