import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 92 is for the hero photo only, so it stays crisp
  images: { qualities: [75, 92] },
  experimental: {
    agentUpgrade: 'security',
  },
  turbopack: {
    // A stray package-lock.json in the user's home dir would otherwise be picked as the root.
    root: import.meta.dirname,
  },
}

export default nextConfig
