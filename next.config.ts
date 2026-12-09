import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 纯前端 Demo：构建产物是静态文件，可部署到 Vercel / Netlify / 任意静态托管。
  output: 'export',
  // 生成 records/index.html 形式，直接访问 /records 在简单静态服务器上也能打开。
  trailingSlash: true,
  devIndicators: false,
};

export default nextConfig;
