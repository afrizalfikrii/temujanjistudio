import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AdminProtectedRoute } from "./components/admin/AdminProtectedRoute";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminCustomerDetailPage } from "./pages/AdminCustomerDetailPage";
import { AdminCustomersPage } from "./pages/AdminCustomersPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminOrderDetailPage } from "./pages/AdminOrderDetailPage";
import { AdminOrdersPage } from "./pages/AdminOrdersPage";
import { AdminSettingsPage } from "./pages/AdminSettingsPage";
import { AdminTemplatesPage } from "./pages/AdminTemplatesPage";
import { CouplePortalPage } from "./pages/CouplePortalPage";
import { CustomerFormPage } from "./pages/CustomerFormPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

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
    } else {
      document.title = "Halaman Tidak Ditemukan — Temu Janji Studio";
    }
  }, [pathname]);

  return null;
}

function App() {
  return (
    <AdminAuthProvider>
      <RouteTitleSync />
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
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AdminAuthProvider>
  );
}

export default App;
