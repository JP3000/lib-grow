'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGrowth } from './GrowthProvider';

const NAV = [
  { href: '/', label: '成长' },
  { href: '/records', label: '记录' },
  { href: '/titles', label: '称号' },
];

export function Header() {
  const pathname = usePathname();
  const { demoOpen, setDemoOpen } = useGrowth();
  const isAdmin = pathname === '/admin';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 21v-8" />
              <path d="M12 13c0-4 3.4-7 8-7 0 4-3.4 7-8 7Z" />
              <path d="M12 16c0-3.4-3-6-7-6 0 3.4 3 6 7 6Z" />
            </svg>
          </span>
          <span className="brand-text">
            <b>图书馆成长</b>
            <i>LIBRARY GROWTH</i>
          </span>
        </Link>

        <nav className="topnav" aria-label="主导航">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pathname === item.href ? 'active' : ''}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="topbar-actions">
          <Link href="/admin" className={`admin-link ${isAdmin ? 'active' : ''}`}>
            配置中心
          </Link>
          {isAdmin ? (
            <Link href="/" className="demo-open">
              返回成长
            </Link>
          ) : (
            <button
              type="button"
              className={`demo-open ${demoOpen ? 'is-open' : ''}`}
              onClick={() => setDemoOpen(!demoOpen)}
              aria-expanded={demoOpen}
            >
              <span className="dot" aria-hidden="true" />
              {demoOpen ? '收起控制台' : '演示控制台'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
