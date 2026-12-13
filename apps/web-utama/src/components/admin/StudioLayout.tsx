import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../contexts/AdminAuthContext";

interface SidebarNavItem {
  id: string;
  label: string;
  to?: string;
  matchPrefix?: string;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: "overview", label: "Overview", to: "/studio" },
  {
    id: "orders",
    label: "Orders",
    to: "/studio/orders",
    matchPrefix: "/studio/orders",
  },
  {
    id: "customers",
    label: "Customers",
    to: "/studio/customers",
    matchPrefix: "/studio/customers",
  },
  {
    id: "templates",
    label: "Templates",
    to: "/studio/templates",
    matchPrefix: "/studio/templates",
  },
  {
    id: "settings",
    label: "Settings",
    to: "/studio/settings",
    matchPrefix: "/studio/settings",
  },
];

interface StudioLayoutProps {
  headerLabel: string;
  children: ReactNode;
}

export function StudioLayout({ headerLabel, children }: StudioLayoutProps) {
  const { adminProfile, user, signOut } = useAdminAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const adminDisplayName =
    adminProfile?.displayName ?? user?.email ?? "Studio Owner";

  const isItemActive = (item: SidebarNavItem): boolean => {
    if (!item.to) return false;
    if (item.matchPrefix) {
      return pathname === item.to || pathname.startsWith(`${item.matchPrefix}/`);
    }
    return pathname === item.to;
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      navigate("/studio/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f6f1] text-[#40362f] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-[#e9e0d5] bg-[#f1ede5]/75 px-6 py-8 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="border-b border-[#e9e0d5] pb-6">
            <Link to="/studio" className="block">
              <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
                temu janji.
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e8175]">
                Studio Management
              </p>
            </Link>
          </div>

          <nav aria-label="Navigasi Studio" className="mt-8 space-y-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const active = isItemActive(item);

              if (item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition ${
                      active
                        ? "border-l-2 border-[#c8b28d] bg-[#f8f6f1] text-[#28231f]"
                        : "text-[#40362f]/80 hover:bg-[#f8f6f1]/60 hover:text-[#28231f]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#c8b28d]" />
                    )}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="Tersedia pada tahap pengembangan berikutnya"
                  className="flex w-full cursor-not-allowed items-center justify-between px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.16em] text-[#8e8175]/70"
                >
                  <span>{item.label}</span>
                  <span className="border border-[#e9e0d5] px-1.5 py-0.5 text-[9px] tracking-[0.12em] text-[#8e8175]">
                    Soon
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#e9e0d5] pt-5">
          <Link
            to="/"
            className="inline-block text-[11px] uppercase tracking-[0.16em] text-[#8e8175] transition hover:text-[#40362f]"
          >
            Lihat Website Publik →
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-col">
        {/* Top Header */}
        <header className="border-b border-[#e9e0d5] bg-[#f8f6f1]/95 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="lg:hidden">
              <Link to="/studio" className="block">
                <p className="font-['Italiana',serif] text-2xl leading-none text-[#28231f]">
                  temu janji.
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                  Studio Management
                </p>
              </Link>
            </div>

            <div className="hidden lg:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
                {headerLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8e8175]">
                  Admin Terverifikasi
                </p>
                <p className="text-xs font-medium text-[#28231f]">
                  {adminDisplayName}
                </p>
              </div>

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="inline-flex min-h-[40px] cursor-pointer items-center border border-[#40362f]/30 bg-transparent px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#40362f] transition hover:border-[#40362f] hover:bg-[#40362f] hover:text-[#f8f6f1] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? "Keluar..." : "Logout"}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Bar */}
          <nav
            aria-label="Navigasi Studio Mobile"
            className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const active = isItemActive(item);

              if (item.to) {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    className={`shrink-0 border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${
                      active
                        ? "border-[#c8b28d] bg-[#f1ede5] text-[#28231f]"
                        : "border-[#e9e0d5] text-[#40362f]/80 hover:border-[#c8b28d]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <span
                  key={item.id}
                  aria-disabled="true"
                  className="shrink-0 border border-[#e9e0d5] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8e8175]/70"
                >
                  {item.label}
                </span>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
