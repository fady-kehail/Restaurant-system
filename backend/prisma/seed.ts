import { PrismaClient, Role, TableStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  if (process.env.DEMO_MODE !== 'true') {
    console.log('DEMO_MODE is not enabled. Skipping seed.');
    return;
  }

  console.log('🌱 Seeding database with demo data...');

  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.table.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleared existing data');

  // Hash password
  const hashedPassword = await bcrypt.hash('Demo123!', 12);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@demo.com',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const waiter = await prisma.user.create({
    data: {
      name: 'John Waiter',
      email: 'waiter@demo.com',
      password: hashedPassword,
      role: Role.WAITER,
    },
  });

  await prisma.user.create({
    data: {
      name: 'Kitchen Staff',
      email: 'kitchen@demo.com',
      password: hashedPassword,
      role: Role.KITCHEN,
    },
  });

  console.log('👥 Created users');

  // Create Categories
  const burgers = await prisma.category.create({ data: { name: 'Burgers' } });
  const drinks = await prisma.category.create({ data: { name: 'Drinks' } });
  const desserts = await prisma.category.create({ data: { name: 'Desserts' } });
  const starters = await prisma.category.create({ data: { name: 'Starters' } });
  const mains = await prisma.category.create({ data: { name: 'Main Course' } });
  const sides = await prisma.category.create({ data: { name: 'Sides' } });

  console.log('🗂️  Created categories');

  // Create Tables
  for (let i = 1; i <= 10; i++) {
    await prisma.table.create({
      data: {
        number: i,
        capacity: i <= 4 ? 2 : i <= 7 ? 4 : 6,
        status: i === 3 ? TableStatus.OCCUPIED : i === 5 ? TableStatus.RESERVED : TableStatus.AVAILABLE,
      },
    });
  }

  console.log('🪑 Created tables');

  // Create Menu Items
  const menuItems = [
    // Burgers
    { name: 'Classic Beef Burger', price: 12.99, categoryId: burgers.id, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400' },
    { name: 'Double Smash Burger', price: 16.99, categoryId: burgers.id, imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400' },
    { name: 'Crispy Chicken Burger', price: 13.99, categoryId: burgers.id, imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400' },
    { name: 'Veggie Burger', price: 11.99, categoryId: burgers.id, imageUrl: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400' },
    // Drinks
    { name: 'Fresh Lemonade', price: 4.99, categoryId: drinks.id, imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400' },
    { name: 'Iced Coffee', price: 5.99, categoryId: drinks.id, imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400' },
    { name: 'Mango Smoothie', price: 6.99, categoryId: drinks.id, imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400' },
    { name: 'Sparkling Water', price: 2.99, categoryId: drinks.id, imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400' },
    // Desserts
    { name: 'Chocolate Lava Cake', price: 8.99, categoryId: desserts.id, imageUrl: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400' },
    { name: 'NY Cheesecake', price: 7.99, categoryId: desserts.id, imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400' },
    { name: 'Ice Cream Sundae', price: 6.99, categoryId: desserts.id, imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400' },
    // Starters
    { name: 'Garlic Bread', price: 4.99, categoryId: starters.id, imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400' },
    { name: 'Caesar Salad', price: 9.99, categoryId: starters.id, imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400' },
    { name: 'Chicken Wings', price: 12.99, categoryId: starters.id, imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400' },
    // Mains
    { name: 'Grilled Salmon', price: 22.99, categoryId: mains.id, imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400' },
    { name: 'Ribeye Steak', price: 32.99, categoryId: mains.id, imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=400' },
    { name: 'Pasta Carbonara', price: 15.99, categoryId: mains.id, imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400' },
    // Sides
    { name: 'French Fries', price: 3.99, categoryId: sides.id, imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400' },
    { name: 'Onion Rings', price: 4.99, categoryId: sides.id, imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=400' },
    { name: 'Coleslaw', price: 2.99, categoryId: sides.id, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400' },
  ];

  const createdItems = await prisma.menuItem.createMany({ data: menuItems });
  console.log(`🍔 Created ${createdItems.count} menu items`);

  // Create a sample order
  const table3 = await prisma.table.findFirst({ where: { number: 3 } });
  const classicBurger = await prisma.menuItem.findFirst({ where: { name: 'Classic Beef Burger' } });
  const fries = await prisma.menuItem.findFirst({ where: { name: 'French Fries' } });
  const lemonade = await prisma.menuItem.findFirst({ where: { name: 'Fresh Lemonade' } });

  if (table3 && classicBurger && fries && lemonade) {
    await prisma.order.create({
      data: {
        tableId: table3.id,
        waiterId: waiter.id,
        status: 'IN_PROGRESS',
        totalPrice: classicBurger.price + fries.price + lemonade.price,
        orderItems: {
          create: [
            { menuItemId: classicBurger.id, quantity: 1, price: classicBurger.price, status: 'PREPARING' },
            { menuItemId: fries.id, quantity: 1, price: fries.price, status: 'READY' },
            { menuItemId: lemonade.id, quantity: 1, price: lemonade.price, status: 'PENDING' },
          ],
        },
      },
    });
    console.log('📋 Created sample order');
  }

  console.log('\n✅ Seed completed successfully!');
  console.log('\n📧 Demo Credentials:');
  console.log('   Admin:   admin@demo.com   / Demo123!');
  console.log('   Waiter:  waiter@demo.com  / Demo123!');
  console.log('   Kitchen: kitchen@demo.com / Demo123!');
  console.log(`\n🆔 Admin ID: ${admin.id}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
