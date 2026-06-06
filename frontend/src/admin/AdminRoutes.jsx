import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import AdminLogin from './AdminLogin';
import AdminRegister from './AdminRegister';
import ProtectedRoute from './ProtectedRoute';
import Dashboard from './pages/Dashboard';
import CategoriesAdmin from './pages/CategoriesAdmin';
import ProductsAdmin from './pages/ProductsAdmin';
import ProductFormAdmin from './pages/ProductFormAdmin';
import GalleryAdmin from './pages/GalleryAdmin';
import CinematicAdmin from './pages/CinematicAdmin';
import SettingsAdmin from './pages/SettingsAdmin';
import MessagesAdmin from './pages/MessagesAdmin';
import OrdersAdmin from './pages/OrdersAdmin';
import OrderDetailAdmin from './pages/OrderDetailAdmin';
import OrderFormAdmin from './pages/OrderFormAdmin';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route path="register" element={<AdminRegister />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<CategoriesAdmin />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="products/new" element={<ProductFormAdmin />} />
          <Route path="products/:id/edit" element={<ProductFormAdmin />} />
          <Route path="orders" element={<OrdersAdmin />} />
          <Route path="orders/new" element={<OrderFormAdmin />} />
          <Route path="orders/:id" element={<OrderDetailAdmin />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="cinematic" element={<CinematicAdmin />} />
          <Route path="messages" element={<MessagesAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
