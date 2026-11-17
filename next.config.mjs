/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['next-mdx-remote', 'shiki'],
  eslint: {
    // Allows production builds to successfully complete even if
    // your project has ESLint errors/warnings.
    ignoreDuringBuilds: true,
  },
  outputFileTracingIncludes: { '/api/component-code': ['./src/data/code/**'] },
async rewrites() {
  return [{ source: '/components/:folder/:name.html', destination: '/api/component-code' }]
},
}

export default nextConfig