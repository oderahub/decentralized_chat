/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
  events: 'events/',
  stream: 'stream-browserify',
  util: 'util/',
  buffer: 'buffer/',
  crypto: 'crypto-browserify',
        os: false,
        fs: false,
        net: false,
        tls: false,
      }
    }
    
    return config
  },
  experimental: {
    esmExternals: 'loose'
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
