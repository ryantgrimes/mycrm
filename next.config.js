/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.microsoft.com",
      },
    ],
  },
};

module.exports = nextConfig;
