import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: "**.unsplash.com"
            },
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com"
            },
            {
                protocol: "https",
                hostname: "avatars.githubusercontent.com"
            },
            {
                protocol: 'https',
                hostname: '**.utdi.ac.id'
            },
            {
                protocol: 'https',
                hostname: 'utdi.ac.id'
            }
        ]
    },
    typescript: {
        tsconfigPath: "./tsconfig.build.json"
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '5mb'
        }
    },
    output: process.env.BUILD_TARGET as 'standalone' | 'export' | undefined || undefined,
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);