'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/Toast';
import { Logo } from '@/components/Logo';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      showToast('أدخل اسم المستخدم', 'error');
      return;
    }
    if (pin.length !== 4) {
      showToast('رمز PIN يجب أن يكون 4 أرقام', 'error');
      return;
    }
    setIsLoading(true);
    try {
      await login(username.trim(), pin);
      router.push('/sites');
    } catch (error: unknown) {
      const err = error as Error;
      showToast(err.message || 'فشل تسجيل الدخول', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(value);
  };

  // Render PIN dots
  const renderPinDots = () => {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 'var(--space-lg)',
        marginTop: 'var(--space-sm)'
      }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: pin.length > i ? 'var(--accent-primary)' : 'var(--bg-hover)',
              border: '2px solid var(--border-primary)',
              transition: 'all 0.2s ease',
              boxShadow: pin.length > i ? '0 0 10px rgba(33, 150, 184, 0.5)' : 'none'
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="page-content">
      <div className="container" style={{ paddingTop: 'var(--space-2xl)' }}>
        {/* Logo and Company Name */}
        <div className="text-center mb-2xl">
          <Logo size="large" showText showEnglish />
          <p style={{
            color: 'var(--text-muted)',
            fontSize: 'var(--text-lg)',
            marginTop: 'var(--space-xl)'
          }}>
            نظام إدارة المواقع
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">
                اسم المستخدم
              </label>
              <input
                id="username"
                type="text"
                className="form-input"
                placeholder="أدخل اسم المستخدم"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pin">
                رمز PIN (4 أرقام)
              </label>
              <input
                id="pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                className="form-input"
                placeholder="أدخل الرمز"
                value={pin}
                onChange={handlePinInput}
                maxLength={4}
                style={{
                  textAlign: 'center',
                  letterSpacing: '0.5rem',
                  fontSize: 'var(--text-2xl)',
                  fontWeight: 'var(--font-bold)'
                }}
                disabled={isLoading}
              />
              {renderPinDots()}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={isLoading || !username || pin.length !== 4}
            >
              {isLoading ? '⏳ جاري...' : '🔓 تسجيل الدخول'}
            </button>
          </form>
        </div>

        <div className="text-center mt-xl">
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
            تجربة: admin / 1234
          </p>
        </div>
      </div>
      {ToastComponent}
    </div>
  );
}

