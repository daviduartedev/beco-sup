import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Evita links de dependências externas no empacotamento do OpenNext no Windows.
  transpilePackages: ["@aws-sdk/client-s3"],
  experimental: {
    // Fotos de produto chegam pelo formulário do painel (até 5 MB cada).
    serverActions: { bodySizeLimit: "32mb" },
  },
};
export default nextConfig;
