(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "api",
    ()=>api
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
// API Client for backend communication
const API_BASE = ("TURBOPACK compile-time value", "http://localhost:3001/api") || 'http://localhost:3001/api';
class ApiClient {
    async request(endpoint, options = {}) {
        const url = API_BASE + endpoint;
        const config = {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };
        const response = await fetch(url, config);
        if (!response.ok) {
            const errorData = await response.json().catch(()=>({
                    error: 'حدث خطأ غير متوقع'
                }));
            throw new Error(errorData.error || 'فشل الطلب');
        }
        return response.json();
    }
    // Auth
    async login(username, pin) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                username,
                pin
            })
        });
    }
    async logout() {
        return this.request('/auth/logout', {
            method: 'POST'
        });
    }
    async getMe() {
        return this.request('/auth/me');
    }
    async setSite(siteId) {
        return this.request('/auth/set-site', {
            method: 'POST',
            body: JSON.stringify({
                siteId
            })
        });
    }
    // Sites
    async getSites() {
        return this.request('/sites');
    }
    // Workforce
    async getWorkforceToday(siteId) {
        return this.request('/workforce/today?siteId=' + siteId);
    }
    async saveWorkforce(data) {
        return this.request('/workforce', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateWorkforce(id, data) {
        return this.request('/workforce/' + id, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    // Tools
    async getStock(siteId) {
        return this.request('/tools/stock?siteId=' + siteId);
    }
    async getTools() {
        return this.request('/tools');
    }
    // Transfers
    async getIncomingTransfers(siteId) {
        return this.request('/transfers/incoming?siteId=' + siteId);
    }
    async createTransfer(data) {
        return this.request('/transfers', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async receiveTransfer(id) {
        return this.request('/transfers/' + id + '/receive', {
            method: 'POST'
        });
    }
    // Dashboard
    async getKPIs() {
        return this.request('/dashboard/kpis');
    }
    async getWorkforceReport() {
        return this.request('/dashboard/workforce');
    }
    async getStockReport() {
        return this.request('/dashboard/stock');
    }
    async getTransferHistory() {
        return this.request('/dashboard/transfers');
    }
    // ========================================
    // ADMIN ENDPOINTS
    // ========================================
    // Users Management
    async getUsers() {
        return this.request('/admin/users');
    }
    async createUser(data) {
        return this.request('/admin/users', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateUser(id, data) {
        return this.request('/admin/users/' + id, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async deleteUser(id) {
        return this.request('/admin/users/' + id, {
            method: 'DELETE'
        });
    }
    async getUserSites(userId) {
        return this.request('/admin/users/' + userId + '/sites');
    }
    async assignUserSites(userId, siteIds) {
        return this.request('/admin/users/' + userId + '/sites', {
            method: 'PUT',
            body: JSON.stringify({
                siteIds
            })
        });
    }
    // Sites Management
    async getAdminSites() {
        return this.request('/admin/sites');
    }
    async createSite(data) {
        return this.request('/admin/sites', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateSite(id, data) {
        return this.request('/admin/sites/' + id, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    // Tools Management
    async getAdminTools() {
        return this.request('/admin/tools');
    }
    async createTool(data) {
        return this.request('/admin/tools', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTool(id, data) {
        return this.request('/admin/tools/' + id, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    // Inventory Management
    async getSiteInventory(siteId) {
        return this.request('/admin/sites/' + siteId + '/inventory');
    }
    async updateSiteInventory(siteId, toolId, data) {
        return this.request('/admin/sites/' + siteId + '/inventory/' + toolId, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    // Reports
    async getWorkforceReportFiltered(filters) {
        const params = new URLSearchParams();
        if (filters.siteId) params.append('siteId', filters.siteId);
        if (filters.date) params.append('date', filters.date);
        if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
        if (filters.dateTo) params.append('dateTo', filters.dateTo);
        return this.request('/admin/reports/workforce?' + params.toString());
    }
    async getTransferReportFiltered(filters) {
        const params = new URLSearchParams();
        if (filters.siteId) params.append('siteId', filters.siteId);
        if (filters.status) params.append('status', filters.status);
        if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
        if (filters.dateTo) params.append('dateTo', filters.dateTo);
        return this.request('/admin/reports/transfers?' + params.toString());
    }
}
const api = new ApiClient();
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/contexts/AuthContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeSite, setActiveSite] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [sites, setSites] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const refreshSites = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[refreshSites]": async ()=>{
            try {
                const siteList = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getSites();
                setSites(siteList);
                return siteList;
            } catch  {
                return [];
            }
        }
    }["AuthProvider.useCallback[refreshSites]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            const checkAuth = {
                "AuthProvider.useEffect.checkAuth": async ()=>{
                    try {
                        const { user: userData, activeSiteId } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getMe();
                        setUser(userData);
                        const siteList = await refreshSites();
                        if (activeSiteId) {
                            const site = siteList.find({
                                "AuthProvider.useEffect.checkAuth.site": (s)=>s.id === activeSiteId
                            }["AuthProvider.useEffect.checkAuth.site"]);
                            if (site) setActiveSite(site);
                        }
                    } catch  {
                        setUser(null);
                    } finally{
                        setIsLoading(false);
                    }
                }
            }["AuthProvider.useEffect.checkAuth"];
            checkAuth();
        }
    }["AuthProvider.useEffect"], [
        refreshSites
    ]);
    const login = async (username, pin)=>{
        const { user: userData } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].login(username, pin);
        setUser(userData);
        await refreshSites();
        setActiveSite(null);
    };
    const logout = async ()=>{
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].logout();
        } finally{
            setUser(null);
            setActiveSite(null);
            setSites([]);
        }
    };
    const selectSite = async (site)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].setSite(site.id);
        setActiveSite(site);
    };
    const clearSite = ()=>{
        setActiveSite(null);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            activeSite,
            sites,
            isLoading,
            isAuthenticated: !!user,
            login,
            logout,
            selectSite,
            clearSite,
            refreshSites
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/contexts/AuthContext.tsx",
        lineNumber: 86,
        columnNumber: 5
    }, this);
}
_s(AuthProvider, "QtvIqg3qDt0hRnXWjkJY59NmAUk=");
_c = AuthProvider;
function useAuth() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_62d0d01d._.js.map