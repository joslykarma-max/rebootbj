import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // L'ancienne page « bientôt » a été retirée : ses liens mènent à l'accueil.
  async redirects() {
    return [{ source: "/bientot", destination: "/", permanent: false }];
  },
};

export default nextConfig;
