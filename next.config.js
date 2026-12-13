const dotenv = require('dotenv');
dotenv.config();
/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true
  },
  reactStrictMode: false,
  distDir: '.next',
};
require('./src/app/utils/init-logging.js');
module.exports = nextConfig;



