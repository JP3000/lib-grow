import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { GrowthProvider } from '@/components/GrowthProvider';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { DemoSheet } from '@/components/DemoSheet';
import { Celebration } from '@/components/Celebration';
import { Toast } from '@/components/Toast';

export const metadata: Metadata = {
  title: '图书馆成长系统 · Demo',
  description: '行为自动浇水，小树分阶段生长，到节点自动解锁称号。无任务、无领取、无完成线。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f2efe6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <GrowthProvider>
          <div className="site">
            <Header />
            <main className="content">{children}</main>
            <footer className="site-foot">
              <span>模拟行为 → 自动浇水 → 阶段生长 → 称号自动解锁</span>
              <span>数据来自门禁 / 借阅 / 座位 / 活动 · Demo</span>
            </footer>
            <BottomNav />
            <DemoSheet />
            <Celebration />
            <Toast />
          </div>
        </GrowthProvider>
      </body>
    </html>
  );
}
