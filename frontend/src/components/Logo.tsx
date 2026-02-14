'use client';

import React from 'react';
import Image from 'next/image';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  showEnglish?: boolean;
}

export function Logo({ size = 'medium', showText = false, showEnglish = false }: LogoProps) {
  const sizes = {
    small: { logo: 40, arabic: '1rem', english: '0.75rem' },
    medium: { logo: 100, arabic: '1.5rem', english: '0.875rem' },
    large: { logo: 150, arabic: '2rem', english: '1rem' },
  };

  const s = sizes[size];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: size === 'small' ? '0.25rem' : '0.75rem'
    }}>
      {/* Original Logo Image */}
      <Image
        src="/images/logo.jpeg"
        alt="تاج العمارة للمقاولات"
        width={s.logo}
        height={s.logo}
        style={{ objectFit: 'contain' }}
        priority
      />
      {showText && (
        <div style={{ textAlign: 'center', lineHeight: 1.4 }}>
          <div style={{ fontSize: s.arabic, fontWeight: 700, color: 'var(--text-primary)' }}>
            تاج العمارة للمقاولات
          </div>
          {showEnglish && (
            <div style={{ fontSize: s.english, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.05em', marginTop: '0.25rem' }}>
              TAJ ALEMARA CONTRACTING L.L.C
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function LogoSmall() {
  return (
    <Image
      src="/images/logo.jpeg"
      alt="تاج العمارة"
      width={40}
      height={40}
      style={{ objectFit: 'contain', flexShrink: 0 }}
      priority
    />
  );
}

