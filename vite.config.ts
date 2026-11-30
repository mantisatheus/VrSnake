import fs from "node:fs";
import { defineConfig } from "vite";

const certificatePath = new URL("./.cert/dev-cert.pem", import.meta.url);
const keyPath = new URL("./.cert/dev-key.pem", import.meta.url);
const hasCertificate = fs.existsSync(certificatePath);
const hasKey = fs.existsSync(keyPath);

if (hasCertificate !== hasKey) {
  throw new Error("Both .cert/dev-cert.pem and .cert/dev-key.pem are required for HTTPS.");
}

export default defineConfig({
  server: {
    host: "0.0.0.0",
    ...(hasCertificate && hasKey
      ? {
          https: {
            cert: fs.readFileSync(certificatePath),
            key: fs.readFileSync(keyPath),
          },
        }
      : {}),
  },
});
