import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users Table - المستخدمين
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("viewer"), // admin, accountant, viewer
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Customers Table - العملاء
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // export, import, transit, free
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address"),
  openingBalance: decimal("opening_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  balanceType: text("balance_type").notNull().default("debit"), // debit, credit
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  currentBalance: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// Shipping Agents Table - الوكلاء الملاحيين
export const shippingAgents = pgTable("shipping_agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertShippingAgentSchema = createInsertSchema(shippingAgents).omit({
  id: true,
  currentBalance: true,
  createdAt: true,
});
export type InsertShippingAgent = z.infer<typeof insertShippingAgentSchema>;
export type ShippingAgent = typeof shippingAgents.$inferSelect;

// Vessels Table - العبارات
export const vessels = pgTable("vessels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  agentId: varchar("agent_id").references(() => shippingAgents.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVesselSchema = createInsertSchema(vessels).omit({
  id: true,
  createdAt: true,
});
export type InsertVessel = z.infer<typeof insertVesselSchema>;
export type Vessel = typeof vessels.$inferSelect;

// Invoices Table - الفواتير (جميع الأنواع)
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  type: text("type").notNull(), // export, import, transit, free
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  date: timestamp("date").notNull(),
  currency: text("currency").notNull().default("SAR"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull().default("0"),
  vatRate: decimal("vat_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  vatAmount: decimal("vat_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull().default("0"),
  status: text("status").notNull().default("pending"), // pending, paid
  notes: text("notes"),
  // Import/Transit specific fields
  customsNumber: text("customs_number"),
  shipperName: text("shipper_name"),
  goodsType: text("goods_type"),
  driverName: text("driver_name"),
  plateNumber: text("plate_number"),
  agentId: varchar("agent_id").references(() => shippingAgents.id),
  vesselId: varchar("vessel_id").references(() => vessels.id),
  voyageNumber: text("voyage_number"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  subtotal: true,
  vatAmount: true,
  total: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

// Invoice Items Table - عناصر الفاتورة
export const invoiceItems = pgTable("invoice_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({
  id: true,
  createdAt: true,
});
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;
export type InvoiceItem = typeof invoiceItems.$inferSelect;

// Vouchers Table - السندات (قبض وصرف)
export const vouchers = pgTable("vouchers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  voucherNumber: text("voucher_number").notNull().unique(),
  type: text("type").notNull(), // receipt, payment
  voucherSubType: text("voucher_sub_type"), // discount, refund (للسندات المرتبطة بعملاء فقط)
  date: timestamp("date").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("SAR"),
  paymentMethod: text("payment_method").notNull(), // cash, bank
  bankAccountId: varchar("bank_account_id").references(() => bankAccounts.id),
  customerId: varchar("customer_id").references(() => customers.id), // للربط مع العميل إن وجد
  person: text("person").notNull(), // المستلم منه أو المدفوع له
  description: text("description").notNull(),
  expenseCategory: text("expense_category"), // للمصروفات فقط
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertVoucherSchema = createInsertSchema(vouchers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVoucher = z.infer<typeof insertVoucherSchema>;
export type Voucher = typeof vouchers.$inferSelect;

// Bank Accounts Table - الحسابات البنكية
export const bankAccounts = pgTable("bank_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bankName: text("bank_name").notNull(),
  accountNumber: text("account_number").notNull(),
  openingBalance: decimal("opening_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBankAccountSchema = createInsertSchema(bankAccounts).omit({
  id: true,
  currentBalance: true,
  createdAt: true,
});
export type InsertBankAccount = z.infer<typeof insertBankAccountSchema>;
export type BankAccount = typeof bankAccounts.$inferSelect;

// Treasury Table - الخزنة
export const treasury = pgTable("treasury", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  openingBalance: decimal("opening_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  currentBalance: decimal("current_balance", { precision: 10, scale: 2 }).notNull().default("0"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTreasurySchema = createInsertSchema(treasury).omit({
  id: true,
  currentBalance: true,
  updatedAt: true,
});
export type InsertTreasury = z.infer<typeof insertTreasurySchema>;
export type Treasury = typeof treasury.$inferSelect;

// Employees Table - الموظفين
export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  idNumber: text("id_number").notNull().unique(),
  phone: text("phone").notNull(),
  email: text("email"),
  position: text("position").notNull(),
  hireDate: timestamp("hire_date").notNull(),
  baseSalary: decimal("base_salary", { precision: 10, scale: 2 }).notNull(),
  allowances: decimal("allowances", { precision: 10, scale: 2 }).notNull().default("0"),
  deductions: decimal("deductions", { precision: 10, scale: 2 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  createdAt: true,
});
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

// Payroll Table - كشوف الرواتب
export const payrolls = pgTable("payrolls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: text("month").notNull(), // YYYY-MM format
  totalBaseSalary: decimal("total_base_salary", { precision: 10, scale: 2 }).notNull().default("0"),
  totalAllowances: decimal("total_allowances", { precision: 10, scale: 2 }).notNull().default("0"),
  totalDeductions: decimal("total_deductions", { precision: 10, scale: 2 }).notNull().default("0"),
  totalNet: decimal("total_net", { precision: 10, scale: 2 }).notNull().default("0"),
  status: text("status").notNull().default("draft"), // draft, approved
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPayrollSchema = createInsertSchema(payrolls).omit({
  id: true,
  totalBaseSalary: true,
  totalAllowances: true,
  totalDeductions: true,
  totalNet: true,
  approvedAt: true,
  createdAt: true,
});
export type InsertPayroll = z.infer<typeof insertPayrollSchema>;
export type Payroll = typeof payrolls.$inferSelect;

// Payroll Items Table - تفاصيل كشف الرواتب
export const payrollItems = pgTable("payroll_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  payrollId: varchar("payroll_id").notNull().references(() => payrolls.id, { onDelete: "cascade" }),
  employeeId: varchar("employee_id").notNull().references(() => employees.id),
  baseSalary: decimal("base_salary", { precision: 10, scale: 2 }).notNull(),
  allowances: decimal("allowances", { precision: 10, scale: 2 }).notNull().default("0"),
  deductions: decimal("deductions", { precision: 10, scale: 2 }).notNull().default("0"),
  netSalary: decimal("net_salary", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPayrollItemSchema = createInsertSchema(payrollItems).omit({
  id: true,
  createdAt: true,
});
export type InsertPayrollItem = z.infer<typeof insertPayrollItemSchema>;
export type PayrollItem = typeof payrollItems.$inferSelect;

// Ledger Table - دفتر الأستاذ
export const ledger = pgTable("ledger", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  type: text("type").notNull(), // invoice, voucher, payroll
  referenceId: varchar("reference_id").notNull(),
  referenceNumber: text("reference_number").notNull(),
  accountType: text("account_type").notNull(), // customer, treasury, bank, etc.
  accountId: varchar("account_id"),
  debit: decimal("debit", { precision: 10, scale: 2 }).notNull().default("0"),
  credit: decimal("credit", { precision: 10, scale: 2 }).notNull().default("0"),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLedgerSchema = createInsertSchema(ledger).omit({
  id: true,
  createdAt: true,
});
export type InsertLedger = z.infer<typeof insertLedgerSchema>;
export type Ledger = typeof ledger.$inferSelect;

// Company Settings Table - إعدادات الشركة
export const companySettings = pgTable("company_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyNameAr: text("company_name_ar").notNull().default("نظام إدارة العمليات الجمركية"),
  companyNameEn: text("company_name_en").default("Customs Operations Management System"),
  activityAr: text("activity_ar").default("خدمات التخليص الجمركي"),
  activityEn: text("activity_en").default("Customs Clearance Services"),
  addressAr: text("address_ar"),
  addressEn: text("address_en"),
  taxNumber: text("tax_number"),
  licenseNumber: text("license_number"),
  phone: text("phone"),
  email: text("email"),
  logo: text("logo"), // Base64 or URL
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({
  id: true,
  updatedAt: true,
});
export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type CompanySettings = typeof companySettings.$inferSelect;

// Document Counters Table - عدادات المستندات (للترقيم التلقائي)
export const documentCounters = pgTable("document_counters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentType: text("document_type").notNull(), // invoice_export, invoice_import, invoice_transit, invoice_free, voucher_receipt, voucher_payment
  year: integer("year").notNull(),
  counter: integer("counter").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  uniqueTypeYear: sql`UNIQUE (document_type, year)`,
}));

export const insertDocumentCounterSchema = createInsertSchema(documentCounters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDocumentCounter = z.infer<typeof insertDocumentCounterSchema>;
export type DocumentCounter = typeof documentCounters.$inferSelect;
