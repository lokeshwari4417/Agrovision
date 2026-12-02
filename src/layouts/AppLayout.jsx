import { useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  Leaf,
  BookOpen,
  FlaskConical,
  Sprout,
  Droplets,
  PackageCheck,
  CalendarCheck2,
  BarChart3,
  FileText,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { storageService } from '../services/storageService';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/disease-detection', label: 'AI Disease Detection', icon: ScanLine },
  { path: '/healthy-leaf', label: 'Healthy Leaf Check', icon: Leaf },
  { path: '/crops', label: 'Crop Information', icon: BookOpen },
  { path: '/soil-analysis', label: 'Soil Analysis', icon: FlaskConical },
  { path: '/crop-suitability', label: 'Crop Suitability', icon: Sprout },
  { path: '/irrigation', label: 'Smart Irrigation', icon: Droplets },
  { path: '/fertilizer', label: 'Fertilizer Assistant', icon: PackageCheck },
  { path: '/activities', label: 'Farm Activity Planner', icon: CalendarCheck2 },
  { path: '/analytics', label: 'Farm Analytics', icon: BarChart3 },
  { path: '/reports', label: 'Report Generator', icon: FileText },
  { path: '/settings', label: 'Settings & About', icon: Settings },
];

function getBreadcrumb(pathname) {
  if (pathname.startsWith('/crops/')) {
    const slug = pathname.split('/')[2] || '';
    return [
      { label: 'Dashboard', to: '/' },
      { label: 'Crop Information', to: '/crops' },
      { label: slug.charAt(0).toUpperCase() + slug.slice(1) },
    ];
  }
  const match = NAV_ITEMS.find((item) => item.path === pathname);
  if (!match || match.path === '/') {
    return [{ label: 'Dashboard' }];
  }
  return [{ label: 'Dashboard', to: '/' }, { label: match.label }];
}

function SidebarContent({ isMobile = false, collapsed, onToggleCollapse, onCloseMobile }) {
  return (
    <div className="flex flex-col h-full bg-white border-r border-[#E2EAE4]">
      {/* Brand */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2EAE4]">
        <Link to="/" onClick={onCloseMobile} className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#153D2B] flex items-center justify-center shrink-0 shadow-sm">
            <Leaf className="w-5 h-5 text-[#65B879]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="font-bold text-lg text-[#153D2B] tracking-tight block leading-none">
                AgroVision
              </span>
              <span className="text-[11px] font-medium text-[#55685D] block mt-0.5 truncate">
                Smart Agriculture AI
              </span>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-2 rounded-lg text-[#55685D] hover:bg-[#F7FAF5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex p-1.5 rounded-lg text-[#55685D] hover:bg-[#F7FAF5] hover:text-[#153D2B] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onCloseMobile}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#153D2B] text-white shadow-sm'
                    : 'text-[#24352B] hover:bg-[#DDF3E3]/60 hover:text-[#153D2B]'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Local-only footer badge */}
      {(!collapsed || isMobile) && (
        <div className="p-3 m-3 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#153D2B]">
            <ShieldCheck className="w-4 h-4 text-[#23834D] shrink-0" />
            <span>100% Browser-Local</span>
          </div>
          <p className="text-[11px] text-[#55685D] mt-1 leading-snug">
            Images &amp; farm data stay on your device. No external servers.
          </p>
        </div>
      )}
    </div>
  );
}

export default function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => storageService.getPreferences().sidebarCollapsed);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    storageService.savePreferences({ sidebarCollapsed: next });
  };

  const breadcrumbs = getBreadcrumb(location.pathname);

  return (
    <div className="min-h-screen flex bg-[#F7FAF5] text-[#24352B]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            <SidebarContent
              isMobile
              collapsed={false}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-[#E2EAE4] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-xl text-[#153D2B] hover:bg-[#F7FAF5] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb.label} className="flex items-center gap-1.5 min-w-0">
                  {idx > 0 && <span className="text-[#9AB8A2]">/</span>}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="text-[#55685D] hover:text-[#153D2B] font-medium truncate"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-[#153D2B] font-semibold truncate">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DDF3E3] text-[#153D2B]">
              <span className="w-2 h-2 rounded-full bg-[#23834D]" />
              Local Inference Ready
            </span>
            <Link
              to="/reports"
              className="px-3.5 py-1.5 rounded-xl bg-[#153D2B] text-white text-xs sm:text-sm font-semibold hover:bg-[#0F2D1F] transition-colors"
            >
              Export PDF
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
