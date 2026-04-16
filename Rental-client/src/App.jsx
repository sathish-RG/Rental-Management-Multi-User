import React, { useEffect } from 'react'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import instance from './services/instance';
import Login from './auth/Login'
import Register from './auth/Register'
import Home from './pages/Home'
import { useDispatch } from 'react-redux'
import { ToastContainer } from 'react-toastify'
import Layout from './layout/Layout'
import { setUser } from './redux/features/auth/loginSlice'
import Notifications from './pages/Notifications'
import ManageUsers from './superAdmin/ManageUser'
import ProtectedRoute from './components/ProtectedRoute'
import NewRental from './pages/rentals/NewRental'
import ActiveRentals from './pages/rentals/ActiveRentals'
import RentalReturn from './pages/rentals/RentalReturn'
import RentalProducts from './pages/rentals/RentalProducts'
import RentalBillingHistory from './pages/rentals/RentalBillingHistory'
import RentalInward from './pages/rentals/RentalInward'
import RentalInwardHistory from './pages/rentals/RentalInwardHistory'
import RentalInwardDetails from './pages/rentals/RentalInwardDetails'
import UnifiedInward from './pages/UnifiedInward'
import UnifiedInwardHistory from './pages/UnifiedInwardHistory'
import RentalCustomers from './pages/rentals/RentalCustomers'
import ManageRentalSuppliers from './pages/rentals/ManageRentalSuppliers'
import RentalCategories from './pages/rentals/RentalCategories'
import ManageRentalItems from './pages/rentals/ManageRentalItems'
import RentalItemDetails from './pages/rentals/RentalItemDetails'
import ManageAccessories from './pages/rentals/ManageAccessories'
import SellingAccessories from './pages/rentals/SellingAccessories'
import AccessoryReport from './pages/reports/AccessoryReport'
import Reports from './pages/reports/Reports'
import ServiceMaintenance from './pages/ServiceMaintenance'
import PaymentAccounts from './pages/PaymentAccounts';
import PaymentAccountDetails from './pages/PaymentAccountDetails';
import RentalCustomerDetails from './pages/rentals/RentalCustomerDetails'
import VendorReports from './pages/VendorReports'
import VendorProductManagement from './pages/VendorProductManagement'
import Profile from './pages/Profile'
import CustomerServiceJobs from './pages/CustomerServiceJobs'
import CustomerServiceJobDetail from './pages/CustomerServiceJobDetail'
import ServiceCustomers from './pages/ServiceCustomers'
import ServiceCustomerDetails from './pages/ServiceCustomerDetails'
import { useHasFeature, useFeatures } from './context/FeaturesContext'

// Owner Admin Pages
import OwnerLogin from './pages/owner/OwnerLogin'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import TenantDetails from './pages/owner/TenantDetails'

/**
 * FeatureRoute — renders children only if the given feature is enabled.
 * If features are still loading, renders nothing (Layout already shows a spinner).
 * If the feature is disabled, redirects to home.
 */
const FeatureRoute = ({ feature, children }) => {
  const { loading } = useFeatures();
  const hasFeature = useHasFeature(feature);
  if (loading) return null; // Layout handles the loading spinner
  if (!hasFeature) return <Navigate to="/" replace />;
  return children;
};

// Static router — never rebuilt, so reloading any URL always resolves
const router = createBrowserRouter([
  // Public routes
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },

  // Owner routes
  { path: '/owner/login', element: <OwnerLogin /> },
  { path: '/owner/dashboard', element: <OwnerDashboard /> },
  { path: '/owner/tenant/:tenantId', element: <TenantDetails /> },

  // Protected tenant routes (wrapped in Layout)
  {
    path: '/',
    element: <Layout />,
    children: [
      { path: '/', element: <ProtectedRoute><Home /></ProtectedRoute> },
      { path: '/notifications', element: <ProtectedRoute><Notifications /></ProtectedRoute> },
      { path: '/manageuser', element: <ProtectedRoute><ManageUsers /></ProtectedRoute> },
      { path: '/profile', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: '/reports', element: <ProtectedRoute><Reports /></ProtectedRoute> },

      // --- PAYMENT ACCOUNTS ---
      { path: '/payment-accounts', element: <ProtectedRoute><FeatureRoute feature="payment_accounts"><PaymentAccounts /></FeatureRoute></ProtectedRoute> },
      { path: '/payment-accounts/:id', element: <ProtectedRoute><FeatureRoute feature="payment_accounts"><PaymentAccountDetails /></FeatureRoute></ProtectedRoute> },

      // --- RENTALS CORE ---
      { path: '/rentals/new', element: <ProtectedRoute><FeatureRoute feature="rentals_core"><NewRental /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/active', element: <ProtectedRoute><FeatureRoute feature="rentals_core"><ActiveRentals /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/billing-history', element: <ProtectedRoute><FeatureRoute feature="rentals_core"><RentalBillingHistory /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/return/:id', element: <ProtectedRoute><FeatureRoute feature="rentals_core"><RentalReturn /></FeatureRoute></ProtectedRoute> },

      // --- RENTAL PRODUCTS & INVENTORY ---
      { path: '/rentals/products', element: <ProtectedRoute><FeatureRoute feature="rental_products"><RentalProducts /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/products/:productId/items', element: <ProtectedRoute><FeatureRoute feature="rental_products"><ManageRentalItems /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/items/:itemId', element: <ProtectedRoute><FeatureRoute feature="rental_products"><RentalItemDetails /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/inward', element: <ProtectedRoute><FeatureRoute feature="rental_products"><UnifiedInward /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/inward-old', element: <ProtectedRoute><FeatureRoute feature="rental_products"><RentalInward /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/inward-history', element: <ProtectedRoute><FeatureRoute feature="rental_products"><UnifiedInwardHistory /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/inward/:id', element: <ProtectedRoute><FeatureRoute feature="rental_products"><RentalInwardDetails /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/categories', element: <ProtectedRoute><FeatureRoute feature="rental_products"><RentalCategories /></FeatureRoute></ProtectedRoute> },

      // --- RENTAL SUPPLIERS & VENDORS ---
      { path: '/rentals/suppliers', element: <ProtectedRoute><FeatureRoute feature="rental_suppliers"><ManageRentalSuppliers /></FeatureRoute></ProtectedRoute> },
      { path: '/vendor-reports', element: <ProtectedRoute><FeatureRoute feature="rental_suppliers"><VendorReports /></FeatureRoute></ProtectedRoute> },
      { path: '/vendor-reports/:supplierId/products', element: <ProtectedRoute><FeatureRoute feature="rental_suppliers"><VendorProductManagement /></FeatureRoute></ProtectedRoute> },

      // --- RENTAL CUSTOMERS ---
      { path: '/rentals/customers', element: <ProtectedRoute><FeatureRoute feature="rental_customers"><RentalCustomers /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/customers/:id', element: <ProtectedRoute><FeatureRoute feature="rental_customers"><RentalCustomerDetails /></FeatureRoute></ProtectedRoute> },

      // --- ACCESSORIES ---
      { path: '/rentals/reports/accessories', element: <ProtectedRoute><FeatureRoute feature="accessories"><AccessoryReport /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/products/:productId/accessories', element: <ProtectedRoute><FeatureRoute feature="accessories"><ManageAccessories /></FeatureRoute></ProtectedRoute> },
      { path: '/rentals/selling-accessories', element: <ProtectedRoute><FeatureRoute feature="accessories"><SellingAccessories /></FeatureRoute></ProtectedRoute> },

      // --- SERVICE & REPAIR ---
      { path: '/service-maintenance', element: <ProtectedRoute><FeatureRoute feature="service_maintenance"><ServiceMaintenance /></FeatureRoute></ProtectedRoute> },
      { path: '/service/jobs', element: <ProtectedRoute><FeatureRoute feature="service_repair"><CustomerServiceJobs /></FeatureRoute></ProtectedRoute> },
      { path: '/service/jobs/:id', element: <ProtectedRoute><FeatureRoute feature="service_repair"><CustomerServiceJobDetail /></FeatureRoute></ProtectedRoute> },
      { path: '/service/customers', element: <ProtectedRoute><FeatureRoute feature="service_repair"><ServiceCustomers /></FeatureRoute></ProtectedRoute> },
      { path: '/service/customers/:id', element: <ProtectedRoute><FeatureRoute feature="service_repair"><ServiceCustomerDetails /></FeatureRoute></ProtectedRoute> },
    ]
  }
]);

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedUser = localStorage.getItem("user");
        const savedToken = localStorage.getItem("token");

        if (savedUser && savedToken) {
          instance.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
          try {
            await instance.get('/auth/me');
            dispatch(setUser({ user: JSON.parse(savedUser), token: savedToken }));
          } catch (error) {
            console.error('Token validation failed:', error);
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('csrfToken');
            delete instance.defaults.headers.common['Authorization'];
            window.location.href = '/login';
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      }
    };
    initializeAuth();
  }, [dispatch]);

  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer
        position='bottom-right'
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  )
}

export default App