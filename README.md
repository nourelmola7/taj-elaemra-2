# نظام إدارة مواقع البناء
# Construction Site Management PWA

نظام ويب متكامل لإدارة العمالة والعدد في مواقع البناء

## المميزات الرئيسية

### للمديرين (مدير الموقع)
- تسجيل دخول بسيط (اسم مستخدم + رمز PIN من 4 أرقام)
- اختيار الموقع قبل الوصول لأي شاشة
- تسجيل العمالة اليومية (عمال + صنايعية)
- عرض عدة الموقع
- إرسال واستلام العدة بين المواقع

### للإدارة
- لوحة تحكم شاملة
- تقارير العمالة اليومية لكل موقع
- متابعة المخزون والعدة
- سجل التحويلات

## التقنيات المستخدمة

### Backend
- Node.js + Express (TypeScript)
- PostgreSQL Database
- Prisma ORM
- HttpOnly Session Cookies

### Frontend
- Next.js 15 (TypeScript)
- Vanilla CSS (RTL Support)
- PWA Ready
- Mobile-First Design

## البدء السريع

### 1. تشغيل قاعدة البيانات
docker-compose up -d

### 2. إعداد Backend
cd backend
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev

### 3. إعداد Frontend
cd frontend
npm install
npm run dev

## حسابات الاختبار

| اسم المستخدم | PIN  | الدور |
|--------------|------|-------|
| admin        | 1234 | مدير عام |
| manager1     | 0000 | مدير موقع |
| manager2     | 1111 | مدير موقع |

## الأمان

- جلسات HttpOnly (ليس JWT في localStorage)
- Rate Limiting على محاولات الدخول
- قفل الحساب بعد 5 محاولات فاشلة
- التحقق من صلاحية الوصول للمواقع
- تشفير رموز PIN

## API Endpoints

### Authentication
- POST /api/auth/login - تسجيل الدخول
- POST /api/auth/logout - تسجيل الخروج
- GET /api/auth/me - معلومات المستخدم
- POST /api/auth/set-site - تحديد الموقع

### Sites
- GET /api/sites - قائمة المواقع

### Workforce
- GET /api/workforce/today?siteId= - تسجيل اليوم
- POST /api/workforce - تسجيل جديد
- PUT /api/workforce/:id - تعديل التسجيل

### Tools
- GET /api/tools - قائمة الأدوات
- GET /api/tools/stock?siteId= - مخزون الموقع

### Transfers
- GET /api/transfers/incoming?siteId= - التحويلات الواردة
- POST /api/transfers - إنشاء تحويل
- POST /api/transfers/:id/receive - استلام تحويل

### Dashboard (Admin only)
- GET /api/dashboard/kpis - المؤشرات
- GET /api/dashboard/workforce - تقرير العمالة
- GET /api/dashboard/stock - تقرير المخزون
- GET /api/dashboard/transfers - سجل التحويلات
