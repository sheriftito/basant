import { db } from './db';
import { eq, and, desc, gte, lte, sql } from 'drizzle-orm';
import * as schema from '@shared/schema';
import type {
  User, InsertUser,
  Customer, InsertCustomer,
  ShippingAgent, InsertShippingAgent,
  Vessel, InsertVessel,
  Invoice, InsertInvoice,
  InvoiceItem, InsertInvoiceItem,
  Voucher, InsertVoucher,
  BankAccount, InsertBankAccount,
  Treasury, InsertTreasury,
  Employee, InsertEmployee,
  Payroll, InsertPayroll,
  PayrollItem, InsertPayrollItem,
  Ledger, InsertLedger,
  CompanySettings, InsertCompanySettings,
} from '@shared/schema';

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  
  // Customers
  getCustomers(limit?: number, offset?: number): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;
  
  // Shipping Agents
  getShippingAgents(): Promise<ShippingAgent[]>;
  getShippingAgent(id: string): Promise<ShippingAgent | undefined>;
  createShippingAgent(agent: InsertShippingAgent): Promise<ShippingAgent>;
  updateShippingAgent(id: string, updates: Partial<InsertShippingAgent>): Promise<ShippingAgent>;
  
  // Vessels
  getVessels(agentId?: string): Promise<Vessel[]>;
  getVessel(id: string): Promise<Vessel | undefined>;
  createVessel(vessel: InsertVessel): Promise<Vessel>;
  
  // Invoices
  getInvoices(type?: string, limit?: number, offset?: number): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoiceWithItems(id: string): Promise<{ invoice: Invoice; items: InvoiceItem[] } | undefined>;
  createInvoice(invoice: InsertInvoice, items: InsertInvoiceItem[]): Promise<Invoice>;
  updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;
  generateInvoiceNumber(type: string, year: number): Promise<string>;
  
  // Vouchers
  getVouchers(type?: string, limit?: number, offset?: number): Promise<Voucher[]>;
  getVoucher(id: string): Promise<Voucher | undefined>;
  createVoucher(voucher: InsertVoucher): Promise<Voucher>;
  updateVoucher(id: string, updates: Partial<InsertVoucher>): Promise<Voucher>;
  deleteVoucher(id: string): Promise<void>;
  generateVoucherNumber(type: string, year: number): Promise<string>;
  
  // Bank Accounts
  getBankAccounts(): Promise<BankAccount[]>;
  getBankAccount(id: string): Promise<BankAccount | undefined>;
  createBankAccount(account: InsertBankAccount): Promise<BankAccount>;
  updateBankAccount(id: string, updates: Partial<InsertBankAccount>): Promise<BankAccount>;
  
  // Treasury
  getTreasury(): Promise<Treasury | undefined>;
  createTreasury(treasury: InsertTreasury): Promise<Treasury>;
  updateTreasury(id: string, updates: Partial<InsertTreasury>): Promise<Treasury>;
  
  // Employees
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee>;
  deleteEmployee(id: string): Promise<void>;
  
  // Payrolls
  getPayrolls(): Promise<Payroll[]>;
  getPayroll(id: string): Promise<Payroll | undefined>;
  getPayrollWithItems(id: string): Promise<{ payroll: Payroll; items: PayrollItem[] } | undefined>;
  createPayroll(payroll: InsertPayroll, items: InsertPayrollItem[]): Promise<Payroll>;
  approvePayroll(id: string): Promise<Payroll>;
  
  // Ledger
  getLedgerEntries(startDate?: Date, endDate?: Date, limit?: number): Promise<Ledger[]>;
  createLedgerEntry(entry: InsertLedger): Promise<Ledger>;
  
  // Company Settings
  getCompanySettings(): Promise<CompanySettings | undefined>;
  updateCompanySettings(updates: Partial<InsertCompanySettings>): Promise<CompanySettings>;
  
  // Dashboard Statistics
  getDashboardSummary(): Promise<{
    totalRevenue: string;
    totalCustomers: number;
    totalInvoices: number;
    treasuryBalance: string;
    activeEmployees: number;
    pendingInvoices: number;
  }>;
  
  getRecentInvoices(limit?: number): Promise<Array<Invoice & { customerName: string }>>;
}

export class DbStorage implements IStorage {
  // Users
  async getUsers(): Promise<User[]> {
    return await db.select().from(schema.users).orderBy(desc(schema.users.username));
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(schema.users).set(updates).where(eq(schema.users.id, id)).returning();
    return user;
  }

  // Customers
  async getCustomers(limit = 50, offset = 0): Promise<Customer[]> {
    return db.select().from(schema.customers)
      .where(eq(schema.customers.isActive, true))
      .limit(limit)
      .offset(offset)
      .orderBy(desc(schema.customers.createdAt));
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(schema.customers).where(eq(schema.customers.id, id));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [created] = await db.insert(schema.customers).values({
      ...customer,
      currentBalance: customer.openingBalance,
    }).returning();
    return created;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const [customer] = await db.update(schema.customers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.customers.id, id))
      .returning();
    return customer;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.update(schema.customers)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(schema.customers.id, id));
  }

  // Shipping Agents
  async getShippingAgents(): Promise<ShippingAgent[]> {
    return db.select().from(schema.shippingAgents)
      .where(eq(schema.shippingAgents.isActive, true))
      .orderBy(schema.shippingAgents.name);
  }

  async getShippingAgent(id: string): Promise<ShippingAgent | undefined> {
    const [agent] = await db.select().from(schema.shippingAgents).where(eq(schema.shippingAgents.id, id));
    return agent;
  }

  async createShippingAgent(agent: InsertShippingAgent): Promise<ShippingAgent> {
    const [created] = await db.insert(schema.shippingAgents).values(agent).returning();
    return created;
  }

  async updateShippingAgent(id: string, updates: Partial<InsertShippingAgent>): Promise<ShippingAgent> {
    const [agent] = await db.update(schema.shippingAgents)
      .set(updates)
      .where(eq(schema.shippingAgents.id, id))
      .returning();
    return agent;
  }

  // Vessels
  async getVessels(agentId?: string): Promise<Vessel[]> {
    if (agentId) {
      return db.select().from(schema.vessels)
        .where(and(eq(schema.vessels.agentId, agentId), eq(schema.vessels.isActive, true)));
    }
    return db.select().from(schema.vessels).where(eq(schema.vessels.isActive, true));
  }

  async getVessel(id: string): Promise<Vessel | undefined> {
    const [vessel] = await db.select().from(schema.vessels).where(eq(schema.vessels.id, id));
    return vessel;
  }

  async createVessel(vessel: InsertVessel): Promise<Vessel> {
    const [created] = await db.insert(schema.vessels).values(vessel).returning();
    return created;
  }

  // Invoices
  async getInvoices(type?: string, limit = 50, offset = 0): Promise<Invoice[]> {
    let query = db.select().from(schema.invoices);
    
    if (type) {
      query = query.where(eq(schema.invoices.type, type)) as any;
    }
    
    return query.limit(limit).offset(offset).orderBy(desc(schema.invoices.createdAt));
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(schema.invoices).where(eq(schema.invoices.id, id));
    return invoice;
  }

  async getInvoiceWithItems(id: string): Promise<{ invoice: Invoice; items: InvoiceItem[] } | undefined> {
    const invoice = await this.getInvoice(id);
    if (!invoice) return undefined;
    
    const items = await db.select().from(schema.invoiceItems)
      .where(eq(schema.invoiceItems.invoiceId, id));
    
    return { invoice, items };
  }

  async createInvoice(invoiceData: InsertInvoice, items: InsertInvoiceItem[]): Promise<Invoice> {
    return await db.transaction(async (tx) => {
      // Calculate totals
      const subtotal = items.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const vatAmount = (subtotal * parseFloat(invoiceData.vatRate || '0')) / 100;
      const total = subtotal + vatAmount;

      const [invoice] = await tx.insert(schema.invoices).values({
        ...invoiceData,
        subtotal: subtotal.toString(),
        vatAmount: vatAmount.toString(),
        total: total.toString(),
      }).returning();

      // Insert items
      await tx.insert(schema.invoiceItems).values(
        items.map(item => ({ ...item, invoiceId: invoice.id }))
      );

      // Update customer balance
      await tx.update(schema.customers)
        .set({
          currentBalance: sql`${schema.customers.currentBalance} + ${total}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.customers.id, invoice.customerId));

      // Create ledger entries
      const { LedgerService } = await import('./ledgerService');
      const { entries } = LedgerService.createInvoiceEntries(invoice);
      
      for (const entry of entries) {
        await tx.insert(schema.ledger).values(entry);
      }

      return invoice;
    });
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [invoice] = await db.update(schema.invoices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.invoices.id, id))
      .returning();
    return invoice;
  }

  async deleteInvoice(id: string): Promise<void> {
    await db.delete(schema.invoices).where(eq(schema.invoices.id, id));
  }

  async generateInvoiceNumber(type: string, year: number): Promise<string> {
    const prefix = type === 'export' ? 'EX' : type === 'import' ? 'IM' : type === 'transit' ? 'TR' : 'FR';
    
    const result = await db.select({ count: sql<number>`count(*)::int` })
      .from(schema.invoices)
      .where(and(
        eq(schema.invoices.type, type),
        sql`EXTRACT(YEAR FROM ${schema.invoices.createdAt}) = ${year}`
      ));
    
    const count = result[0]?.count || 0;
    const nextNumber = count + 1;
    
    return `${prefix}-${year}-${String(nextNumber).padStart(4, '0')}`;
  }

  // Vouchers
  async getVouchers(type?: string, limit = 50, offset = 0): Promise<Voucher[]> {
    let query = db.select().from(schema.vouchers);
    
    if (type) {
      query = query.where(eq(schema.vouchers.type, type)) as any;
    }
    
    return query.limit(limit).offset(offset).orderBy(desc(schema.vouchers.createdAt));
  }

  async getVoucher(id: string): Promise<Voucher | undefined> {
    const [voucher] = await db.select().from(schema.vouchers).where(eq(schema.vouchers.id, id));
    return voucher;
  }

  async createVoucher(voucher: InsertVoucher): Promise<Voucher> {
    return await db.transaction(async (tx) => {
      const amount = parseFloat(voucher.amount);
      
      // Validate voucherSubType for customer-linked payment vouchers
      if (voucher.type === 'payment' && voucher.customerId) {
        if (!voucher.voucherSubType) {
          throw new Error('يجب تحديد نوع السند (خصم أو رد مبلغ) للسندات المرتبطة بعميل');
        }
        
        const [customer] = await tx.select().from(schema.customers)
          .where(eq(schema.customers.id, voucher.customerId));
        
        if (!customer) {
          throw new Error('العميل المحدد غير موجود');
        }
        
        const currentBalance = parseFloat(customer.currentBalance);
        
        if (voucher.voucherSubType === 'refund') {
          if (currentBalance >= 0) {
            throw new Error('لا يمكن رد مبلغ لعميل رصيده موجب أو صفر. استخدم خصم مسموح به بدلاً من ذلك.');
          }
        } else if (voucher.voucherSubType === 'discount') {
          if (currentBalance <= 0) {
            throw new Error('لا يمكن منح خصم لعميل رصيده سالب أو صفر. استخدم رد مبلغ بدلاً من ذلك.');
          }
        }
      }
      
      // Check cash/bank balance for payment vouchers
      const needsCashUpdate = voucher.type === 'receipt' || 
        (voucher.type === 'payment' && (!voucher.customerId || voucher.voucherSubType === 'refund'));
      
      if (voucher.type === 'payment' && needsCashUpdate) {
        if (voucher.paymentMethod === 'cash') {
          const treasury = await tx.select().from(schema.treasury).limit(1);
          if (!treasury[0]) {
            throw new Error('الخزنة غير موجودة');
          }
          const currentBalance = parseFloat(treasury[0].currentBalance);
          if (currentBalance < amount) {
            throw new Error('رصيد الخزنة غير كافٍ');
          }
        } else if (voucher.bankAccountId) {
          const [bankAccount] = await tx.select().from(schema.bankAccounts)
            .where(eq(schema.bankAccounts.id, voucher.bankAccountId));
          if (!bankAccount) {
            throw new Error('الحساب البنكي المحدد غير موجود');
          }
          const currentBalance = parseFloat(bankAccount.currentBalance);
          if (currentBalance < amount) {
            throw new Error('رصيد الحساب البنكي غير كافٍ');
          }
        }
      }
      
      // Create voucher
      const [created] = await tx.insert(schema.vouchers).values(voucher).returning();
      
      // Update treasury or bank balance
      if (needsCashUpdate) {
        if (voucher.paymentMethod === 'cash') {
          const treasury = await tx.select().from(schema.treasury).limit(1);
          if (treasury[0]) {
            await tx.update(schema.treasury)
              .set({
                currentBalance: voucher.type === 'receipt'
                  ? sql`${schema.treasury.currentBalance} + ${amount}`
                  : sql`${schema.treasury.currentBalance} - ${amount}`,
                updatedAt: new Date(),
              })
              .where(eq(schema.treasury.id, treasury[0].id));
          }
        } else if (voucher.bankAccountId) {
          await tx.update(schema.bankAccounts)
            .set({
              currentBalance: voucher.type === 'receipt'
                ? sql`${schema.bankAccounts.currentBalance} + ${amount}`
                : sql`${schema.bankAccounts.currentBalance} - ${amount}`,
            })
            .where(eq(schema.bankAccounts.id, voucher.bankAccountId));
        }
      }
      
      // Update customer balance if linked
      if (voucher.customerId) {
        const balanceChange = voucher.type === 'receipt'
          ? -amount  // Receipt: decrease customer balance (credit customer)
          : voucher.voucherSubType === 'refund'
            ? amount  // Refund: increase customer balance (debit customer)
            : -amount;  // Discount: decrease customer balance (credit customer)
        
        await tx.update(schema.customers)
          .set({
            currentBalance: sql`${schema.customers.currentBalance} + ${balanceChange}`,
            updatedAt: new Date(),
          })
          .where(eq(schema.customers.id, voucher.customerId));
      }
      
      // Create ledger entries
      const { LedgerService } = await import('./ledgerService');
      const { entries } = LedgerService.createVoucherEntries(created, voucher.customerId || undefined);
      
      for (const entry of entries) {
        await tx.insert(schema.ledger).values(entry);
      }
      
      return created;
    });
  }

  async updateVoucher(id: string, updates: Partial<InsertVoucher>): Promise<Voucher> {
    const [voucher] = await db.update(schema.vouchers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.vouchers.id, id))
      .returning();
    return voucher;
  }

  async deleteVoucher(id: string): Promise<void> {
    await db.delete(schema.vouchers).where(eq(schema.vouchers.id, id));
  }

  async generateVoucherNumber(type: string, year: number): Promise<string> {
    const prefix = type === 'receipt' ? 'RV' : 'PV';
    
    const result = await db.select({ count: sql<number>`count(*)::int` })
      .from(schema.vouchers)
      .where(and(
        eq(schema.vouchers.type, type),
        sql`EXTRACT(YEAR FROM ${schema.vouchers.createdAt}) = ${year}`
      ));
    
    const count = result[0]?.count || 0;
    const nextNumber = count + 1;
    
    return `${prefix}-${year}-${String(nextNumber).padStart(4, '0')}`;
  }

  // Bank Accounts
  async getBankAccounts(): Promise<BankAccount[]> {
    return db.select().from(schema.bankAccounts)
      .where(eq(schema.bankAccounts.isActive, true));
  }

  async getBankAccount(id: string): Promise<BankAccount | undefined> {
    const [account] = await db.select().from(schema.bankAccounts).where(eq(schema.bankAccounts.id, id));
    return account;
  }

  async createBankAccount(account: InsertBankAccount): Promise<BankAccount> {
    const [created] = await db.insert(schema.bankAccounts).values({
      ...account,
      currentBalance: account.openingBalance,
    }).returning();
    return created;
  }

  async updateBankAccount(id: string, updates: Partial<InsertBankAccount>): Promise<BankAccount> {
    const [account] = await db.update(schema.bankAccounts)
      .set(updates)
      .where(eq(schema.bankAccounts.id, id))
      .returning();
    return account;
  }

  // Treasury
  async getTreasury(): Promise<Treasury | undefined> {
    const [treasury] = await db.select().from(schema.treasury).limit(1);
    return treasury;
  }

  async createTreasury(treasury: InsertTreasury): Promise<Treasury> {
    const [created] = await db.insert(schema.treasury).values({
      ...treasury,
      currentBalance: treasury.openingBalance,
    }).returning();
    return created;
  }

  async updateTreasury(id: string, updates: Partial<InsertTreasury>): Promise<Treasury> {
    const [treasury] = await db.update(schema.treasury)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.treasury.id, id))
      .returning();
    return treasury;
  }

  // Employees
  async getEmployees(): Promise<Employee[]> {
    return db.select().from(schema.employees)
      .where(eq(schema.employees.isActive, true))
      .orderBy(schema.employees.name);
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(schema.employees).where(eq(schema.employees.id, id));
    return employee;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [created] = await db.insert(schema.employees).values(employee).returning();
    return created;
  }

  async updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee> {
    const [employee] = await db.update(schema.employees)
      .set(updates)
      .where(eq(schema.employees.id, id))
      .returning();
    return employee;
  }

  async deleteEmployee(id: string): Promise<void> {
    await db.update(schema.employees)
      .set({ isActive: false })
      .where(eq(schema.employees.id, id));
  }

  // Payrolls
  async getPayrolls(): Promise<Payroll[]> {
    return db.select().from(schema.payrolls).orderBy(desc(schema.payrolls.createdAt));
  }

  async getPayroll(id: string): Promise<Payroll | undefined> {
    const [payroll] = await db.select().from(schema.payrolls).where(eq(schema.payrolls.id, id));
    return payroll;
  }

  async getPayrollWithItems(id: string): Promise<{ payroll: Payroll; items: PayrollItem[] } | undefined> {
    const payroll = await this.getPayroll(id);
    if (!payroll) return undefined;
    
    const items = await db.select().from(schema.payrollItems)
      .where(eq(schema.payrollItems.payrollId, id));
    
    return { payroll, items };
  }

  async createPayroll(payrollData: InsertPayroll, items: InsertPayrollItem[]): Promise<Payroll> {
    // Calculate totals
    const totalBaseSalary = items.reduce((sum, item) => sum + parseFloat(item.baseSalary), 0);
    const totalAllowances = items.reduce((sum, item) => sum + parseFloat(item.allowances || '0'), 0);
    const totalDeductions = items.reduce((sum, item) => sum + parseFloat(item.deductions || '0'), 0);
    const totalNet = items.reduce((sum, item) => sum + parseFloat(item.netSalary), 0);

    const [payroll] = await db.insert(schema.payrolls).values({
      ...payrollData,
      totalBaseSalary: totalBaseSalary.toString(),
      totalAllowances: totalAllowances.toString(),
      totalDeductions: totalDeductions.toString(),
      totalNet: totalNet.toString(),
    }).returning();

    // Insert items
    await db.insert(schema.payrollItems).values(
      items.map(item => ({ ...item, payrollId: payroll.id }))
    );

    return payroll;
  }

  async approvePayroll(id: string): Promise<Payroll> {
    return await db.transaction(async (tx) => {
      const [payroll] = await tx.update(schema.payrolls)
        .set({ status: 'approved', approvedAt: new Date() })
        .where(eq(schema.payrolls.id, id))
        .returning();
      
      const totalNet = parseFloat(payroll.totalNet);
      
      // Check treasury balance
      const treasury = await tx.select().from(schema.treasury).limit(1);
      if (!treasury[0]) {
        throw new Error('الخزنة غير موجودة');
      }
      
      const currentBalance = parseFloat(treasury[0].currentBalance);
      if (currentBalance < totalNet) {
        throw new Error('رصيد الخزنة غير كافٍ لصرف الرواتب');
      }
      
      // Update treasury balance
      await tx.update(schema.treasury)
        .set({
          currentBalance: sql`${schema.treasury.currentBalance} - ${totalNet}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.treasury.id, treasury[0].id));
      
      // Create ledger entries
      const { LedgerService } = await import('./ledgerService');
      const payrollNumber = `PR-${payroll.month}`;
      const { entries } = LedgerService.createPayrollEntries(payroll, payrollNumber);
      
      for (const entry of entries) {
        await tx.insert(schema.ledger).values(entry);
      }
      
      return payroll;
    });
  }

  // Ledger
  async getLedgerEntries(startDate?: Date, endDate?: Date, limit = 100): Promise<Ledger[]> {
    let query = db.select().from(schema.ledger);
    
    if (startDate && endDate) {
      query = query.where(and(
        gte(schema.ledger.date, startDate),
        lte(schema.ledger.date, endDate)
      )) as any;
    }
    
    return query.limit(limit).orderBy(desc(schema.ledger.date));
  }

  async createLedgerEntry(entry: InsertLedger): Promise<Ledger> {
    const [created] = await db.insert(schema.ledger).values(entry).returning();
    return created;
  }

  // Company Settings
  async getCompanySettings(): Promise<CompanySettings | undefined> {
    const [settings] = await db.select().from(schema.companySettings).limit(1);
    return settings;
  }

  async updateCompanySettings(updates: Partial<InsertCompanySettings>): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    
    if (!existing) {
      // Create if doesn't exist
      const [created] = await db.insert(schema.companySettings).values({
        ...updates,
        companyNameAr: updates.companyNameAr || "نظام إدارة العمليات الجمركية",
      }).returning();
      return created;
    }
    
    // Update existing
    const [updated] = await db
      .update(schema.companySettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.companySettings.id, existing.id))
      .returning();
    return updated;
  }

  // Dashboard Statistics
  async getDashboardSummary() {
    const [totalRevenueResult] = await db.select({
      total: sql<string>`COALESCE(SUM(CAST(${schema.invoices.total} AS DECIMAL)), 0)::text`
    }).from(schema.invoices);

    const [totalCustomersResult] = await db.select({
      count: sql<number>`COUNT(*)::int`
    }).from(schema.customers).where(eq(schema.customers.isActive, true));

    const [totalInvoicesResult] = await db.select({
      count: sql<number>`COUNT(*)::int`
    }).from(schema.invoices);

    const treasury = await this.getTreasury();

    const [activeEmployeesResult] = await db.select({
      count: sql<number>`COUNT(*)::int`
    }).from(schema.employees).where(eq(schema.employees.isActive, true));

    const [pendingInvoicesResult] = await db.select({
      count: sql<number>`COUNT(*)::int`
    }).from(schema.invoices).where(eq(schema.invoices.status, 'pending'));

    return {
      totalRevenue: totalRevenueResult.total || '0',
      totalCustomers: totalCustomersResult.count || 0,
      totalInvoices: totalInvoicesResult.count || 0,
      treasuryBalance: treasury?.currentBalance || '0',
      activeEmployees: activeEmployeesResult.count || 0,
      pendingInvoices: pendingInvoicesResult.count || 0,
    };
  }

  async getRecentInvoices(limit = 10) {
    const invoices = await db
      .select({
        id: schema.invoices.id,
        invoiceNumber: schema.invoices.invoiceNumber,
        type: schema.invoices.type,
        customerId: schema.invoices.customerId,
        date: schema.invoices.date,
        currency: schema.invoices.currency,
        subtotal: schema.invoices.subtotal,
        vatRate: schema.invoices.vatRate,
        vatAmount: schema.invoices.vatAmount,
        total: schema.invoices.total,
        status: schema.invoices.status,
        notes: schema.invoices.notes,
        customsNumber: schema.invoices.customsNumber,
        shipperName: schema.invoices.shipperName,
        goodsType: schema.invoices.goodsType,
        driverName: schema.invoices.driverName,
        plateNumber: schema.invoices.plateNumber,
        agentId: schema.invoices.agentId,
        vesselId: schema.invoices.vesselId,
        voyageNumber: schema.invoices.voyageNumber,
        createdAt: schema.invoices.createdAt,
        updatedAt: schema.invoices.updatedAt,
        customerName: schema.customers.name,
      })
      .from(schema.invoices)
      .leftJoin(schema.customers, eq(schema.invoices.customerId, schema.customers.id))
      .orderBy(desc(schema.invoices.createdAt))
      .limit(limit);

    return invoices as any;
  }
}

export const storage = new DbStorage();
