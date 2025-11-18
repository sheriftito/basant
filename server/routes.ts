import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { authenticate, type AuthRequest } from "./middleware";
import { hashPassword, verifyPassword, generateAccessToken, generateRefreshToken, requireRole } from "./auth";
import { insertUserSchema, insertCustomerSchema, insertInvoiceSchema, insertInvoiceItemSchema, insertVoucherSchema, insertEmployeeSchema, insertPayrollSchema, insertPayrollItemSchema, insertBankAccountSchema, insertShippingAgentSchema, insertVesselSchema, insertLedgerSchema, insertCompanySettingsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // ==================== AUTH ROUTES ====================
  
  // Register new user (admin only)
  app.post("/api/auth/register", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const hashedPassword = await hashPassword(data.password);
      
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });
      
      res.json({ id: user.id, username: user.username, name: user.name, role: user.role });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const valid = await verifyPassword(password, user.password);
      if (!valid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      if (!user.isActive) {
        return res.status(401).json({ error: "Account is inactive" });
      }
      
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);
      
      res.json({
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get all users (admin only)
  app.get("/api/users", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const users = await storage.getUsers();
      const sanitizedUsers = users.map(u => ({
        id: u.id,
        username: u.username,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
      }));
      res.json(sanitizedUsers);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update user (admin only)
  app.patch("/api/users/:id", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      // Schema for updating users - only allow specific safe fields, reject unknown
      const updateUserSchema = insertUserSchema
        .pick({ name: true, role: true, isActive: true })
        .partial()
        .strict(); // Reject unknown fields
      
      // Validate and reject unknown fields
      const validatedData = updateUserSchema.parse(req.body);
      
      const user = await storage.updateUser(req.params.id, validatedData);
      res.json({
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticate, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== CUSTOMER ROUTES ====================
  
  // Get all customers
  app.get("/api/customers", authenticate, async (req: AuthRequest, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const customers = await storage.getCustomers(limit, offset);
      res.json(customers);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single customer
  app.get("/api/customers/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create customer (admin, accountant)
  app.post("/api/customers", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(data);
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update customer (admin, accountant)
  app.patch("/api/customers/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate with schema - only allow specific writable fields
      const updateCustomerSchema = insertCustomerSchema
        .pick({ 
          name: true, 
          type: true, 
          phone: true, 
          email: true, 
          address: true, 
          openingBalance: true, 
          balanceType: true, 
          isActive: true 
        })
        .partial()
        .strict();
      
      const validatedData = updateCustomerSchema.parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete customer (admin only)
  app.delete("/api/customers/:id", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      await storage.deleteCustomer(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== INVOICE ROUTES ====================
  
  // Get all invoices
  app.get("/api/invoices", authenticate, async (req: AuthRequest, res) => {
    try {
      const type = req.query.type as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const invoices = await storage.getInvoices(type, limit, offset);
      res.json(invoices);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single invoice with items
  app.get("/api/invoices/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const invoice = await storage.getInvoiceWithItems(req.params.id);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create invoice (admin, accountant)
  app.post("/api/invoices", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const { items, ...invoiceData } = req.body;
      
      // Generate invoice number
      const year = new Date().getFullYear();
      const invoiceNumber = await storage.generateInvoiceNumber(invoiceData.type, year);
      
      const invoice = await storage.createInvoice(
        { ...invoiceData, invoiceNumber },
        items
      );
      
      res.json(invoice);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update invoice (admin, accountant)
  app.patch("/api/invoices/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate with schema - only allow updating specific fields, NOT items or invoiceNumber
      const updateInvoiceSchema = insertInvoiceSchema
        .omit({ invoiceNumber: true })
        .partial()
        .strict(); // Reject unknown fields
      
      // Explicitly remove items if present (items should not be updated via this route)
      const { items, ...updateData } = req.body;
      
      const validatedData = updateInvoiceSchema.parse(updateData);
      const invoice = await storage.updateInvoice(req.params.id, validatedData);
      res.json(invoice);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete invoice (admin only)
  app.delete("/api/invoices/:id", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      await storage.deleteInvoice(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== VOUCHER ROUTES ====================
  
  // Get all vouchers
  app.get("/api/vouchers", authenticate, async (req: AuthRequest, res) => {
    try {
      const type = req.query.type as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      
      const vouchers = await storage.getVouchers(type, limit, offset);
      res.json(vouchers);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single voucher
  app.get("/api/vouchers/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const voucher = await storage.getVoucher(req.params.id);
      if (!voucher) {
        return res.status(404).json({ error: "Voucher not found" });
      }
      res.json(voucher);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create voucher (admin, accountant)
  app.post("/api/vouchers", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = req.body;
      
      // Generate voucher number
      const year = new Date().getFullYear();
      const voucherNumber = await storage.generateVoucherNumber(data.type, year);
      
      const voucher = await storage.createVoucher({ ...data, voucherNumber });
      res.json(voucher);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update voucher (admin, accountant)
  app.patch("/api/vouchers/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate update data with schema - only allow specific writable fields (exclude voucherNumber)
      const updateVoucherSchema = insertVoucherSchema
        .pick({
          type: true,
          date: true,
          amount: true,
          currency: true,
          paymentMethod: true,
          bankAccountId: true,
          person: true,
          description: true,
          expenseCategory: true
        })
        .partial()
        .strict();
      
      const validatedData = updateVoucherSchema.parse(req.body);
      const voucher = await storage.updateVoucher(req.params.id, validatedData);
      res.json(voucher);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete voucher (admin only)
  app.delete("/api/vouchers/:id", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      await storage.deleteVoucher(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== SHIPPING AGENT ROUTES ====================
  
  // Get all shipping agents
  app.get("/api/shipping-agents", authenticate, async (req: AuthRequest, res) => {
    try {
      const agents = await storage.getShippingAgents();
      res.json(agents);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single shipping agent
  app.get("/api/shipping-agents/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const agent = await storage.getShippingAgent(req.params.id);
      if (!agent) {
        return res.status(404).json({ error: "Shipping agent not found" });
      }
      res.json(agent);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create shipping agent (admin, accountant)
  app.post("/api/shipping-agents", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertShippingAgentSchema.parse(req.body);
      const agent = await storage.createShippingAgent(data);
      res.json(agent);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update shipping agent (admin, accountant)
  app.patch("/api/shipping-agents/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate with schema - only allow specific writable fields
      const updateAgentSchema = insertShippingAgentSchema
        .pick({
          name: true,
          phone: true,
          email: true,
          isActive: true
        })
        .partial()
        .strict();
      
      const validatedData = updateAgentSchema.parse(req.body);
      const agent = await storage.updateShippingAgent(req.params.id, validatedData);
      res.json(agent);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== VESSEL ROUTES ====================
  
  // Get all vessels
  app.get("/api/vessels", authenticate, async (req: AuthRequest, res) => {
    try {
      const agentId = req.query.agentId as string | undefined;
      const vessels = await storage.getVessels(agentId);
      res.json(vessels);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single vessel
  app.get("/api/vessels/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const vessel = await storage.getVessel(req.params.id);
      if (!vessel) {
        return res.status(404).json({ error: "Vessel not found" });
      }
      res.json(vessel);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create vessel (admin, accountant)
  app.post("/api/vessels", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertVesselSchema.parse(req.body);
      const vessel = await storage.createVessel(data);
      res.json(vessel);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== EMPLOYEE ROUTES ====================
  
  // Get all employees
  app.get("/api/employees", authenticate, async (req: AuthRequest, res) => {
    try {
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single employee
  app.get("/api/employees/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const employee = await storage.getEmployee(req.params.id);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create employee (admin, accountant)
  app.post("/api/employees", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(data);
      res.json(employee);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update employee (admin, accountant)
  app.patch("/api/employees/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate with schema - only allow specific writable fields
      const updateEmployeeSchema = insertEmployeeSchema
        .pick({
          name: true,
          idNumber: true,
          phone: true,
          email: true,
          position: true,
          hireDate: true,
          baseSalary: true,
          allowances: true,
          deductions: true,
          isActive: true
        })
        .partial()
        .strict();
      
      const validatedData = updateEmployeeSchema.parse(req.body);
      const employee = await storage.updateEmployee(req.params.id, validatedData);
      res.json(employee);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delete employee (admin only)
  app.delete("/api/employees/:id", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      await storage.deleteEmployee(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== PAYROLL ROUTES ====================
  
  // Get all payrolls
  app.get("/api/payrolls", authenticate, async (req: AuthRequest, res) => {
    try {
      const payrolls = await storage.getPayrolls();
      res.json(payrolls);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get single payroll with items
  app.get("/api/payrolls/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const payroll = await storage.getPayrollWithItems(req.params.id);
      if (!payroll) {
        return res.status(404).json({ error: "Payroll not found" });
      }
      res.json(payroll);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create payroll (admin, accountant)
  app.post("/api/payrolls", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const { items, ...payrollData } = req.body;
      const payroll = await storage.createPayroll(payrollData, items);
      res.json(payroll);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Approve payroll (admin only)
  app.post("/api/payrolls/:id/approve", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const payroll = await storage.approvePayroll(req.params.id);
      res.json(payroll);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== BANK ACCOUNT ROUTES ====================
  
  // Get all bank accounts
  app.get("/api/bank-accounts", authenticate, async (req: AuthRequest, res) => {
    try {
      const accounts = await storage.getBankAccounts();
      res.json(accounts);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create bank account (admin, accountant)
  app.post("/api/bank-accounts", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertBankAccountSchema.parse(req.body);
      const account = await storage.createBankAccount(data);
      res.json(account);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update bank account (admin, accountant)
  app.patch("/api/bank-accounts/:id", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Validate with schema - only allow updating specific safe fields, reject unknown
      const updateBankAccountSchema = insertBankAccountSchema
        .pick({ bankName: true, accountNumber: true, openingBalance: true, isActive: true })
        .partial()
        .strict(); // Reject unknown fields
      
      const validatedData = updateBankAccountSchema.parse(req.body);
      const account = await storage.updateBankAccount(req.params.id, validatedData);
      res.json(account);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== TREASURY ROUTES ====================
  
  // Get treasury
  app.get("/api/treasury", authenticate, async (req: AuthRequest, res) => {
    try {
      const treasury = await storage.getTreasury();
      res.json(treasury);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update treasury (admin, accountant)
  app.patch("/api/treasury", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      // Only allow updating openingBalance - validate with strict schema
      const updateTreasurySchema = z.object({
        openingBalance: z.string()
          .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format")
          .refine((val) => {
            const num = parseFloat(val);
            return !isNaN(num) && num >= 0;
          }, "Amount must be a positive number"),
      }).strict(); // Reject any unknown fields
      
      const validatedData = updateTreasurySchema.parse(req.body);
      
      const currentTreasury = await storage.getTreasury();
      if (!currentTreasury) {
        return res.status(404).json({ error: "Treasury not found" });
      }
      const treasury = await storage.updateTreasury(currentTreasury.id, validatedData);
      res.json(treasury);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== LEDGER ROUTES ====================
  
  // Get ledger entries
  app.get("/api/ledger-entries", authenticate, async (req: AuthRequest, res) => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      
      const entries = await storage.getLedgerEntries(startDate, endDate, limit);
      res.json(entries);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Create ledger entry (admin, accountant)
  app.post("/api/ledger-entries", authenticate, requireRole("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const data = insertLedgerSchema.parse(req.body);
      const entry = await storage.createLedgerEntry(data);
      res.json(entry);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== COMPANY SETTINGS ROUTES ====================
  
  // Get company settings
  app.get("/api/company-settings", authenticate, async (req: AuthRequest, res) => {
    try {
      const settings = await storage.getCompanySettings();
      // Return default empty settings if none exist
      if (!settings) {
        res.json({
          companyNameAr: "نظام إدارة العمليات الجمركية",
          companyNameEn: "",
          taxNumber: "",
          commercialRecord: "",
          phone: "",
          email: "",
          address: "",
          logo: null,
        });
      } else {
        res.json(settings);
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Update company settings (admin only)
  app.patch("/api/company-settings", authenticate, requireRole("admin"), async (req: AuthRequest, res) => {
    try {
      const data = insertCompanySettingsSchema.partial().parse(req.body);
      const settings = await storage.updateCompanySettings(data);
      res.json(settings);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // ==================== DASHBOARD ROUTES ====================
  
  // Get dashboard summary statistics
  app.get("/api/dashboard/summary", authenticate, async (req: AuthRequest, res) => {
    try {
      const summary = await storage.getDashboardSummary();
      res.json(summary);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get recent invoices for dashboard
  app.get("/api/dashboard/recent-invoices", authenticate, async (req: AuthRequest, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const invoices = await storage.getRecentInvoices(limit);
      res.json(invoices);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
