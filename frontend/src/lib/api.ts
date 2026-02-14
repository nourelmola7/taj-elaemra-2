// API Client for backend communication

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiError {
  error: string;
}

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = API_BASE + endpoint;

    const config: RequestInit = {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData: ApiError = await response.json().catch(() => ({
        error: 'حدث خطأ غير متوقع',
      }));
      throw new Error(errorData.error || 'فشل الطلب');
    }

    return response.json();
  }

  // Auth
  async login(username: string, pin: string) {
    return this.request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, pin }),
    });
  }

  async logout() {
    return this.request<{ success: boolean }>('/auth/logout', { method: 'POST' });
  }

  async getMe() {
    return this.request<{ user: User; activeSiteId?: string }>('/auth/me');
  }

  async setSite(siteId: string) {
    return this.request<{ success: boolean }>('/auth/set-site', {
      method: 'POST',
      body: JSON.stringify({ siteId }),
    });
  }

  // Sites
  async getSites() {
    return this.request<SiteWithStatus[]>('/sites');
  }

  // Workforce
  async getWorkforceToday(siteId: string) {
    return this.request<WorkforceEntry | null>('/workforce/today?siteId=' + siteId);
  }

  async saveWorkforce(data: { siteId: string; workersCount: number; craftsmenCount: number }) {
    return this.request<WorkforceEntry>('/workforce', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWorkforce(id: string, data: { workersCount?: number; craftsmenCount?: number }) {
    return this.request<WorkforceEntry>('/workforce/' + id, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Tools
  async getStock(siteId: string) {
    return this.request<SiteToolItem[]>('/tools/stock?siteId=' + siteId);
  }

  async getTools() {
    return this.request<Tool[]>('/tools');
  }

  // Transfers
  async getIncomingTransfers(siteId: string) {
    return this.request<Transfer[]>('/transfers/incoming?siteId=' + siteId);
  }

  async createTransfer(data: { fromSiteId: string; toSiteId: string; items: { toolId: string; quantity: number }[] }) {
    return this.request<Transfer>('/transfers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async receiveTransfer(id: string) {
    return this.request<{ message: string; transfer: Transfer }>('/transfers/' + id + '/receive', {
      method: 'POST',
    });
  }

  // Dashboard
  async getKPIs() {
    return this.request<DashboardKPIs>('/dashboard/kpis');
  }

  async getWorkforceReport() {
    return this.request<WorkforceReportEntry[]>('/dashboard/workforce');
  }

  async getStockReport() {
    return this.request<SiteStockReport[]>('/dashboard/stock');
  }

  async getTransferHistory() {
    return this.request<Transfer[]>('/dashboard/transfers');
  }

  // ========================================
  // ADMIN ENDPOINTS
  // ========================================

  // Users Management
  async getUsers() {
    return this.request<AdminUser[]>('/admin/users');
  }

  async createUser(data: { username: string; pin: string; role?: string }) {
    return this.request<AdminUser>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: string, data: { isActive?: boolean; newPin?: string; unlockAccount?: boolean }) {
    return this.request<AdminUser>('/admin/users/' + id, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string) {
    return this.request<{ success: boolean; message: string }>('/admin/users/' + id, {
      method: 'DELETE',
    });
  }

  async getUserSites(userId: string) {
    return this.request<Site[]>('/admin/users/' + userId + '/sites');
  }

  async assignUserSites(userId: string, siteIds: string[]) {
    return this.request<{ success: boolean }>('/admin/users/' + userId + '/sites', {
      method: 'PUT',
      body: JSON.stringify({ siteIds }),
    });
  }

  // Sites Management
  async getAdminSites() {
    return this.request<AdminSite[]>('/admin/sites');
  }

  async createSite(data: { name: string; color?: string }) {
    return this.request<Site>('/admin/sites', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSite(id: string, data: { name?: string; color?: string; isActive?: boolean }) {
    return this.request<Site>('/admin/sites/' + id, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Tools Management
  async getAdminTools() {
    return this.request<AdminTool[]>('/admin/tools');
  }

  async createTool(data: { name: string; hasQr?: boolean }) {
    return this.request<Tool>('/admin/tools', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTool(id: string, data: { name?: string; hasQr?: boolean; isActive?: boolean }) {
    return this.request<Tool>('/admin/tools/' + id, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Inventory Management
  async getSiteInventory(siteId: string) {
    return this.request<SiteToolItem[]>('/admin/sites/' + siteId + '/inventory');
  }

  async updateSiteInventory(siteId: string, toolId: string, data: { quantity?: number; status?: string }) {
    return this.request<SiteToolItem>('/admin/sites/' + siteId + '/inventory/' + toolId, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Reports
  async getWorkforceReportFiltered(filters: { siteId?: string; date?: string; dateFrom?: string; dateTo?: string }) {
    const params = new URLSearchParams();
    if (filters.siteId) params.append('siteId', filters.siteId);
    if (filters.date) params.append('date', filters.date);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    return this.request<WorkforceReportEntry[]>('/admin/reports/workforce?' + params.toString());
  }

  async getTransferReportFiltered(filters: { siteId?: string; status?: string; dateFrom?: string; dateTo?: string }) {
    const params = new URLSearchParams();
    if (filters.siteId) params.append('siteId', filters.siteId);
    if (filters.status) params.append('status', filters.status);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    return this.request<Transfer[]>('/admin/reports/transfers?' + params.toString());
  }
}

export const api = new ApiClient();

// Types
export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'SITE_MANAGER';
}

export interface AdminUser extends User {
  isActive: boolean;
  failedAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
  updatedAt: string;
  sites: { site: Site }[];
  _count: {
    workforceEntries: number;
    createdTransfers: number;
  };
}

export interface Site {
  id: string;
  name: string;
  color?: string;
  isActive?: boolean;
}

export interface AdminSite extends Site {
  isActive: boolean;
  createdAt: string;
  users: { user: { id: string; username: string } }[];
  _count: {
    workforceEntries: number;
    siteTools: number;
    outgoingTransfers: number;
    incomingTransfers: number;
  };
}

export interface SiteWithStatus extends Site {
  hasWorkforceToday: boolean;
}

export interface WorkforceEntry {
  id: string;
  siteId: string;
  date: string;
  workersCount: number;
  craftsmenCount: number;
}

export interface Tool {
  id: string;
  name: string;
  hasQr: boolean;
  isActive?: boolean;
}

export interface AdminTool extends Tool {
  isActive: boolean;
  siteTools: {
    siteId: string;
    quantity: number;
    status: string;
    site: Site;
  }[];
}

export interface SiteToolItem {
  siteId: string;
  toolId: string;
  quantity: number;
  status: string;
  tool: Tool;
}

export interface Transfer {
  id: string;
  fromSiteId: string;
  toSiteId: string;
  status: 'PENDING' | 'RECEIVED';
  createdAt: string;
  receivedAt?: string;
  fromSite?: Site;
  toSite?: Site;
  items: TransferItem[];
  creator?: { username: string };
  receiver?: { username: string };
}

export interface TransferItem {
  id: string;
  toolId: string;
  quantity: number;
  tool?: Tool;
}

export interface DashboardKPIs {
  activeSites: number;
  todayWorkers: number;
  todayCraftsmen: number;
  sitesWithWorkforce: number;
  sitesWithoutWorkforce: number;
  recentTransfers: number;
  pendingTransfers: number;
}

export interface WorkforceReportEntry extends WorkforceEntry {
  site: { id: string; name: string; color?: string };
  creator?: { id: string; username: string };
}

export interface SiteStockReport {
  site: { id: string; name: string };
  items: { tool: Tool; quantity: number; status: string }[];
}

