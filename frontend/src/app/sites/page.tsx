'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Loading } from '@/components/Loading';
import { Logo } from '@/components/Logo';
import { SiteWithStatus } from '@/lib/api';

export default function SitesPage() {
  const { user, sites, isLoading, isAuthenticated, selectSite, logout, refreshSites } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSites();
    }
  }, [isAuthenticated, refreshSites]);

  const handleSiteSelect = async (site: SiteWithStatus) => {
    await selectSite(site);
    router.push('/');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="page-content">
      <div className="container" style={{ paddingTop: 'var(--space-xl)' }}>
        {/* Header with Logo */}
        <div className="text-center mb-xl">
          <Logo size="small" />
          <h1 style={{ marginTop: 'var(--space-lg)', marginBottom: 'var(--space-sm)' }}>اختار الموقع</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-lg)' }}>
            مرحباً {user?.username}
          </p>
        </div>

        {/* Admin Dashboard Button - ADMIN ONLY */}
        {user?.role === 'ADMIN' && (
          <Link
            href="/admin"
            className="menu-btn mb-xl"
            style={{
              background: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)',
              borderColor: '#7c3aed',
              borderRightWidth: '5px',
              borderRightColor: '#a855f7',
              boxShadow: '0 4px 20px rgba(124, 58, 237, 0.4)'
            }}
          >
            <span className="menu-btn-icon">🧑‍💼</span>
            <div className="menu-btn-content">
              <h3 className="menu-btn-title" style={{ color: '#fff' }}>لوحة تحكم الأدمن</h3>
              <p className="menu-btn-subtitle" style={{ color: 'rgba(255,255,255,0.8)' }}>
                إدارة المستخدمين والمواقع والمخزون
              </p>
            </div>
          </Link>
        )}

        {/* Sites List */}
        {sites.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏗️</div>
            <p className="empty-state-text">لا توجد مواقع</p>
          </div>
        ) : (
          <div className="flex flex-col gap-lg mb-xl">
            {sites.map(site => (
              <button
                key={site.id}
                className="card card-interactive"
                onClick={() => handleSiteSelect(site)}
                style={{
                  textAlign: 'right',
                  cursor: 'pointer',
                  borderRight: `4px solid ${site.color || 'var(--accent-primary)'}`,
                  padding: 'var(--space-xl)'
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-md)',
                  flexWrap: 'wrap'
                }}>
                  <h3 style={{
                    margin: 0,
                    fontSize: 'var(--text-xl)',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-sm)'
                  }}>
                    <span style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: site.color || 'var(--accent-primary)',
                      flexShrink: 0
                    }}></span>
                    {site.name}
                  </h3>
                  {site.hasWorkforceToday ? (
                    <span className="badge badge-success">✅ تم التسجيل</span>
                  ) : (
                    <span className="badge badge-warning">⏳ لم يتم</span>
                  )}
                </div>
                <p style={{
                  margin: 'var(--space-md) 0 0 0',
                  color: 'var(--text-muted)',
                  fontSize: 'var(--text-base)'
                }}>
                  اضغط للاختيار →
                </p>
              </button>
            ))}
          </div>
        )}

        {/* Logout Button */}
        <button onClick={handleLogout} className="btn btn-secondary">
          🚪 تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
