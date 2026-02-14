'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { Loading, LoadingInline } from '@/components/Loading';
import { Counter } from '@/components/Counter';
import { useToast } from '@/components/Toast';
import { api, WorkforceEntry } from '@/lib/api';

export default function WorkforcePage() {
  const { activeSite, isLoading: authLoading, isAuthenticated, refreshSites } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const [entry, setEntry] = useState<WorkforceEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [workers, setWorkers] = useState(0);
  const [craftsmen, setCraftsmen] = useState(0);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!activeSite) {
        router.push('/sites');
      } else {
        setIsLoading(true);
        api.getWorkforceToday(activeSite.id)
          .then(data => {
            setEntry(data);
            if (data) {
              setWorkers(data.workersCount);
              setCraftsmen(data.craftsmenCount);
            }
          })
          .catch(err => showToastRef.current(err.message || 'فشل التحميل', 'error'))
          .finally(() => setIsLoading(false));
      }
    }
  }, [authLoading, isAuthenticated, activeSite, router]);

  const handleSave = async () => {
    if (!activeSite || isSaving) return;
    setIsSaving(true);
    try {
      if (entry && isEditing) {
        await api.updateWorkforce(entry.id, { workersCount: workers, craftsmenCount: craftsmen });
      } else {
        await api.saveWorkforce({
          siteId: activeSite.id,
          workersCount: workers,
          craftsmenCount: craftsmen,
        });
      }
      showToast('تم الحفظ ✅', 'success');
      const data = await api.getWorkforceToday(activeSite.id);
      setEntry(data);
      await refreshSites();
      setIsEditing(false);
    } catch (err: unknown) {
      const error = err as Error;
      showToast(error.message || 'فشل الحفظ', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || !activeSite) {
    return <Loading />;
  }

  // Already registered view
  if (entry && !isEditing) {
    return (
      <>
        <Header />
        <div className="page-content">
          <div className="container">
            <div className="card" style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
              <div style={{ fontSize: '5rem', marginBottom: 'var(--space-lg)' }}>✅</div>
              <h2>تم تسجيل العمالة اليوم</h2>
              <div className="grid grid-2 mt-lg mb-lg">
                <div className="kpi-card">
                  <div className="kpi-value">{entry.workersCount}</div>
                  <div className="kpi-label">عمال</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{entry.craftsmenCount}</div>
                  <div className="kpi-label">صنايعية</div>
                </div>
              </div>
              <div className="flex flex-col gap-md mt-lg">
                <button className="btn btn-primary btn-lg" onClick={() => setIsEditing(true)}>
                  ✏️ تعديل
                </button>
                <button className="btn btn-secondary" onClick={() => router.push('/')}>
                  🔙 رجوع
                </button>
              </div>
            </div>
          </div>
        </div>
        {ToastComponent}
      </>
    );
  }

  // Registration/Edit form
  return (
    <>
      <Header />
      <div className="page-content">
        <div className="container">
          <h2 className="mb-lg text-center">
            {isEditing ? 'تعديل العمالة' : 'تسجيل العمالة اليومية'}
          </h2>

          <div className="card mb-lg text-center">
            <p style={{ margin: 0, fontSize: 'var(--text-lg)', color: 'var(--text-muted)' }}>
              📍 {activeSite.name}
            </p>
            <p style={{ margin: 'var(--space-sm) 0 0', color: 'var(--accent-primary)', fontWeight: 'var(--font-bold)' }}>
              {new Date().toLocaleDateString('ar-SA')}
            </p>
          </div>

          {isLoading ? (
            <LoadingInline />
          ) : (
            <>
              <div className="card mb-lg">
                <Counter label="عدد العمال" value={workers} onChange={setWorkers} />
                <Counter label="عدد الصنايعية" value={craftsmen} onChange={setCraftsmen} />
              </div>
              <button className="btn btn-success btn-lg" onClick={handleSave} disabled={isSaving}>
                {isSaving ? '⏳ جاري الحفظ...' : '💾 حفظ التسجيل'}
              </button>
              {isEditing && (
                <button
                  className="btn btn-secondary mt-md"
                  onClick={() => {
                    setIsEditing(false);
                    setWorkers(entry?.workersCount || 0);
                    setCraftsmen(entry?.craftsmenCount || 0);
                  }}
                >
                  إلغاء
                </button>
              )}
              <button className="btn btn-secondary mt-md" onClick={() => router.push('/')}>
                🔙 رجوع
              </button>
            </>
          )}
        </div>
      </div>
      {ToastComponent}
    </>
  );
}
