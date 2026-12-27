import type { NextConfig } from "next";

/* O navegador só aceita conteúdo do próprio Azuv, e nenhum outro site pode
   mostrar o Azuv dentro de uma moldura. O Next.js precisa de "unsafe-inline"
   para iniciar as páginas. Ao ligar o Supabase, some o endereço dele em
   connect-src. */
const politicaDeConteudo = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const cabecalhos = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

// O modo de desenvolvimento usa recursos que esta política bloqueia.
if (process.env.NODE_ENV === "production") {
  cabecalhos.push({
    key: "Content-Security-Policy",
    value: politicaDeConteudo,
  });
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:caminho*", headers: cabecalhos }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
