import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user (PIN: 1234)
  const adminPinHash = await bcrypt.hash('1234', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      pinHash: adminPinHash,
      role: 'ADMIN',
    },
  });
  console.log('Created admin user:', admin.username);

  // Create site manager (PIN: 0000)
  const manager1PinHash = await bcrypt.hash('0000', 10);
  const manager1 = await prisma.user.upsert({
    where: { username: 'manager1' },
    update: {},
    create: {
      username: 'manager1',
      pinHash: manager1PinHash,
      role: 'SITE_MANAGER',
    },
  });
  console.log('Created manager user:', manager1.username);

  // Create another site manager (PIN: 1111)
  const manager2PinHash = await bcrypt.hash('1111', 10);
  const manager2 = await prisma.user.upsert({
    where: { username: 'manager2' },
    update: {},
    create: {
      username: 'manager2',
      pinHash: manager2PinHash,
      role: 'SITE_MANAGER',
    },
  });
  console.log('Created manager user:', manager2.username);

  // Create sites with Arabic names
  const site1 = await prisma.site.create({
    data: { name: 'موقع الرياض', color: '#f59e0b' },
  });
  const site2 = await prisma.site.create({
    data: { name: 'موقع جدة', color: '#10b981' },
  });
  const site3 = await prisma.site.create({
    data: { name: 'موقع الدمام', color: '#3b82f6' },
  });
  console.log('Created 3 sites');

  // Assign sites to users - Admin gets all sites
  await prisma.userSite.createMany({
    data: [
      { userId: admin.id, siteId: site1.id },
      { userId: admin.id, siteId: site2.id },
      { userId: admin.id, siteId: site3.id },
      { userId: manager1.id, siteId: site1.id },
      { userId: manager1.id, siteId: site2.id },
      { userId: manager2.id, siteId: site2.id },
      { userId: manager2.id, siteId: site3.id },
    ],
  });
  console.log('Assigned sites to users');

  // Create tools with Arabic names
  const tools = await Promise.all([
    prisma.tool.create({ data: { name: 'دريل كهربائي', hasQr: true } }),
    prisma.tool.create({ data: { name: 'دريل لاسلكي', hasQr: true } }),
    prisma.tool.create({ data: { name: 'منشار كهربائي', hasQr: true } }),
    prisma.tool.create({ data: { name: 'مطرقة كبيرة', hasQr: false } }),
    prisma.tool.create({ data: { name: 'مطرقة صغيرة', hasQr: false } }),
    prisma.tool.create({ data: { name: 'مفتاح ربط', hasQr: false } }),
    prisma.tool.create({ data: { name: 'سلم ألمنيوم 3م', hasQr: true } }),
    prisma.tool.create({ data: { name: 'سلم ألمنيوم 5م', hasQr: true } }),
    prisma.tool.create({ data: { name: 'مولد كهربائي', hasQr: true } }),
    prisma.tool.create({ data: { name: 'خلاطة خرسانة', hasQr: true } }),
  ]);
  console.log('Created', tools.length, 'tools');

  // Add stock to sites
  await prisma.siteTool.createMany({
    data: [
      { siteId: site1.id, toolId: tools[0].id, quantity: 5, status: 'OK' },
      { siteId: site1.id, toolId: tools[1].id, quantity: 3, status: 'OK' },
      { siteId: site1.id, toolId: tools[3].id, quantity: 10, status: 'OK' },
      { siteId: site1.id, toolId: tools[6].id, quantity: 2, status: 'OK' },
      { siteId: site1.id, toolId: tools[8].id, quantity: 1, status: 'MAINTENANCE' },
      { siteId: site2.id, toolId: tools[0].id, quantity: 3, status: 'OK' },
      { siteId: site2.id, toolId: tools[2].id, quantity: 2, status: 'OK' },
      { siteId: site2.id, toolId: tools[4].id, quantity: 8, status: 'OK' },
      { siteId: site2.id, toolId: tools[7].id, quantity: 3, status: 'OK' },
      { siteId: site2.id, toolId: tools[9].id, quantity: 1, status: 'OK' },
      { siteId: site3.id, toolId: tools[1].id, quantity: 4, status: 'OK' },
      { siteId: site3.id, toolId: tools[5].id, quantity: 6, status: 'OK' },
    ],
  });
  console.log('Added tool stock to sites');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
