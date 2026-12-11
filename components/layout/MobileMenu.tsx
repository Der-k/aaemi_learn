'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { NavLink } from '@/lib/types';
import { NavLinks } from './NavLinks';

interface MobileMenuProps {
  primary: readonly NavLink[];
  secondary: readonly NavLink[];
  loginHref: string;
  searchHref: string;
}

/** Disclosure-style mobile menu: toggle button + panel, closes on Escape or navigation. */
export function MobileMenu({ primary, secondary, loginHref, searchHref }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);
  const linkCls = 'block py-3 text-lg font-semibold text-indigo';

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded border border-indigo px-3 py-2 text-sm font-semibold text-indigo"
      >
        <Icon name={open ? 'close' : 'menu'} />
        {open ? 'Close' : 'Menu'}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 max-h-[80vh] overflow-y-auto border-t border-border bg-surface shadow-lg"
      >
        <nav aria-label="Mobile" className="container-page py-4">
          <NavLinks links={primary} linkClassName={linkCls} className="divide-y divide-border" onNavigate={close} />
          <NavLinks
            links={secondary}
            linkClassName="block py-2 text-base"
            className="mt-4 border-t border-border pt-4"
            onNavigate={close}
          />
          <div className="mt-4 flex gap-4 border-t border-border pt-4">
            <Link href={searchHref} onClick={close} className="inline-flex items-center gap-2 font-semibold">
              <Icon name="search" /> Search courses
            </Link>
            <a href={loginHref} className="inline-flex items-center gap-2 font-semibold">
              <Icon name="user" /> Log in
            </a>
          </div>
        </nav>
      </div>
    </div>
  );
}
