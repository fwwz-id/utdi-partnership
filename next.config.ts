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
    experimental: {
        serverActions: {
            bodySizeLimit: '5mb'
        }
    }
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);