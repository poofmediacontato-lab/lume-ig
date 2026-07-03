import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Package, 
  Zap,
  History,
  Truck, 
  Settings, 
  Cloud,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { TabType } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  syncing: boolean;
  collapsed?: boolean;
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, syncing, collapsed = false }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isCollapsed, setIsCollapsed] = React.useState(collapsed);
  const { signOut, user } = useAuth();

  // Sync external collapsed prop with internal state
  React.useEffect(() => {
    setIsCollapsed(collapsed);
  }, [collapsed]);

  const menuItems: { id: TabType; icon: React.ElementType; label: string }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'recipes', icon: BookOpen, label: 'Fichas Técnicas' },
    { id: 'products', icon: Zap, label: 'Produtos' },
    { id: 'inventory', icon: Package, label: 'Estoque' },
    { id: 'sales', icon: History, label: 'Vendas' },
    
    { id: 'operations', icon: Truck, label: 'Operações' },
    { id: 'settings', icon: Settings, label: 'Configurações' },
  ];

  const sidebarWidth = isCollapsed ? 'w-20 px-3' : 'w-72 p-6';
  const mainMargin = isCollapsed ? 'md:ml-20' : 'md:ml-72';

  const NavContent = () => (
    <>
      <div className={`flex items-center mb-10 ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-2'}`}>
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
          <span className="text-primary-foreground font-bold text-xl">L</span>
        </div>
        {!isCollapsed && <h1 className="text-2xl font-bold text-gradient">Lume</h1>}
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center rounded-2xl transition-all duration-300 ${
              isCollapsed ? 'justify-center px-2 py-3.5' : 'gap-3 px-4 py-3.5'
            } ${
              activeTab === item.id 
              ? 'bg-secondary text-primary shadow-inner border border-border' 
              : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
            }`}
            title={isCollapsed ? item.label : undefined}
          >
            <item.icon size={22} />
            {!isCollapsed && <span className="font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={`pt-6 border-t border-border space-y-2 ${isCollapsed ? 'px-0' : ''}`}>
        {!isCollapsed && user && (
          <div className="px-4 py-2 text-xs text-muted-foreground truncate">
            {user.email}
          </div>
        )}
        <button 
          onClick={signOut}
          className={`w-full flex items-center text-muted-foreground hover:text-destructive transition-colors ${
            isCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-4 py-3'
          }`}
          title={isCollapsed ? 'Sair do Lume' : undefined}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Sair do Lume</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col ${sidebarWidth} bg-sidebar border-r border-sidebar-border fixed inset-y-0 transition-all duration-300`}>
        <NavContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-8 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-md cursor-pointer hover:scale-110 transition-transform"
          title={isCollapsed ? 'Expandir menu' : 'Colapsar menu'}
        >
          {isCollapsed ? <ChevronRight size={14} className="text-primary-foreground" /> : <ChevronLeft size={14} className="text-primary-foreground" />}
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar p-6 border-r border-sidebar-border flex flex-col animate-slide-in-left">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Mobile Top Header */}
      <header className="md:hidden glass fixed top-0 inset-x-0 z-50 h-16 px-4 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold">L</span>
          </div>
          <span className="font-bold text-xl">Lume</span>
        </div>
        <div className="flex items-center gap-4">
          {syncing && <Cloud size={18} className="text-primary animate-pulse" />}
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${mainMargin} mb-20 md:mb-0 p-4 md:p-8 pt-20 md:pt-8 animate-fade-in transition-all duration-300`}>
        <div className="hidden md:flex justify-end mb-6">
          <div className="flex items-center gap-2 bg-sidebar/50 px-3 py-1.5 rounded-full border border-border">
            <Cloud size={14} className={syncing ? "text-primary animate-pulse" : "text-muted-foreground"} />
            <span className="text-xs text-muted-foreground">{syncing ? "Sincronizando..." : "Na nuvem"}</span>
          </div>
        </div>
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden glass fixed bottom-0 inset-x-0 z-50 h-16 flex items-center justify-around border-t border-border px-2 rounded-t-3xl">
        {menuItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === item.id ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </button>
        ))}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 text-muted-foreground"
        >
          <Menu size={20} />
          <span className="text-[10px] mt-1 font-medium">Menu</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
