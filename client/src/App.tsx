import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Layout } from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Customers from "@/pages/Customers";
import ShippingAgents from "@/pages/ShippingAgents";
import Invoices from "@/pages/Invoices";
import InvoiceForm from "@/pages/InvoiceForm";
import Vouchers from "@/pages/Vouchers";
import VoucherForm from "@/pages/VoucherForm";
import Treasury from "@/pages/Treasury";
import BankAccounts from "@/pages/BankAccounts";
import Employees from "@/pages/Employees";
import Payroll from "@/pages/Payroll";
import Reports from "@/pages/Reports";
import Ledger from "@/pages/Ledger";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div dir="rtl">
      <Switch>
        <Route path="/login" component={Login} />
      
      <Route path="/">
        <ProtectedRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/customers">
        <ProtectedRoute>
          <Layout>
            <Customers />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/shipping-agents">
        <ProtectedRoute>
          <Layout>
            <ShippingAgents />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/invoices">
        <ProtectedRoute>
          <Layout>
            <Invoices />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/invoices/export">
        <ProtectedRoute>
          <Layout>
            <InvoiceForm type="export" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/invoices/import">
        <ProtectedRoute>
          <Layout>
            <InvoiceForm type="import" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/invoices/transit">
        <ProtectedRoute>
          <Layout>
            <InvoiceForm type="transit" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/invoices/free">
        <ProtectedRoute>
          <Layout>
            <InvoiceForm type="free" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/vouchers">
        <ProtectedRoute>
          <Layout>
            <Vouchers />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/vouchers/receipt">
        <ProtectedRoute>
          <Layout>
            <VoucherForm type="receipt" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/vouchers/payment">
        <ProtectedRoute>
          <Layout>
            <VoucherForm type="payment" />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/employees">
        <ProtectedRoute>
          <Layout>
            <Employees />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/payroll">
        <ProtectedRoute>
          <Layout>
            <Payroll />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/reports">
        <ProtectedRoute>
          <Layout>
            <Reports />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/ledger">
        <ProtectedRoute>
          <Layout>
            <Ledger />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/treasury">
        <ProtectedRoute>
          <Layout>
            <Treasury />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/bank-accounts">
        <ProtectedRoute>
          <Layout>
            <BankAccounts />
          </Layout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/settings">
        <ProtectedRoute>
          <Layout>
            <Settings />
          </Layout>
        </ProtectedRoute>
      </Route>
      
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
