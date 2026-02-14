'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { Loading, LoadingInline } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { api, SiteToolItem } from '@/lib/api';

export default function ToolsPage() {
  const { activeSite, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [stock, setStock] = useState<SiteToolItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      } else {
        setIsLoading(true);
        api.getStock(activeSite.id)
          .then(data => setStock(data))
          .catch(err => showToastRef.current(err.message || 'فشل التحميل', 'error'))
          .finally(() => setIsLoading(false));
      }
    }
  }, [authLoading, isAuthenticated, activeSite, router]);

  const filteredStock = stock.filter(item =>
    item.tool.name.includes(searchTerm)
  );

  if (authLoading || !activeSite) {
    return <Loading />;
  }

  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <h2 className="mb-lg">🔧 عِدة الموقع</h2>

          {/* Search */}
          <div className="form-group">
            <input
              type="text"
              className="form-input"
              placeholder="🔍 بحث..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isLoading ? (
            <LoadingInline />
          ) : stock.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <p className="empty-state-text">لا توجد معدات</p>
            </div>
          ) : filteredStock.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <p className="empty-state-text">لا نتائج</p>
            </div>
          ) : (
            <>
              {filteredStock.map(item => (
                <div key={item.toolId} className="list-item">
                  <div className="list-item-content">
                    <div className="list-item-title">{item.tool.name}</div>
                    <div className="list-item-subtitle">
                      الحالة: {item.status === 'OK' ? '✅ سليم' : '🔧 صيانة'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 'var(--font-extrabold)', color: 'var(--accent-primary)' }}>
                      {item.quantity}
                    </div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      قطعة
                    </div>
                  </div>
                </div>
              ))}

              <div className="card mt-lg text-center">
                <p style={{ margin: 0, fontSize: 'var(--text-lg)', color: 'var(--text-muted)' }}>
                  الإجمالي: <strong>{stock.reduce((sum, s) => sum + s.quantity, 0)}</strong> قطعة
                </p>
              </div>
            </>
          )}

          <button className="btn btn-secondary mt-lg" onClick={() => router.push('/')}>
            🔙 رجوع
          </button>
        </div>
      </div>
      {ToastComponent}
    </>
  );
}
