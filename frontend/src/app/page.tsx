'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { Loading } from '@/components/Loading';

export default function HomePage() {
  const { user, activeSite, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      }
    }
  }, [isLoading, isAuthenticated, activeSite, router]);

  if (isLoading || !activeSite) {
    return <Loading />;
  }

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          {/* Welcome Card */}
          <div className="card card-accent mb-xl">
            <h2 style={{ margin: 0, marginBottom: '0.5rem', color: 'inherit' }}>
              مرحباً {user?.username} 👋
            </h2>
            <p style={{ margin: 0, fontSize: 'var(--text-lg)' }}>
              {new Date().toLocaleDateString('ar-SA', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* 3 Main Large Buttons */}
          <div className="flex flex-col gap-lg mb-xl">
            {/* Button 1: Register Workforce */}
            <Link href="/workforce" className="menu-btn menu-btn-blue">
              <span className="menu-btn-icon">👷</span>
              <div className="menu-btn-content">
                <h3 className="menu-btn-title">سجّل عمالة اليوم</h3>
                <p className="menu-btn-subtitle">
                  {activeSite.hasWorkforceToday ? '✅ تم التسجيل' : '⏳ لم يتم التسجيل'}
                </p>
              </div>
            </Link>

            {/* Button 2: Tools Transfer */}
            <Link href="/transfers" className="menu-btn menu-btn-green">
              <span className="menu-btn-icon">🔄</span>
              <div className="menu-btn-content">
                <h3 className="menu-btn-title">نقل / استلام عِدة</h3>
                <p className="menu-btn-subtitle">
                  إرسال واستلام المعدات
                </p>
              </div>
            </Link>

            {/* Button 3: View Tools */}
            <Link href="/tools" className="menu-btn menu-btn-orange">
              <span className="menu-btn-icon">🔧</span>
              <div className="menu-btn-content">
                <h3 className="menu-btn-title">عرض عِدة الموقع</h3>
                <p className="menu-btn-subtitle">
                  مخزون المعدات والأدوات
                </p>
              </div>
            </Link>
          </div>

          {/* Change Site Button */}
          <button
            onClick={() => router.push('/sites')}
            className="btn btn-secondary"
          >
            🔁 تغيير الموقع
          </button>
        </div>
      </div>
    </>
  );
}
