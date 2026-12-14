import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { AdminProtectedRoute } from "./components/admin/AdminProtectedRoute";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import { HomePage } from "./pages/HomePage";
import { isValidTemplateSlug } from "./types/order";

const AdminDashboardPage = lazy(() =>
  import("./pages/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);
const AdminCustomerDetailPage = lazy(() =>
  import("./pages/AdminCustomerDetailPage").then((m) => ({
    default: m.AdminCustomerDetailPage,
  })),
);
const AdminCustomersPage = lazy(() =>
  import("./pages/AdminCustomersPage").then((m) => ({
    default: m.AdminCustomersPage,
  })),
);
const AdminLoginPage = lazy(() =>
  import("./pages/AdminLoginPage").then((m) => ({
    default: m.AdminLoginPage,
  })),
);
const AdminOrderDetailPage = lazy(() =>
  import("./pages/AdminOrderDetailPage").then((m) => ({
    default: m.AdminOrderDetailPage,
  })),
);
const AdminOrdersPage = lazy(() =>
  import("./pages/AdminOrdersPage").then((m) => ({
    default: m.AdminOrdersPage,
  })),
);
const AdminSettingsPage = lazy(() =>
  import("./pages/AdminSettingsPage").then((m) => ({
    default: m.AdminSettingsPage,
  })),
);
const AdminTemplatesPage = lazy(() =>
  import("./pages/AdminTemplatesPage").then((m) => ({
    default: m.AdminTemplatesPage,
  })),
);
const CouplePortalPage = lazy(() =>
  import("./pages/CouplePortalPage").then((m) => ({
    default: m.CouplePortalPage,
  })),
);
const CustomerFormPage = lazy(() =>
  import("./pages/CustomerFormPage").then((m) => ({
    default: m.CustomerFormPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({
    default: m.NotFoundPage,
  })),
);
const PublicInvitationPage = lazy(() =>
  import("./pages/PublicInvitationPage").then((m) => ({
    default: m.PublicInvitationPage,
  })),
);

const LEGACY_TEMPLATE_SLUGS = new Set([
  "modern-classic",
  "aurelia",
  "elora",
  "roselle",
  "veloura",
  "sekar",
]);

function LegacyInvitationRedirect() {
  const { template = "", slug = "" } = useParams<{
    template: string;
    slug: string;
  }>();
  const location = useLocation();
  const cleanTemplate = template.trim().toLowerCase();
  const cleanSlug = slug.trim().toLowerCase();

  if (
    (isValidTemplateSlug(cleanTemplate) || LEGACY_TEMPLATE_SLUGS.has(cleanTemplate)) &&
    cleanSlug.length >= 3
  ) {
    return (
      <Navigate
        to={`/${cleanSlug}${location.search}${location.hash}`}
        replace
      />
    );
  }

  return <NotFoundPage />;
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 text-center text-[#40362f]">
      <div>
        <p className="font-['Italiana',serif] text-2xl text-[#28231f]">
          temu janji.
        </p>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
          Memuat halaman...
        </p>
      </div>
    </div>
  );
}

function RouteTitleSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === "/") {
      document.title = "Temu Janji Studio — Digital Wedding Invitation";
    } else if (pathname === "/studio/login") {
      document.title = "Masuk Studio — Temu Janji Studio";
    } else if (pathname === "/studio") {
      document.title = "Studio Management — Temu Janji Studio";
    } else if (pathname === "/studio/orders") {
      document.title = "Daftar Pesanan — Temu Janji Studio";
    } else if (pathname.startsWith("/studio/orders/")) {
      document.title = "Detail Pesanan — Temu Janji Studio";
    } else if (pathname === "/studio/customers") {
      document.title = "Daftar Pelanggan — Temu Janji Studio";
    } else if (pathname.startsWith("/studio/customers/")) {
      document.title = "Data Mempelai & Undangan — Temu Janji Studio";
    } else if (pathname === "/studio/templates") {
      document.title = "Katalog Tema — Temu Janji Studio";
    } else if (pathname === "/studio/settings") {
      document.title = "Pengaturan Studio — Temu Janji Studio";
    } else if (pathname.startsWith("/form/")) {
      document.title = "Formulir Data Undangan — Temu Janji Studio";
    } else if (pathname.startsWith("/kelola/")) {
      document.title = "Portal Mempelai — Temu Janji Studio";
    }
  }, [pathname]);

  return null;
}

function App() {
  return (
    <AdminAuthProvider>
      <RouteTitleSync />
      <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/studio/login" element={<AdminLoginPage />} />
        <Route
          path="/studio"
          element={
            <AdminProtectedRoute>
              <AdminDashboardPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/orders"
          element={
            <AdminProtectedRoute>
              <AdminOrdersPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/orders/:id"
          element={
            <AdminProtectedRoute>
              <AdminOrderDetailPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/customers"
          element={
            <AdminProtectedRoute>
              <AdminCustomersPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/customers/:orderId"
          element={
            <AdminProtectedRoute>
              <AdminCustomerDetailPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/templates"
          element={
            <AdminProtectedRoute>
              <AdminTemplatesPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/studio/settings"
          element={
            <AdminProtectedRoute>
              <AdminSettingsPage />
            </AdminProtectedRoute>
          }
        />
        <Route path="/form/:token" element={<CustomerFormPage />} />
        <Route path="/kelola/:token" element={<CouplePortalPage />} />
        <Route path="/:template/:slug" element={<LegacyInvitationRedirect />} />
        <Route path="/:slug" element={<PublicInvitationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
    </AdminAuthProvider>
  );
}

export default App;
