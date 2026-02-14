'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { LogoSmall } from '@/components/Logo';

export function Header() {
  const { activeSite, clearSite } = useAuth();
  const router = useRouter();

  const handleChangeSite = () => {
    clearSite();
    router.push('/sites');
  };

  return (
    <header className="header">
      <div className="header-content">
        {/* Logo */}
        <LogoSmall />

        {/* Site Info */}
        <div className="header-site" style={{ flex: 1 }}>
          <span
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: activeSite?.color || 'var(--accent-primary)',
              flexShrink: 0
            }}
          ></span>
          <span className="header-site-name">{activeSite?.name || 'اختار موقع'}</span>
        </div>

        {/* Change Site Button */}
        <button
          onClick={handleChangeSite}
          className="btn btn-secondary btn-sm"
          style={{ width: 'auto', minHeight: 'var(--touch-min)' }}
        >
          🔁 تغيير
        </button>
      </div>
    </header>
  );
}
