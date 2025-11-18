import { storage } from './storage';
import { hashPassword } from './auth';

async function seed() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create admin user
    console.log('Creating admin user...');
    const adminExists = await storage.getUserByUsername('admin');
    if (!adminExists) {
      await storage.createUser({
        username: 'admin',
        password: await hashPassword('admin123'),
        name: 'مدير النظام',
        role: 'admin',
        isActive: true,
      });
      console.log('✅ Admin user created (username: admin, password: admin123)');
    } else {
      console.log('⏭️  Admin user already exists');
    }

    // Create accountant user
    console.log('Creating accountant user...');
    const accountantExists = await storage.getUserByUsername('accountant');
    if (!accountantExists) {
      await storage.createUser({
        username: 'accountant',
        password: await hashPassword('acc123'),
        name: 'المحاسب',
        role: 'accountant',
        isActive: true,
      });
      console.log('✅ Accountant user created (username: accountant, password: acc123)');
    } else {
      console.log('⏭️  Accountant user already exists');
    }

    // Create viewer user
    console.log('Creating viewer user...');
    const viewerExists = await storage.getUserByUsername('viewer');
    if (!viewerExists) {
      await storage.createUser({
        username: 'viewer',
        password: await hashPassword('viewer123'),
        name: 'المشاهد',
        role: 'viewer',
        isActive: true,
      });
      console.log('✅ Viewer user created (username: viewer, password: viewer123)');
    } else {
      console.log('⏭️  Viewer user already exists');
    }

    // Create sample customers
    console.log('Creating sample customers...');
    const customers = await storage.getCustomers(10, 0);
    if (customers.length === 0) {
      await storage.createCustomer({
        name: 'شركة الخليج للتجارة',
        type: 'export',
        phone: '0501234567',
        email: 'gulf@example.com',
        address: 'الرياض، المملكة العربية السعودية',
        openingBalance: '50000',
        balanceType: 'debit',
        isActive: true,
      });

      await storage.createCustomer({
        name: 'مؤسسة النور للاستيراد',
        type: 'import',
        phone: '0507654321',
        email: 'noor@example.com',
        address: 'جدة، المملكة العربية السعودية',
        openingBalance: '30000',
        balanceType: 'credit',
        isActive: true,
      });

      await storage.createCustomer({
        name: 'شركة الأمان للترانزيت',
        type: 'transit',
        phone: '0509876543',
        email: 'amaan@example.com',
        address: 'الدمام، المملكة العربية السعودية',
        openingBalance: '0',
        balanceType: 'debit',
        isActive: true,
      });

      console.log('✅ Sample customers created');
    } else {
      console.log('⏭️  Customers already exist');
    }

    // Create sample shipping agents
    console.log('Creating sample shipping agents...');
    const agents = await storage.getShippingAgents();
    if (agents.length === 0) {
      const agent1 = await storage.createShippingAgent({
        name: 'وكالة البحر الأحمر الملاحية',
        phone: '0501111111',
        email: 'redsea@example.com',
        isActive: true,
      });

      const agent2 = await storage.createShippingAgent({
        name: 'وكالة الخليج العربي للشحن',
        phone: '0502222222',
        email: 'gulfship@example.com',
        isActive: true,
      });

      // Create sample vessels
      await storage.createVessel({
        name: 'السفينة السعيدة',
        agentId: agent1.id,
        isActive: true,
      });

      await storage.createVessel({
        name: 'العبارة السريعة',
        agentId: agent2.id,
        isActive: true,
      });

      console.log('✅ Sample shipping agents and vessels created');
    } else {
      console.log('⏭️  Shipping agents already exist');
    }

    // Create treasury
    console.log('Creating treasury...');
    const existingTreasury = await storage.getTreasury();
    if (!existingTreasury) {
      await storage.createTreasury({
        openingBalance: '100000',
      });
      console.log('✅ Treasury created with opening balance 100,000 SAR');
    } else {
      console.log('⏭️  Treasury already exists');
    }

    // Create sample bank accounts
    console.log('Creating sample bank accounts...');
    const bankAccounts = await storage.getBankAccounts();
    if (bankAccounts.length === 0) {
      await storage.createBankAccount({
        bankName: 'البنك الأهلي السعودي',
        accountNumber: '1234567890',
        openingBalance: '500000',
        isActive: true,
      });

      await storage.createBankAccount({
        bankName: 'مصرف الراجحي',
        accountNumber: '0987654321',
        openingBalance: '300000',
        isActive: true,
      });

      console.log('✅ Sample bank accounts created');
    } else {
      console.log('⏭️  Bank accounts already exist');
    }

    // Create sample employees
    console.log('Creating sample employees...');
    const employees = await storage.getEmployees();
    if (employees.length === 0) {
      await storage.createEmployee({
        name: 'أحمد محمد علي',
        idNumber: '1234567890',
        phone: '0503333333',
        email: 'ahmed@example.com',
        position: 'محاسب',
        hireDate: new Date('2023-01-01'),
        baseSalary: '8000',
        allowances: '1000',
        deductions: '500',
        isActive: true,
      });

      await storage.createEmployee({
        name: 'فاطمة عبدالله',
        idNumber: '0987654321',
        phone: '0504444444',
        email: 'fatima@example.com',
        position: 'موظفة استقبال',
        hireDate: new Date('2023-03-15'),
        baseSalary: '6000',
        allowances: '500',
        deductions: '300',
        isActive: true,
      });

      await storage.createEmployee({
        name: 'خالد سعيد',
        idNumber: '5555555555',
        phone: '0505555555',
        email: 'khaled@example.com',
        position: 'موظف جمارك',
        hireDate: new Date('2023-06-01'),
        baseSalary: '7000',
        allowances: '800',
        deductions: '400',
        isActive: true,
      });

      console.log('✅ Sample employees created');
    } else {
      console.log('⏭️  Employees already exist');
    }

    console.log('✨ Database seeding completed successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Admin:      username: admin      password: admin123');
    console.log('   Accountant: username: accountant password: acc123');
    console.log('   Viewer:     username: viewer     password: viewer123');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

seed()
  .then(() => {
    console.log('✅ Seed script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed script failed:', error);
    process.exit(1);
  });
