import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '../AppSidebar';
import { AuthProvider } from '@/contexts/AuthContext';

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <AuthProvider>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex-1 p-8 bg-background">
            <p className="text-muted-foreground">المحتوى الرئيسي هنا</p>
          </div>
        </div>
      </SidebarProvider>
    </AuthProvider>
  );
}
