'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Loading, LoadingInline } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { api, DashboardKPIs, WorkforceReportEntry, SiteStockReport, Transfer } from '@/lib/api';

export default function DashboardPage() {
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'workforce' | 'stock' | 'transfers'>('overview');
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [workforce, setWorkforce] = useState<WorkforceReportEntry[]>([]);
  const [stock, setStock] = useState<SiteStockReport[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [kpisData, workforceData, stockData, transfersData] = await Promise.all([
        api.getKPIs(),
        api.getWorkforceReport(),
        api.getStockReport(),
        api.getTransferHistory()
      ]);
      setKpis(kpisData);
      setWorkforce(workforceData);
      setStock(stockData);
      setTransfers(transfersData);
    } catch (error: unknown) {
      const err = error as Error;
      showToast(err.message || 'فشل تحميل البيانات', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'ADMIN') {
        router.push('/sites');
      } else {
        fetchData();
      }
    }
  }, [authLoading, isAuthenticated, user, router, fetchData]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (authLoading || user?.role !== 'ADMIN') {
    return <Loading />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="header">
        <div className="header-content" style={{ maxWidth: '1200px' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>📊 لوحة التحكم</h2>
          <div className="flex items-center gap-md">
            <Link href="/sites" className="btn btn-secondary btn-sm" style={{ width: 'auto', textDecoration: 'none' }}>
              المواقع
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ maxWidth: '1200px', paddingTop: '1rem' }}>
        {/* Tabs */}
        <div className="tabs mb-lg">
          {[
            { key: 'overview', label: 'نظرة عامة' },
            { key: 'workforce', label: 'العمالة' },
            { key: 'stock', label: 'المخزون' },
            { key: 'transfers', label: 'التحويلات' }
          ].map(tab => (
            <button
              key={tab.key}
              className={'tab' + (activeTab === tab.key ? ' active' : '')}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <LoadingInline />
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === 'overview' && kpis && (
              <>
                <div className="grid grid-3 mb-xl">
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.activeSites}</div>
                    <div className="kpi-label">مواقع نشطة</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.todayWorkers}</div>
                    <div className="kpi-label">عمال اليوم</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.todayCraftsmen}</div>
                    <div className="kpi-label">صنايعية اليوم</div>
                  </div>
                </div>

                <div className="grid grid-2 mb-xl">
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--success)' }}>
                      {kpis.sitesWithWorkforce}
                    </div>
                    <div className="kpi-label">مواقع سجّلت اليوم ✅</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--warning)' }}>
                      {kpis.sitesWithoutWorkforce}
                    </div>
                    <div className="kpi-label">مواقع لم تسجّل ⏳</div>
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="kpi-card">
                    <div className="kpi-value">{kpis.recentTransfers}</div>
                    <div className="kpi-label">تحويلات آخر 7 أيام</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-value" style={{ color: 'var(--danger)' }}>
                      {kpis.pendingTransfers}
                    </div>
                    <div className="kpi-label">تحويلات معلقة</div>
                  </div>
                </div>
              </>
            )}

            {/* Workforce Tab */}
            {activeTab === 'workforce' && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>التاريخ</th>
                      <th>الموقع</th>
                      <th>عمال</th>
                      <th>صنايعية</th>
                      <th>الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workforce.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                          لا توجد بيانات
                        </td>
                      </tr>
                    ) : (
                      workforce.map(entry => (
                        <tr key={entry.id}>
                          <td>{new Date(entry.date).toLocaleDateString('ar-SA')}</td>
                          <td>{entry.site.name}</td>
                          <td>{entry.workersCount}</td>
                          <td>{entry.craftsmenCount}</td>
                          <td><strong>{entry.workersCount + entry.craftsmenCount}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Stock Tab */}
            {activeTab === 'stock' && (
              stock.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📦</div>
                  <p className="empty-state-text">لا توجد بيانات مخزون</p>
                </div>
              ) : (
                stock.map(siteStock => (
                  <div key={siteStock.site.id} className="card mb-lg">
                    <h3 className="mb-md" style={{ color: 'var(--primary)' }}>
                      📍 {siteStock.site.name}
                    </h3>
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>الأداة</th>
                            <th>الكمية</th>
                            <th>الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {siteStock.items.map(item => (
                            <tr key={item.tool.id}>
                              <td>{item.tool.name}</td>
                              <td><strong>{item.quantity}</strong></td>
                              <td>{item.status === 'OK' ? '✅ سليم' : '🔧 صيانة'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )
            )}

            {/* Transfers Tab */}
            {activeTab === 'transfers' && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>التاريخ</th>
                      <th>من</th>
                      <th>إلى</th>
                      <th>الحالة</th>
                      <th>المعدات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                          لا توجد تحويلات
                        </td>
                      </tr>
                    ) : (
                      transfers.map(transfer => (
                        <tr key={transfer.id}>
                          <td>{new Date(transfer.createdAt).toLocaleDateString('ar-SA')}</td>
                          <td>{transfer.fromSite?.name}</td>
                          <td>{transfer.toSite?.name}</td>
                          <td>
                            <span className={'badge badge-' + (
                              transfer.status === 'RECEIVED' ? 'success' : 'warning'
                            )}>
                              {transfer.status === 'RECEIVED' ? '✅ تم الاستلام' : '⏳ في الانتظار'}
                            </span>
                          </td>
                          <td>
                            {transfer.items.map(i => i.tool?.name || i.toolId).join(', ')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
      {ToastComponent}
    </div>
  );
}
