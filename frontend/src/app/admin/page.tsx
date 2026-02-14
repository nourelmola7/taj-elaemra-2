'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loading } from '@/components/Loading';
import { useToast } from '@/components/Toast';
import { LogoSmall } from '@/components/Logo';
import { api, AdminUser, AdminSite, AdminTool, Site, WorkforceReportEntry, Transfer } from '@/lib/api';

type TabType = 'users' | 'sites' | 'tools' | 'inventory' | 'workforce' | 'transfers';

export default function AdminPage() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>('users');

  // Check auth
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'ADMIN') {
        showToast('غير مصرح لك بالوصول', 'error');
        router.push('/');
      }
    }
  }, [authLoading, isAuthenticated, user, router, showToast]);

  if (authLoading || !user || user.role !== 'ADMIN') {
    return <Loading />;
  }

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'users', label: 'المستخدمين', icon: '👥' },
    { id: 'sites', label: 'المواقع', icon: '📍' },
    { id: 'tools', label: 'الأدوات', icon: '🛠️' },
    { id: 'inventory', label: 'المخزون', icon: '📦' },
    { id: 'workforce', label: 'العمالة', icon: '👷' },
    { id: 'transfers', label: 'التحويلات', icon: '🔄' },
  ];

  return (
    <div className="admin-page">
      <style jsx>{`
        .admin-page {
          min-height: 100vh;
          background: var(--bg-base);
        }
        .admin-header {
          background: var(--bg-surface);
          border-bottom: 1px solid var(--border-primary);
          padding: var(--space-lg) var(--space-xl);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .admin-header-content {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-lg);
          flex-wrap: wrap;
        }
        .admin-title {
          font-size: var(--text-2xl);
          font-weight: var(--font-bold);
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }
        .admin-tabs {
          display: flex;
          gap: var(--space-xs);
          flex-wrap: wrap;
        }
        .admin-tab {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          padding: var(--space-sm) var(--space-md);
          background: transparent;
          border: 1px solid transparent;
          border-radius: var(--radius-md);
          color: var(--text-muted);
          font-family: var(--font-family);
          font-size: var(--text-base);
          font-weight: var(--font-medium);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .admin-tab:hover {
          background: var(--bg-hover);
          color: var(--text-secondary);
        }
        .admin-tab.active {
          background: var(--accent-primary);
          color: var(--bg-base);
          border-color: var(--accent-primary);
        }
        .admin-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: var(--space-xl);
        }
        .section-title {
          font-size: var(--text-xl);
          font-weight: var(--font-bold);
          margin-bottom: var(--space-lg);
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }
        .toolbar {
          display: flex;
          gap: var(--space-md);
          margin-bottom: var(--space-lg);
          flex-wrap: wrap;
          align-items: flex-end;
        }
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }
        .filter-label {
          font-size: var(--text-sm);
          color: var(--text-muted);
        }
        .filter-input {
          min-height: 44px;
          padding: var(--space-sm) var(--space-md);
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-family);
          font-size: var(--text-base);
        }
        .filter-input:focus {
          outline: none;
          border-color: var(--accent-primary);
        }
        .data-table {
          width: 100%;
          background: var(--bg-surface);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-primary);
          overflow: hidden;
        }
        .data-table th,
        .data-table td {
          padding: var(--space-md);
          text-align: right;
          border-bottom: 1px solid var(--border-primary);
        }
        .data-table th {
          background: var(--bg-elevated);
          font-weight: var(--font-bold);
          white-space: nowrap;
        }
        .data-table tr:last-child td {
          border-bottom: none;
        }
        .data-table tr:hover td {
          background: var(--bg-hover);
        }
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-xs);
          padding: var(--space-xs) var(--space-sm);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          font-weight: var(--font-medium);
        }
        .status-active {
          background: var(--success-bg);
          color: var(--success);
        }
        .status-inactive {
          background: var(--danger-bg);
          color: var(--danger);
        }
        .status-pending {
          background: var(--warning-bg);
          color: var(--warning);
        }
        .action-btn {
          padding: var(--space-xs) var(--space-sm);
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-family: var(--font-family);
          font-size: var(--text-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .action-btn:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
        .action-btn.danger:hover {
          background: var(--danger-bg);
          color: var(--danger);
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: var(--space-lg);
        }
        .modal {
          background: var(--bg-surface);
          border-radius: var(--radius-xl);
          padding: var(--space-xl);
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid var(--border-primary);
        }
        .modal-title {
          font-size: var(--text-xl);
          font-weight: var(--font-bold);
          margin-bottom: var(--space-lg);
        }
        .form-row {
          margin-bottom: var(--space-md);
        }
        .form-row label {
          display: block;
          font-weight: var(--font-medium);
          margin-bottom: var(--space-xs);
          color: var(--text-secondary);
        }
        .form-row input,
        .form-row select {
          width: 100%;
          padding: var(--space-md);
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-family);
          font-size: var(--text-base);
        }
        .form-row input:focus,
        .form-row select:focus {
          outline: none;
          border-color: var(--accent-primary);
        }
        .modal-buttons {
          display: flex;
          gap: var(--space-md);
          margin-top: var(--space-xl);
        }
        .modal-buttons button {
          flex: 1;
        }
        .checkbox-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
          max-height: 200px;
          overflow-y: auto;
          padding: var(--space-sm);
          background: var(--bg-elevated);
          border-radius: var(--radius-md);
        }
        .checkbox-item {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-sm);
          cursor: pointer;
        }
        .checkbox-item input {
          width: 20px;
          height: 20px;
          accent-color: var(--accent-primary);
        }
        .table-container {
          overflow-x: auto;
        }
        @media (max-width: 768px) {
          .admin-tabs {
            width: 100%;
            overflow-x: auto;
          }
          .admin-header-content {
            flex-direction: column;
            align-items: stretch;
          }
        }
      `}</style>

      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
            <LogoSmall />
            <h1 className="admin-title">لوحة الإدارة</h1>
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: 'auto' }}
              onClick={() => router.push('/sites')}
            >
              🔙 رجوع
            </button>
          </div>
          <nav className="admin-tabs">
            {tabs.map(tab => (
              <button
                key={tab.id}
                className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="admin-content">
        {activeTab === 'users' && <UsersSection showToast={showToast} />}
        {activeTab === 'sites' && <SitesSection showToast={showToast} />}
        {activeTab === 'tools' && <ToolsSection showToast={showToast} />}
        {activeTab === 'inventory' && <InventorySection showToast={showToast} />}
        {activeTab === 'workforce' && <WorkforceSection showToast={showToast} />}
        {activeTab === 'transfers' && <TransfersSection showToast={showToast} />}
      </main>

      {ToastComponent}
    </div>
  );
}

// =============================================
// USERS SECTION
// =============================================
function UsersSection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState<'create' | 'edit' | 'assign' | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  // Form state
  const [formUsername, setFormUsername] = useState('');
  const [formPin, setFormPin] = useState('');
  const [formRole, setFormRole] = useState('SITE_MANAGER');
  const [selectedSites, setSelectedSites] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [usersData, sitesData] = await Promise.all([
        api.getUsers(),
        api.getAdminSites()
      ]);
      setUsers(usersData);
      setSites(sitesData);
    } catch (err) {
      showToast((err as Error).message || 'فشل التحميل', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async () => {
    if (!formUsername || !formPin) {
      showToast('أدخل اسم المستخدم ورمز PIN', 'error');
      return;
    }
    try {
      await api.createUser({ username: formUsername, pin: formPin, role: formRole });
      showToast('تم إنشاء المستخدم', 'success');
      setShowModal(null);
      setFormUsername('');
      setFormPin('');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdate = async (action: 'toggle' | 'resetPin' | 'unlock') => {
    if (!selectedUser) return;
    try {
      const data: Record<string, unknown> = {};
      if (action === 'toggle') data.isActive = !selectedUser.isActive;
      if (action === 'resetPin' && formPin) data.newPin = formPin;
      if (action === 'unlock') data.unlockAccount = true;
      await api.updateUser(selectedUser.id, data);
      showToast('تم التحديث', 'success');
      setShowModal(null);
      setFormPin('');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`هل تريد حذف المستخدم ${user.username}؟`)) return;
    try {
      await api.deleteUser(user.id);
      showToast('تم الحذف', 'success');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAssignSites = async () => {
    if (!selectedUser) return;
    try {
      await api.assignUserSites(selectedUser.id, selectedSites);
      showToast('تم تحديث المواقع', 'success');
      setShowModal(null);
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openAssignModal = async (user: AdminUser) => {
    setSelectedUser(user);
    try {
      const userSites = await api.getUserSites(user.id);
      setSelectedSites(userSites.map(s => s.id));
      setShowModal('assign');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (isLoading) return <div className="text-center">جاري التحميل...</div>;

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowModal('create')}>
          ➕ إضافة مستخدم
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>المستخدم</th>
              <th>الدور</th>
              <th>الحالة</th>
              <th>المواقع</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <strong>{u.username}</strong>
                  {u.lockedUntil && new Date(u.lockedUntil) > new Date() && (
                    <span style={{ color: 'var(--danger)', marginRight: '8px' }}>🔒</span>
                  )}
                </td>
                <td>{u.role === 'ADMIN' ? '👑 مدير' : '👷 مشرف موقع'}</td>
                <td>
                  <span className={`status-badge ${u.isActive ? 'status-active' : 'status-inactive'}`}>
                    {u.isActive ? '✅ نشط' : '❌ معطل'}
                  </span>
                </td>
                <td>{u.sites.length} مواقع</td>
                <td>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    <button className="action-btn" onClick={() => { setSelectedUser(u); setShowModal('edit'); }}>
                      ✏️
                    </button>
                    <button className="action-btn" onClick={() => openAssignModal(u)}>
                      📍
                    </button>
                    {u.role !== 'ADMIN' && (
                      <button className="action-btn danger" onClick={() => handleDelete(u)}>
                        🗑️
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showModal === 'create' && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">➕ إضافة مستخدم جديد</h2>
            <div className="form-row">
              <label>اسم المستخدم</label>
              <input value={formUsername} onChange={e => setFormUsername(e.target.value)} placeholder="أدخل اسم المستخدم" />
            </div>
            <div className="form-row">
              <label>رمز PIN (4 أرقام)</label>
              <input type="password" inputMode="numeric" maxLength={4} value={formPin} onChange={e => setFormPin(e.target.value.replace(/\D/g, ''))} placeholder="****" />
            </div>
            <div className="form-row">
              <label>الدور</label>
              <select value={formRole} onChange={e => setFormRole(e.target.value)}>
                <option value="SITE_MANAGER">مشرف موقع</option>
                <option value="ADMIN">مدير</option>
              </select>
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowModal(null)}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleCreate}>إنشاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showModal === 'edit' && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">✏️ تعديل: {selectedUser.username}</h2>
            <div className="form-row">
              <label>تغيير رمز PIN</label>
              <input type="password" inputMode="numeric" maxLength={4} value={formPin} onChange={e => setFormPin(e.target.value.replace(/\D/g, ''))} placeholder="PIN جديد (4 أرقام)" />
              <button className="btn btn-secondary mt-sm" style={{ width: 'auto' }} onClick={() => handleUpdate('resetPin')} disabled={formPin.length !== 4}>
                تحديث PIN
              </button>
            </div>
            <div className="form-row" style={{ marginTop: 'var(--space-lg)' }}>
              <button className="btn btn-secondary" onClick={() => handleUpdate('toggle')}>
                {selectedUser.isActive ? '❌ تعطيل الحساب' : '✅ تفعيل الحساب'}
              </button>
            </div>
            {selectedUser.lockedUntil && new Date(selectedUser.lockedUntil) > new Date() && (
              <div className="form-row">
                <button className="btn btn-success" onClick={() => handleUpdate('unlock')}>
                  🔓 فك قفل الحساب
                </button>
              </div>
            )}
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowModal(null)}>إغلاق</button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Sites Modal */}
      {showModal === 'assign' && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">📍 تعيين المواقع: {selectedUser.username}</h2>
            <div className="checkbox-list">
              {sites.map(site => (
                <label key={site.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={selectedSites.includes(site.id)}
                    onChange={e => {
                      if (e.target.checked) {
                        setSelectedSites([...selectedSites, site.id]);
                      } else {
                        setSelectedSites(selectedSites.filter(id => id !== site.id));
                      }
                    }}
                  />
                  {site.name}
                </label>
              ))}
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowModal(null)}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleAssignSites}>حفظ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================
// SITES SECTION
// =============================================
function SitesSection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [sites, setSites] = useState<AdminSite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null);
  const [selectedSite, setSelectedSite] = useState<AdminSite | null>(null);
  const [formName, setFormName] = useState('');
  const [formColor, setFormColor] = useState('#f59e0b');

  const loadData = useCallback(async () => {
    try {
      const data = await api.getAdminSites();
      setSites(data);
    } catch (err) {
      showToast((err as Error).message || 'فشل التحميل', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async () => {
    if (!formName) {
      showToast('أدخل اسم الموقع', 'error');
      return;
    }
    try {
      await api.createSite({ name: formName, color: formColor });
      showToast('تم إنشاء الموقع', 'success');
      setShowModal(null);
      setFormName('');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdate = async () => {
    if (!selectedSite || !formName) return;
    try {
      await api.updateSite(selectedSite.id, { name: formName, color: formColor });
      showToast('تم التحديث', 'success');
      setShowModal(null);
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleToggle = async (site: AdminSite) => {
    try {
      await api.updateSite(site.id, { isActive: !site.isActive });
      showToast('تم التحديث', 'success');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openEdit = (site: AdminSite) => {
    setSelectedSite(site);
    setFormName(site.name);
    setFormColor(site.color || '#f59e0b');
    setShowModal('edit');
  };

  if (isLoading) return <div className="text-center">جاري التحميل...</div>;

  const colors = ['#f59e0b', '#22c55e', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowModal('create')}>
          ➕ إضافة موقع
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>الموقع</th>
              <th>الحالة</th>
              <th>المستخدمين</th>
              <th>البيانات</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {sites.map(s => (
              <tr key={s.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: s.color || '#f59e0b' }}></span>
                    <strong>{s.name}</strong>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${s.isActive ? 'status-active' : 'status-inactive'}`}>
                    {s.isActive ? '✅ نشط' : '❌ معطل'}
                  </span>
                </td>
                <td>{s.users.length} مستخدمين</td>
                <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {s._count.workforceEntries} تسجيل | {s._count.siteTools} أداة
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="action-btn" onClick={() => openEdit(s)}>✏️</button>
                    <button className="action-btn" onClick={() => handleToggle(s)}>
                      {s.isActive ? '❌' : '✅'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Site Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{showModal === 'create' ? '➕ إضافة موقع' : '✏️ تعديل موقع'}</h2>
            <div className="form-row">
              <label>اسم الموقع</label>
              <input value={formName} onChange={e => setFormName(e.target.value)} placeholder="أدخل اسم الموقع" />
            </div>
            <div className="form-row">
              <label>اللون</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {colors.map(c => (
                  <button
                    key={c}
                    type="button"
                    style={{
                      width: 40, height: 40, borderRadius: '50%', background: c,
                      border: formColor === c ? '3px solid var(--text-primary)' : '2px solid transparent',
                      cursor: 'pointer'
                    }}
                    onClick={() => setFormColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowModal(null)}>إلغاء</button>
              <button className="btn btn-primary" onClick={showModal === 'create' ? handleCreate : handleUpdate}>
                {showModal === 'create' ? 'إنشاء' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================
// TOOLS SECTION (Master Tools List)
// =============================================
function ToolsSection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [tools, setTools] = useState<AdminTool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState<'create' | 'edit' | null>(null);
  const [selectedTool, setSelectedTool] = useState<AdminTool | null>(null);
  const [formName, setFormName] = useState('');
  const [formHasQr, setFormHasQr] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await api.getAdminTools();
      setTools(data);
    } catch (err) {
      showToast((err as Error).message || 'فشل التحميل', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async () => {
    if (!formName.trim()) {
      showToast('أدخل اسم الأداة', 'error');
      return;
    }
    try {
      await api.createTool({ name: formName.trim(), hasQr: formHasQr });
      showToast('تم إضافة الأداة', 'success');
      setShowModal(null);
      setFormName('');
      setFormHasQr(false);
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdate = async () => {
    if (!selectedTool || !formName.trim()) return;
    try {
      await api.updateTool(selectedTool.id, { name: formName.trim(), hasQr: formHasQr });
      showToast('تم التحديث', 'success');
      setShowModal(null);
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleToggle = async (tool: AdminTool) => {
    try {
      await api.updateTool(tool.id, { isActive: !tool.isActive });
      showToast('تم التحديث', 'success');
      loadData();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const openEdit = (tool: AdminTool) => {
    setSelectedTool(tool);
    setFormName(tool.name);
    setFormHasQr(tool.hasQr);
    setShowModal('edit');
  };

  const getTotalQuantity = (tool: AdminTool) => {
    return tool.siteTools?.reduce((sum, st) => sum + st.quantity, 0) || 0;
  };

  if (isLoading) return <div className="text-center">جاري التحميل...</div>;

  return (
    <div>
      <div className="toolbar">
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => { setFormName(''); setFormHasQr(false); setShowModal('create'); }}>
          ➕ إضافة أداة جديدة
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>اسم الأداة</th>
              <th>QR</th>
              <th>الحالة</th>
              <th>الكمية الإجمالية</th>
              <th>المواقع</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {tools.map(t => (
              <tr key={t.id}>
                <td><strong>{t.name}</strong></td>
                <td>{t.hasQr ? '✅' : '❌'}</td>
                <td>
                  <span className={`status-badge ${t.isActive !== false ? 'status-active' : 'status-inactive'}`}>
                    {t.isActive !== false ? '✅ نشط' : '❌ معطل'}
                  </span>
                </td>
                <td style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>{getTotalQuantity(t)}</td>
                <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {t.siteTools?.length || 0} مواقع
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button className="action-btn" onClick={() => openEdit(t)}>✏️</button>
                    <button className="action-btn" onClick={() => handleToggle(t)}>
                      {t.isActive !== false ? '❌' : '✅'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Tool Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">{showModal === 'create' ? '➕ إضافة أداة جديدة' : '✏️ تعديل أداة'}</h2>
            <div className="form-row">
              <label>اسم الأداة</label>
              <input
                value={formName}
                onChange={e => setFormName(e.target.value)}
                placeholder="مثال: مثقاب كهربائي"
              />
            </div>
            <div className="form-row">
              <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formHasQr}
                  onChange={e => setFormHasQr(e.target.checked)}
                  style={{ width: 20, height: 20, accentColor: 'var(--accent-primary)' }}
                />
                تتبع بـ QR Code
              </label>
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowModal(null)}>إلغاء</button>
              <button className="btn btn-primary" onClick={showModal === 'create' ? handleCreate : handleUpdate}>
                {showModal === 'create' ? 'إضافة' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================
// INVENTORY SECTION
// =============================================
function InventorySection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [sites, setSites] = useState<AdminSite[]>([]);
  const [tools, setTools] = useState<AdminTool[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [inventory, setInventory] = useState<{ toolId: string; toolName: string; quantity: number; status: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddTool, setShowAddTool] = useState(false);
  const [newToolName, setNewToolName] = useState('');

  const loadInitial = useCallback(async () => {
    try {
      const [sitesData, toolsData] = await Promise.all([
        api.getAdminSites(),
        api.getAdminTools()
      ]);
      setSites(sitesData);
      setTools(toolsData);
      if (sitesData.length > 0) {
        setSelectedSite(sitesData[0].id);
      }
    } catch (err) {
      showToast((err as Error).message || 'فشل التحميل', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (selectedSite) {
      loadInventory();
    }
  }, [selectedSite]);

  const loadInventory = async () => {
    if (!selectedSite) return;
    try {
      const data = await api.getSiteInventory(selectedSite);
      // Merge with all tools
      const inv = tools.map(t => {
        const item = data.find(d => d.toolId === t.id);
        return {
          toolId: t.id,
          toolName: t.name,
          quantity: item?.quantity || 0,
          status: item?.status || 'OK'
        };
      });
      setInventory(inv);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleUpdateInventory = async (toolId: string, quantity: number, status: string) => {
    try {
      await api.updateSiteInventory(selectedSite, toolId, { quantity, status });
      showToast('تم التحديث', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddTool = async () => {
    if (!newToolName) {
      showToast('أدخل اسم الأداة', 'error');
      return;
    }
    try {
      await api.createTool({ name: newToolName });
      showToast('تم إضافة الأداة', 'success');
      setNewToolName('');
      setShowAddTool(false);
      const toolsData = await api.getAdminTools();
      setTools(toolsData);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (isLoading) return <div className="text-center">جاري التحميل...</div>;

  return (
    <div>
      <div className="toolbar">
        <div className="filter-group">
          <span className="filter-label">اختر الموقع</span>
          <select className="filter-input" value={selectedSite} onChange={e => setSelectedSite(e.target.value)}>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => setShowAddTool(true)}>
          ➕ إضافة أداة جديدة
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>الأداة</th>
              <th>الكمية</th>
              <th>الحالة</th>
              <th>تعديل</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(item => (
              <tr key={item.toolId}>
                <td><strong>{item.toolName}</strong></td>
                <td>
                  <input
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={e => {
                      const newQty = parseInt(e.target.value) || 0;
                      setInventory(inv => inv.map(i => i.toolId === item.toolId ? { ...i, quantity: newQty } : i));
                    }}
                    style={{ width: 80, padding: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: '4px', color: 'var(--text-primary)', textAlign: 'center' }}
                  />
                </td>
                <td>
                  <select
                    value={item.status}
                    onChange={e => {
                      setInventory(inv => inv.map(i => i.toolId === item.toolId ? { ...i, status: e.target.value } : i));
                    }}
                    style={{ padding: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: '4px', color: 'var(--text-primary)' }}
                  >
                    <option value="OK">✅ سليم</option>
                    <option value="MAINTENANCE">🔧 صيانة</option>
                  </select>
                </td>
                <td>
                  <button className="action-btn" onClick={() => handleUpdateInventory(item.toolId, item.quantity, item.status)}>
                    💾 حفظ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Tool Modal */}
      {showAddTool && (
        <div className="modal-overlay" onClick={() => setShowAddTool(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">➕ إضافة أداة جديدة</h2>
            <div className="form-row">
              <label>اسم الأداة</label>
              <input value={newToolName} onChange={e => setNewToolName(e.target.value)} placeholder="مثال: مثقاب كهربائي" />
            </div>
            <div className="modal-buttons">
              <button className="btn btn-secondary" onClick={() => setShowAddTool(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleAddTool}>إضافة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================
// WORKFORCE SECTION
// =============================================
function WorkforceSection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [sites, setSites] = useState<AdminSite[]>([]);
  const [data, setData] = useState<WorkforceReportEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSite, setFilterSite] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  const loadSites = useCallback(async () => {
    try {
      const sitesData = await api.getAdminSites();
      setSites(sitesData);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const result = await api.getWorkforceReportFiltered({
        siteId: filterSite || undefined,
        dateFrom: filterDateFrom || undefined,
        dateTo: filterDateTo || undefined
      });
      setData(result);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const totals = data.reduce((acc, d) => ({
    workers: acc.workers + d.workersCount,
    craftsmen: acc.craftsmen + d.craftsmenCount
  }), { workers: 0, craftsmen: 0 });

  return (
    <div>
      <div className="toolbar">
        <div className="filter-group">
          <span className="filter-label">الموقع</span>
          <select className="filter-input" value={filterSite} onChange={e => setFilterSite(e.target.value)}>
            <option value="">الكل</option>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">من تاريخ</span>
          <input type="date" className="filter-input" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} />
        </div>
        <div className="filter-group">
          <span className="filter-label">إلى تاريخ</span>
          <input type="date" className="filter-input" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} />
        </div>
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={handleSearch}>
          🔍 بحث
        </button>
      </div>

      {data.length > 0 && (
        <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
          <div className="kpi-card" style={{ flex: 1, minWidth: 150 }}>
            <div className="kpi-value">{totals.workers}</div>
            <div className="kpi-label">إجمالي العمال</div>
          </div>
          <div className="kpi-card" style={{ flex: 1, minWidth: 150 }}>
            <div className="kpi-value">{totals.craftsmen}</div>
            <div className="kpi-label">إجمالي الصنايعية</div>
          </div>
          <div className="kpi-card" style={{ flex: 1, minWidth: 150 }}>
            <div className="kpi-value">{data.length}</div>
            <div className="kpi-label">عدد التسجيلات</div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center">جاري التحميل...</div>
      ) : data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <p className="empty-state-text">اختر الفلاتر واضغط بحث</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>الموقع</th>
                <th>العمال</th>
                <th>الصنايعية</th>
                <th>المسجّل</th>
              </tr>
            </thead>
            <tbody>
              {data.map(d => (
                <tr key={d.id}>
                  <td>{new Date(d.date).toLocaleDateString('ar-SA')}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: d.site.color || '#f59e0b' }}></span>
                      {d.site.name}
                    </div>
                  </td>
                  <td style={{ fontWeight: 'bold' }}>{d.workersCount}</td>
                  <td style={{ fontWeight: 'bold' }}>{d.craftsmenCount}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{d.creator?.username || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// =============================================
// TRANSFERS SECTION (with expandable details)
// =============================================
function TransfersSection({ showToast }: { showToast: (msg: string, type: 'success' | 'error') => void }) {
  const [sites, setSites] = useState<AdminSite[]>([]);
  const [data, setData] = useState<Transfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSite, setFilterSite] = useState('');
  const [filterFromSite, setFilterFromSite] = useState('');
  const [filterToSite, setFilterToSite] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadSites = useCallback(async () => {
    try {
      const sitesData = await api.getAdminSites();
      setSites(sitesData);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const result = await api.getTransferReportFiltered({
        siteId: filterSite || filterFromSite || filterToSite || undefined,
        status: filterStatus || undefined,
        dateFrom: filterDateFrom || undefined,
        dateTo: filterDateTo || undefined
      });
      setData(result);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ar-SA') + ' ' + d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
  };

  const getShortId = (id: string) => {
    return id.slice(0, 8).toUpperCase();
  };

  return (
    <div>
      <div className="toolbar" style={{ flexWrap: 'wrap' }}>
        <div className="filter-group">
          <span className="filter-label">من موقع</span>
          <select className="filter-input" value={filterFromSite} onChange={e => setFilterFromSite(e.target.value)}>
            <option value="">الكل</option>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">إلى موقع</span>
          <select className="filter-input" value={filterToSite} onChange={e => setFilterToSite(e.target.value)}>
            <option value="">الكل</option>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">الحالة</span>
          <select className="filter-input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">الكل</option>
            <option value="PENDING">⏳ قيد الانتظار</option>
            <option value="RECEIVED">✅ مستلم</option>
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">من تاريخ</span>
          <input type="date" className="filter-input" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} />
        </div>
        <div className="filter-group">
          <span className="filter-label">إلى تاريخ</span>
          <input type="date" className="filter-input" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} />
        </div>
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={handleSearch}>
          🔍 بحث
        </button>
      </div>

      {/* Results Count */}
      {data.length > 0 && (
        <div style={{ marginBottom: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>
          عدد النتائج: <strong style={{ color: 'var(--accent-primary)' }}>{data.length}</strong> تحويل
        </div>
      )}

      {isLoading ? (
        <div className="text-center">جاري التحميل...</div>
      ) : data.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔄</div>
          <p className="empty-state-text">اختر الفلاتر واضغط بحث</p>
        </div>
      ) : (
        <div>
          {data.map(t => (
            <div key={t.id} className="transfer-card">
              {/* Transfer Header (clickable) */}
              <div
                className="transfer-header"
                onClick={() => toggleExpand(t.id)}
              >
                <div className="transfer-info">
                  <div className="transfer-id">رقم التحويل: #{getShortId(t.id)}</div>
                  <div className="transfer-sites">
                    {t.fromSite?.name || '—'} ← {t.toSite?.name || '—'}
                  </div>
                  <div className="transfer-meta">
                    <span>📅 {formatDateTime(t.createdAt)}</span>
                    <span>👤 {t.creator?.username || '-'}</span>
                    <span>📦 {t.items.length} أداة</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                  <span className={`status-badge ${t.status === 'RECEIVED' ? 'status-active' : 'status-pending'}`}>
                    {t.status === 'RECEIVED' ? '✅ مستلم' : '⏳ انتظار'}
                  </span>
                  <span
                    className={`expand-icon ${expandedId === t.id ? 'expanded' : ''}`}
                    style={{ fontSize: '1.5rem' }}
                  >
                    ▶
                  </span>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === t.id && (
                <div className="transfer-items">
                  {/* Transfer Details Grid */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 'var(--space-md)',
                    marginBottom: 'var(--space-lg)',
                    padding: 'var(--space-md)',
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>رقم التحويل</div>
                      <div style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>#{getShortId(t.id)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>تاريخ الإنشاء</div>
                      <div>{formatDateTime(t.createdAt)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>أنشأه</div>
                      <div>{t.creator?.username || '-'}</div>
                    </div>
                    {t.status === 'RECEIVED' && t.receivedAt && (
                      <>
                        <div>
                          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>تاريخ الاستلام</div>
                          <div>{formatDateTime(t.receivedAt)}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>استلمه</div>
                          <div>{t.receiver?.username || '-'}</div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Items List */}
                  <div style={{
                    fontSize: 'var(--text-lg)',
                    fontWeight: 'bold',
                    marginBottom: 'var(--space-sm)',
                    color: 'var(--text-primary)'
                  }}>
                    🔧 الأدوات المنقولة ({t.items.length})
                  </div>

                  {t.items.map((item, idx) => (
                    <div key={idx} className="transfer-item">
                      <span className="transfer-tool-name">{item.tool?.name || 'أداة غير معروفة'}</span>
                      <span className="transfer-qty">{item.quantity} قطعة</span>
                    </div>
                  ))}

                  {/* Total */}
                  <div style={{
                    marginTop: 'var(--space-md)',
                    paddingTop: 'var(--space-md)',
                    borderTop: '2px solid var(--border-primary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 'bold'
                  }}>
                    <span>الإجمالي</span>
                    <span style={{ color: 'var(--accent-primary)' }}>
                      {t.items.reduce((sum, i) => sum + i.quantity, 0)} قطعة
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

