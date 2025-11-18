import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '../AppSidebar';
import { AuthProvider } from '@/contexts/AuthContext';
import VoucherForm from '@/pages/VoucherForm';

export default function VoucherFormExample() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <AuthProvider>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1">
            <header className="flex items-center justify-between p-4 border-b">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </header>
            <main className="flex-1 overflow-auto p-6">
              <VoucherForm type="payment" />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </AuthProvider>
  );
}
