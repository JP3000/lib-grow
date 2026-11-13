'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const ITEMS: { href: string; label: string; icon: ReactNode }[] = [
  {
    href: '/',
    label: '成长',
    icon: (
      <>
        <path d="M12 21v-7" />
        <path d="M12 14c0-4 3.5-7 8-7 0 4-3.5 7-8 7Z" />
        <path d="M12 17c0-3.5-3-6-7-6 0 3.5 3 6 7 6Z" />
      </>
    ),
  },
  {
    href: '/records',
    label: '记录',
    icon: (
      <>
        <path d="M8 6h12M8 12h12M8 18h12" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </>
    ),
  },
  {
    href: '/titles',
    label: '称号',
    icon: (
      <path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8L12 3.5Z" />
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="tabbar">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`tab ${pathname === item.href ? 'active' : ''}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {item.icon}
          </svg>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
