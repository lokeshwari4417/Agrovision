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
    <div className="flex flex-col h-full bg-white border-r border-[#E9EDE6]">
      {/* Brand */}
      <div className="h-20 px-5 flex items-center justify-between border-b border-[#E9EDE6]">
        <Link to="/" onClick={onCloseMobile} className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#253F2D] flex items-center justify-center shrink-0 shadow-sm">
            <Leaf className="w-5 h-5 text-[#E6F0E5]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="font-extrabold text-[20px] text-[#253F2D] tracking-tight block leading-none">
                AgroVision
              </span>
              <span className="text-[13px] font-medium text-[#788278] block mt-1 truncate">
                Smart Agriculture
              </span>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-2 rounded-xl text-[#788278] hover:bg-[#FAF9F4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex p-2 rounded-xl text-[#788278] hover:bg-[#FAF9F4] hover:text-[#253F2D] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5" aria-label="Main navigation">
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
                `flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-[15px] font-semibold transition-all ${
                  isActive
                    ? 'bg-[#456B50] text-white shadow-sm'
                    : 'text-[#25352A] hover:bg-[#E6F0E5]/70 hover:text-[#253F2D]'
                } ${collapsed && !isMobile ? 'justify-center px-2.5' : ''}`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Local-only footer badge */}
      {(!collapsed || isMobile) && (
        <div className="p-4 m-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#253F2D]">
            <ShieldCheck className="w-4 h-4 text-[#456B50] shrink-0" />
            <span>100% Browser-Local</span>
          </div>
          <p className="text-[13px] text-[#788278] mt-1 leading-snug">
            Images &amp; farm data stay on your device.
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
    <div className="min-h-screen flex bg-[#FAF9F4] text-[#25352A]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[84px]' : 'w-72'
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#253F2D]/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-80 max-w-[85vw] h-full z-10 shadow-2xl">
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
        <header className="sticky top-0 z-30 h-20 bg-[#FAF9F4]/90 backdrop-blur-md border-b border-[#E9EDE6] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2.5 -ml-1 rounded-xl text-[#253F2D] hover:bg-[#E6F0E5] cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[15px] min-w-0">
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb.label} className="flex items-center gap-2 min-w-0">
                  {idx > 0 && <span className="text-[#8EAA86]">/</span>}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="text-[#788278] hover:text-[#253F2D] font-medium truncate"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-[#253F2D] font-bold truncate">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#E6F0E5] text-[#253F2D]">
              <span className="w-2 h-2 rounded-full bg-[#456B50]" />
              Local Inference Ready
            </span>
            <Link
              to="/reports"
              className="px-4 py-2 rounded-xl bg-[#456B50] text-white text-[14px] font-semibold hover:bg-[#253F2D] transition-colors"
            >
              Export PDF
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1380px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
