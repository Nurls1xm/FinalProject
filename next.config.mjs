/** @type {import('next').NextConfig} */
const nextConfig = {
    images:{
        unoptimized: true
    },
    // Для Docker production build
    output: 'standalone',
};

export default nextConfig;
