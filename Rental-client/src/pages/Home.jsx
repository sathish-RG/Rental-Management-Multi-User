import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../redux/features/auth/loginSlice';
import {
  Package, Users, ShoppingCart, AlertTriangle, TrendingUp, TrendingDown,
  DollarSign, Activity, UserPlus, FileText, Bell, Settings,
  Calendar, Clock, CheckCircle, XCircle, Eye, Edit, Trash2, ArrowRight,
  ShieldCheck, Database, Search, Loader2, Image as ImageIcon
} from 'lucide-react';
import productService from '../services/productService';
import billApiService from '../services/billApiService';
import customerService from '../services/customerService';
import rentalService from '../services/rentalService';
import rentalProductService from '../services/rentalProductService';
import rentalCustomerService from '../services/rentalCustomerService';
import customerServiceJobService from '../services/customerServiceJobService';
import RentalNotificationCard from '../components/RentalNotificationCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useHasFeature } from '../context/FeaturesContext';

const Home = () => {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);

  // Features
  const hasRentals = useHasFeature('rentals_core');
  const hasRentalProducts = useHasFeature('rental_products');
  const hasRentalCustomers = useHasFeature('rental_customers');
  const hasProductSales = useHasFeature('product_sales');
  const hasRepair = useHasFeature('service_repair');

  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ products: [], rentalProducts: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  // Debounced search logic
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        handleSearch();
      } else {
        setSearchResults({ products: [], rentalProducts: [] });
        setShowSearchResults(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = async () => {
    setIsSearching(true);
    setShowSearchResults(true);
    try {
      const [productsRes, rentalProductsRes] = await Promise.all([
        hasProductSales ? productService.getAllProducts({ search: searchQuery }).catch(() => ([])) : Promise.resolve([]),
        hasRentalProducts ? rentalProductService.getAllRentalProducts({ search: searchQuery }).catch(() => ([])) : Promise.resolve([])
      ]);

      const products = Array.isArray(productsRes.products) ? productsRes.products : (Array.isArray(productsRes) ? productsRes : []);
      const rentalProducts = Array.isArray(rentalProductsRes.rentalProducts) ? rentalProductsRes.rentalProducts : (Array.isArray(rentalProductsRes) ? rentalProductsRes : []);

      setSearchResults({
        products: products.slice(0, 5),
        rentalProducts: rentalProducts.slice(0, 5)
      });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const formatCategory = (category) => {
    if (!category) return 'No Category';
    if (typeof category === 'string') return category;
    if (typeof category === 'object') {
      if (category.name) return category.name;
      if (category.label) return category.label;
    }
    return 'No Category';
  };

  // Helper function to get display quantity
  const getDisplayQuantity = (product) => {
    if (product.unit === 'liter') {
      return (product.quantity / 1000).toFixed(2);
    } else if (product.unit === 'kilogram') {
      return (product.quantity / 1000).toFixed(2);
    } else {
      return product.quantity || 0;
    }
  };

  // Helper function to get display unit
  const getDisplayUnit = (product) => {
    if (product.unit === 'liter') {
      return 'L';
    } else if (product.unit === 'kilogram') {
      return 'KG';
    } else {
      return 'PCS';
    }
  };

  const renderDashboardSearch = () => (
    <div className="mt-6 relative max-w-2xl group">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {isSearching ? (
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          )}
        </div>
        <input
          type="text"
          placeholder="Search for products, rentals, or inventory..."
          className="w-full pl-11 pr-4 py-3.5 bg-background border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all shadow-sm text-base group-hover:shadow-md"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery.trim().length >= 2 && setShowSearchResults(true)}
        />
      </div>

      {/* Floating Search Results Dropdown */}
      {showSearchResults && (
        <div className="absolute mt-2 w-full bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Search Results</span>
            <button
              onClick={() => setShowSearchResults(false)}
              className="p-1 hover:bg-muted rounded-full transition-colors"
            >
              <XCircle className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto p-2 space-y-4">
            {/* Regular Products Section */}
            {searchResults.products.length > 0 && (
              <div>
                <h4 className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary/70 mb-1">Sales Products</h4>
                <div className="space-y-1">
                  {searchResults.products.map(product => (
                    <div
                      key={product._id}
                      onClick={() => navigate('/products', { state: { search: product.name } })}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{product.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{formatCategory(product.category)} • ₹{product.price}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rental Products Section */}
            {searchResults.rentalProducts.length > 0 && (
              <div>
                <h4 className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-purple-600/70 mb-1">Rental Products</h4>
                <div className="space-y-1">
                  {searchResults.rentalProducts.map(product => (
                    <div
                      key={product._id}
                      onClick={() => navigate('/rentals/products', { state: { search: product.name } })}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors cursor-pointer group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                        <Activity className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{product.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">{product.category?.name || 'Uncategorized'} • ₹{product.rentalRate?.daily}/day</p>
                      </div>
                      <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchResults.products.length === 0 && searchResults.rentalProducts.length === 0 && !isSearching && (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">No matching products found.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch data based on user role
      const role = user?.role?.toLowerCase();
      let data = {};

      if (role === 'superadmin' || role === 'staff') {
        data = await fetchSuperAdminData();
      } else if (role === 'stockmanager') {
        data = await fetchStockManagerData();
      } else if (role === 'billcounter') {
        data = await fetchBillCounterData();
      }

      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuperAdminData = async () => {
    try {
      const safeFetch = (promise, fallback) => promise.catch(e => {
        console.warn('Feature fetch skipped/failed', e);
        return fallback;
      });

      const [products, customers, bills, stats, rentalStats, rentals, rentalNotifications, rentalProducts, billStats, rentalCustomers, serviceStats, recentServiceJobs] = await Promise.all([
        hasProductSales ? safeFetch(productService.getAllProducts(), { products: [], pagination: { total: 0 } }) : Promise.resolve({ products: [], pagination: { total: 0 } }),
        hasProductSales ? safeFetch(customerService.getAllCustomers(), { customers: [], total: 0 }) : Promise.resolve({ customers: [], total: 0 }),
        hasProductSales ? safeFetch(billApiService.getAllBills(), { bills: [] }) : Promise.resolve({ bills: [] }),
        hasProductSales ? safeFetch(productService.getProductStats(), { total: 0 }) : Promise.resolve({ total: 0 }),
        hasRentals ? safeFetch(rentalService.getRentalStats(), { activeRentals: 0, completedRentals: 0, totalRevenue: 0 }) : Promise.resolve({ activeRentals: 0, completedRentals: 0, totalRevenue: 0 }),
        hasRentals ? safeFetch(rentalService.getAllRentals(), []) : Promise.resolve([]),
        hasRentals ? safeFetch(rentalService.getRentalNotifications(), { notifications: [] }) : Promise.resolve({ notifications: [] }),
        hasRentalProducts ? safeFetch(rentalProductService.getAllRentalProducts(), { rentalProducts: [], total: 0 }) : Promise.resolve({ rentalProducts: [], total: 0 }),
        hasProductSales ? safeFetch(billApiService.getBillStats(), { totalPendingAmount: 0, pendingPayments: 0 }) : Promise.resolve({ totalPendingAmount: 0, pendingPayments: 0 }),
        hasRentalCustomers ? safeFetch(rentalCustomerService.getAllRentalCustomers(), { rentalCustomers: [], total: 0 }) : Promise.resolve({ rentalCustomers: [], total: 0 }),
        hasRepair ? safeFetch(customerServiceJobService.getJobStats(), { totalJobs: 0, pendingApproval: 0, totalRevenue: 0 }) : Promise.resolve({ totalJobs: 0, pendingApproval: 0, totalRevenue: 0 }),
        hasRepair ? safeFetch(customerServiceJobService.getJobs({ limit: 5 }), { jobs: [] }) : Promise.resolve({ jobs: [] })
      ]);
      const allProducts = Array.isArray(products.products) ? products.products : (Array.isArray(products) ? products : []);
      const allRentalProducts = Array.isArray(rentalProducts.rentalProducts) ? rentalProducts.rentalProducts : (Array.isArray(rentalProducts) ? rentalProducts : []);

      const salesCustomers = Array.isArray(customers.customers) ? customers.customers : (Array.isArray(customers) ? customers : []);
      const rentalCustomersList = Array.isArray(rentalCustomers.rentalCustomers) ? rentalCustomers.rentalCustomers : (Array.isArray(rentalCustomers) ? rentalCustomers : []);

      console.log('--- DEBUG COUNTS ---');
      console.log('Sales Products Total:', products.pagination?.total || allProducts.length);
      console.log('Rental Products Total:', rentalProducts.total || allRentalProducts.length);
      console.log('Sales Customers Total:', customers.total || salesCustomers.length);
      console.log('Rental Customers Total:', rentalCustomers.total || rentalCustomersList.length);

      // Combine regular and rental counts (using total counts from API to handle pagination)
      const totalProductsCount = (products.pagination?.total || allProducts.length) + (rentalProducts.total || allRentalProducts.length);
      const totalCustomersCount = (customers.total || salesCustomers.length) + (rentalCustomers.total || rentalCustomersList.length);

      // Use backend stats for accurate values
      const rentalInventoryValue = rentalStats?.totalInventoryValue || 0;
      const rentalPendingAmount = rentalStats?.rentalPendingAmount || 0;

      // Combine out of stock items from both regular products and rental products
      const outOfStockRegularProducts = allProducts.filter(p => p.quantity === 0).map(p => ({
        ...p,
        _type: 'regular',
        displayQuantity: 0
      }));

      const outOfStockRentalProducts = allRentalProducts.filter(p => p.availableQuantity === 0).map(p => ({
        ...p,
        _type: 'rental',
        displayQuantity: 0,
        quantity: 0 // For consistency with regular products
      }));

      const combinedOutOfStock = [...outOfStockRegularProducts, ...outOfStockRentalProducts];

      return {
        products: allProducts,
        customers: salesCustomers, // Keep mostly for other usages if any
        rentalCustomers: rentalCustomersList, // Store rental customers
        totalCustomersCount: totalCustomersCount, // Use this for the card
        bills: Array.isArray(bills.bills) ? bills.bills : (Array.isArray(bills) ? bills : []),
        rentalBillsCount: (Array.isArray(rentals) ? rentals : []).length, // Rental bills count
        rentalInventoryValue: rentalInventoryValue, // Rental inventory value
        rentalPendingAmount: rentalPendingAmount, // Rental pending payments
        stats: {
          ...(stats || productService.calculateStats(allProducts)),
          total: totalProductsCount // Use combined total
        },
        billStats: billStats || { totalPendingAmount: 0, pendingPayments: 0 },
        recentBills: (Array.isArray(bills.bills) ? bills.bills : (Array.isArray(bills) ? bills : [])).slice(0, 5),
        recentCustomers: salesCustomers.slice(0, 5),
        lowStockProducts: allProducts.filter(p => p.quantity > 0 && p.quantity <= 10).sort((a, b) => a.quantity - b.quantity),
        availableInventory: allProducts.filter(p => p.quantity > 10).sort((a, b) => b.quantity - a.quantity), // Healthy stock
        outOfStockProducts: combinedOutOfStock,
        rentalStats: rentalStats || { activeRentals: 0, completedRentals: 0, totalRevenue: 0 },
        recentRentals: (Array.isArray(rentals) ? rentals : []).slice(0, 5),
        returnNotifications: (Array.isArray(rentalNotifications?.notifications) ? rentalNotifications.notifications : []),
        serviceStats: serviceStats || { totalJobs: 0, pendingApproval: 0, totalRevenue: 0 },
        recentServiceJobs: recentServiceJobs?.jobs || recentServiceJobs || []
      };
    } catch (err) {
      console.error("fetchSuperAdminData error:", err);
      return {};
    }
  };

  const fetchStockManagerData = async () => {
    try {
      const safeFetch = (promise, fallback) => promise.catch(() => fallback);
      const [products, categories, rentalProducts] = await Promise.all([
        hasProductSales ? safeFetch(productService.getAllProducts(), { products: [] }) : Promise.resolve({ products: [] }),
        hasProductSales ? safeFetch(productService.getCategories(), { categories: [] }) : Promise.resolve({ categories: [] }),
        hasRentalProducts ? safeFetch(rentalProductService.getAllRentalProducts(), { rentalProducts: [] }) : Promise.resolve({ rentalProducts: [] })
      ]);

      const productsData = Array.isArray(products.products) ? products.products : (Array.isArray(products) ? products : []);
      const allRentalProducts = Array.isArray(rentalProducts.rentalProducts) ? rentalProducts.rentalProducts : (Array.isArray(rentalProducts) ? rentalProducts : []);

      return {
        products: productsData,
        categories: Array.isArray(categories.categories) ? categories.categories : (Array.isArray(categories) ? categories : []),
        lowStockProducts: productsData.filter(p => p.quantity > 0 && p.quantity <= 10).sort((a, b) => a.quantity - b.quantity),
        availableInventory: productsData.filter(p => p.quantity > 10).sort((a, b) => b.quantity - a.quantity),
        stats: {
          ...productService.calculateStats(productsData),
          total: (products.pagination?.total || productsData.length) + (rentalProducts.total || allRentalProducts.length)
        },
        outOfStockProducts: productsData.filter(p => p.quantity === 0)
      };
    } catch (err) {
      console.error("fetchStockManagerData error:", err);
      return {};
    }
  };

  const fetchBillCounterData = async () => {
    try {
      const safeFetch = (promise, fallback) => promise.catch(() => fallback);
      const [customers, bills, billStats] = await Promise.all([
        hasProductSales ? safeFetch(customerService.getAllCustomers(), { customers: [] }) : Promise.resolve({ customers: [] }),
        hasProductSales ? safeFetch(billApiService.getAllBills(), { bills: [] }) : Promise.resolve({ bills: [] }),
        hasProductSales ? safeFetch(billApiService.getBillStats(), { totalPendingAmount: 0, pendingPayments: 0 }) : Promise.resolve({ totalPendingAmount: 0, pendingPayments: 0 })
      ]);

      const billsData = Array.isArray(bills.bills) ? bills.bills : (Array.isArray(bills) ? bills : []);
      const customersData = Array.isArray(customers.customers) ? customers.customers : (Array.isArray(customers) ? customers : []);

      return {
        customers: customersData,
        totalCustomersCount: customers.total || customersData.length, // Bill counter sees only bill customers
        bills: billsData,
        billStats: billStats || { totalPendingAmount: 0, pendingPayments: 0 },
        recentBills: billsData.slice(0, 10),
        pendingPayments: billsData.filter(bill => bill.paymentStatus !== 'paid')
      };
    } catch (err) {
      console.error("fetchBillCounterData error:", err);
      return {};
    }
  };
  // ... existing render functions ...
  const renderSuperAdminDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div className="flex-1">
          <h1 className="section-title">Welcome back, {user?.username}!</h1>
          <p className="text-muted-foreground mt-1 text-lg">Super Admin Dashboard - Full System Overview</p>

          {renderDashboardSearch()}
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2.5 rounded-xl border border-primary/20">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]"></div>
            <span className="text-sm font-bold text-primary uppercase tracking-wider">System Active</span>
          </div>
          <span className="inline-flex items-center bg-muted/50 px-3 py-1.5 rounded-full text-[10px] font-bold text-muted-foreground border border-border uppercase tracking-widest">
            <Clock className="w-3 h-3 mr-2" />
            Updated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-primary cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'inventory' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <Package className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.stats?.total || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Products (Sales + Rental)</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-indigo-500 cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'customers' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl">
                <Users className="w-5 h-5 text-indigo-500" />
              </div>
            </div>
            <div className="mt-4">
              {/* Display Rental Customers Count */}
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.totalCustomersCount || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Customers (Sales + Rental)</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-blue-500 cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'rentals' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-blue-500/10 rounded-xl">
                <FileText className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.rentalBillsCount || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Rental Bills</p>
            </div>
          </CardContent>
        </Card>


        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-destructive cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'rentals' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-destructive/10 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-destructive">₹{(dashboardData.rentalPendingAmount || 0).toLocaleString()}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Rental Pending Payments</p>
            </div>
          </CardContent>
        </Card>

        {/* Missing Profit Card */}
        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-orange-500 cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-950/20 shadow-sm"
          onClick={() => navigate('/reports', { state: { activeTab: 'customers' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-orange-500/10 rounded-xl">
                <TrendingDown className="w-5 h-5 text-orange-500" />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                <Activity className="w-3 h-3" />
                View Details
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-orange-600 dark:text-orange-400">
                ₹{(dashboardData.rentalStats?.totalMissingProfit || 0).toLocaleString()}
              </h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Reduced Amount (Loss)</p>
            </div>
          </CardContent>
        </Card>

        {/* Rental Inventory Value Card */}
        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-emerald-500 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/20 shadow-sm"
          onClick={() => navigate('/reports', { state: { activeTab: 'inventory' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                <Database className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full uppercase tracking-tighter">
                <ShieldCheck className="w-3 h-3" />
                Live Value
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                ₹{(dashboardData.rentalInventoryValue || 0).toLocaleString()}
              </h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Rental Inventory Value</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rental Metrics */}
      {hasRentals && (
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center font-bold">
              <div className="p-2 bg-blue-500/10 rounded-lg mr-3">
                <Activity className="w-5 h-5 text-blue-500" />
              </div>
              Rental Operations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-primary/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Activity className="w-5 h-5 text-primary" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">{dashboardData.rentalStats?.activeRentals || 0}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Active Rentals</p>
                </div>
              </div>

              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-emerald-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">{dashboardData.rentalStats?.completedRentals || 0}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Completed Rentals</p>
                </div>
              </div>

              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-indigo-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-indigo-500/10 rounded-xl">
                    <DollarSign className="w-5 h-5 text-indigo-500" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">₹{(dashboardData.rentalStats?.totalRevenue || 0).toLocaleString()}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Rental Revenue</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Service & Repair Metrics */}
      {hasRepair && (
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center font-bold">
              <div className="p-2 bg-orange-500/10 rounded-lg mr-3">
                <Settings className="w-5 h-5 text-orange-500" />
              </div>
              Service & Repair Operations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-orange-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-orange-500/10 rounded-xl">
                    <Settings className="w-5 h-5 text-orange-500" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">{dashboardData.serviceStats?.totalJobs || 0}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Service Jobs</p>
                </div>
              </div>

              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-yellow-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-yellow-500/10 rounded-xl">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                  {dashboardData.serviceStats?.pendingApproval > 0 && (
                    <span className="badge badge-destructive">Action Required</span>
                  )}
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">{dashboardData.serviceStats?.pendingApproval || 0}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Awaiting Approval</p>
                </div>
              </div>

              <div className="bg-muted/30 p-5 rounded-2xl border border-border shadow-sm group hover:border-emerald-500/30 transition-all">
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <DollarSign className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-3xl font-bold">₹{(dashboardData.serviceStats?.totalRevenue || 0).toLocaleString()}</h3>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Service Revenue</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Service Jobs Section */}
      {hasRepair && (
        <Card className="border-border overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-xl flex items-center font-bold">
              <div className="p-2 bg-orange-500/10 rounded-lg mr-3">
                <Settings className="w-5 h-5 text-orange-500" />
              </div>
              Recent Service Jobs
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/service/jobs')}
              className="text-primary hover:bg-primary/5"
            >
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.recentServiceJobs?.length > 0 ? (
                dashboardData.recentServiceJobs.map((job) => (
                  <div 
                    key={job._id} 
                    onClick={() => navigate(`/service/jobs/${job._id}`)}
                    className="flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 rounded-2xl border border-border transition-all group cursor-pointer"
                  >
                    <div className="flex items-center space-x-4 min-w-0">
                      <div className="p-3 bg-card rounded-xl border border-border group-hover:scale-110 transition-transform shadow-sm">
                        <Settings className="w-6 h-6 text-orange-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-foreground truncate">{job.jobId} - {job.productName}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {job.customerName || job.customerId?.name || 'Walk-in'} • {new Date(job.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={cn(
                        "badge",
                        job.jobStatus === 'completed' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                        job.jobStatus === 'awaiting_approval' ? "bg-rose-500/10 text-rose-400 border-rose-400/20 anima-pulse" :
                        "bg-blue-500/10 text-blue-500 border-blue-500/20"
                      )}>
                        {job.jobStatus?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 flex flex-col items-center justify-center bg-muted/20 rounded-2xl border-2 border-dashed border-border">
                  <p className="text-sm font-bold opacity-50">No service jobs yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory & Low Stock Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Low Stock Attention */}
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg flex items-center font-bold text-destructive">
              <AlertTriangle className="w-5 h-5 mr-3" />
              Low Stock
            </CardTitle>
            <span className="badge badge-destructive">
              {dashboardData.lowStockProducts?.length || 0} items
            </span>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.lowStockProducts?.slice(0, 20).map((product, index) => (
                <div key={product._id || index} className="flex items-center justify-between p-3 bg-background hover:bg-muted/50 rounded-xl border border-destructive/10 transition-all group shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-destructive/10 rounded-lg group-hover:scale-110 transition-transform">
                      <Package className="w-5 h-5 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{product.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{formatCategory(product.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-destructive">
                      {getDisplayQuantity(product)} {getDisplayUnit(product)}
                    </p>
                    <p className="text-[10px] text-destructive/70 font-bold uppercase">Critical</p>
                  </div>
                </div>
              ))}
              {(!dashboardData.lowStockProducts || dashboardData.lowStockProducts.length === 0) && (
                <div className="text-center py-12 flex flex-col items-center">
                  <CheckCircle className="w-10 h-10 text-emerald-500/30 mb-3" />
                  <p className="text-sm font-bold opacity-50">Stock level healthy</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Out of Stock */}
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg flex items-center font-bold text-destructive">
              <XCircle className="w-5 h-5 mr-3" />
              Empty Stock
            </CardTitle>
            <span className="badge badge-destructive">
              {dashboardData.outOfStockProducts?.length || 0} items
            </span>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.outOfStockProducts?.slice(0, 20).map((product, index) => (
                <div key={product._id || index} className="flex items-center justify-between p-3 bg-background hover:bg-muted/50 rounded-xl border border-destructive/10 transition-all group shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-destructive/20 rounded-lg group-hover:scale-110 transition-transform">
                      <XCircle className="w-5 h-5 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-foreground truncate">{product.name}</p>
                        {product._type === 'rental' && (
                          <span className="badge badge-secondary px-1 text-[8px]">Rental</span>
                        )}
                      </div>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{formatCategory(product.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-destructive text-lg">0</p>
                    <p className="text-[10px] text-destructive/70 font-bold uppercase">Restock</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Available Inventory */}
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg flex items-center font-bold text-emerald-600">
              <Package className="w-5 h-5 mr-3" />
              Healthy Stock
            </CardTitle>
            <span className="badge badge-primary bg-emerald-500 text-white">
              {dashboardData.availableInventory?.length || 0} items
            </span>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.availableInventory?.slice(0, 20).map((product, index) => (
                <div key={product._id || index} className="flex items-center justify-between p-3 bg-background hover:bg-emerald-500/5 rounded-xl border border-emerald-500/10 transition-all group shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-emerald-500/10 rounded-lg group-hover:scale-110 transition-transform">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{product.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{formatCategory(product.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">
                      {getDisplayQuantity(product)} {getDisplayUnit(product)}
                    </p>
                    <p className="text-[10px] text-emerald-600/70 font-bold uppercase">Optimal</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderStockManagerDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div className="flex-1">
          <h1 className="section-title">Welcome back, {user?.username}!</h1>
          <p className="text-muted-foreground mt-1 text-lg">Stock Manager Dashboard - Inventory Management</p>
          {renderDashboardSearch()}
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-2 bg-blue-500/10 px-4 py-2.5 rounded-xl border border-blue-500/20">
            <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
            <span className="text-sm font-bold text-blue-500 uppercase tracking-wider">Inventory Active</span>
          </div>
          <span className="inline-flex items-center bg-muted/50 px-3 py-1.5 rounded-full text-[10px] font-bold text-muted-foreground border border-border uppercase tracking-widest">
            <Clock className="w-3 h-3 mr-2" />
            Updated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-blue-500 cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'inventory' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-blue-500/10 rounded-xl">
                <Package className="w-5 h-5 text-blue-500" />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.stats?.total || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Products (Sales + Rental)</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-300 border-l-4 border-l-amber-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-amber-500/10 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              </div>
              <span className="badge badge-secondary bg-amber-500 text-white">Alert</span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.stats?.lowStock || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Low Stock Items</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-300 border-l-4 border-l-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-destructive/10 rounded-xl">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <span className="badge badge-destructive">Critical</span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-destructive">{dashboardData.stats?.outOfStock || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Out of Stock</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-300 border-l-4 border-l-emerald-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                <Activity className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.categories?.length || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Categories</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Sections for Stock Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center font-bold text-destructive">
              <AlertTriangle className="w-5 h-5 mr-3" />
              Low Stock Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.lowStockProducts?.slice(0, 8).map((product, index) => (
                <div key={product._id || index} className="flex items-center justify-between p-3 bg-background hover:bg-muted/50 rounded-xl border border-destructive/10 transition-all shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-destructive/10 rounded-lg">
                      <Package className="w-5 h-5 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{product.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{formatCategory(product.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-destructive">
                      {getDisplayQuantity(product)} {getDisplayUnit(product)}
                    </p>
                    <p className="text-[10px] text-destructive/70 font-bold uppercase">Reorder</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center font-bold text-emerald-600">
              <Package className="w-5 h-5 mr-3" />
              Available Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-2 scrollbar-premium">
              {dashboardData.availableInventory?.slice(0, 8).map((product, index) => (
                <div key={product._id || index} className="flex items-center justify-between p-3 bg-background hover:bg-emerald-500/5 rounded-xl border border-emerald-500/10 transition-all shadow-sm">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-emerald-500/10 rounded-lg">
                      <Package className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{product.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{formatCategory(product.category)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">
                      {getDisplayQuantity(product)} {getDisplayUnit(product)}
                    </p>
                    <p className="text-[10px] text-emerald-600/70 font-bold uppercase">Optimal</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="group hover:border-primary/50 transition-all cursor-pointer bg-muted/30">
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-primary rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
              <Package className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">Add Product</h3>
            <p className="text-sm text-muted-foreground">Add new products to inventory</p>
          </CardContent>
        </Card>

        <Card className="group hover:border-emerald-500/50 transition-all cursor-pointer bg-muted/30">
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-emerald-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20">
              <Eye className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">View Products</h3>
            <p className="text-sm text-muted-foreground">Browse and manage products</p>
          </CardContent>
        </Card>

        <Card className="group hover:border-indigo-500/50 transition-all cursor-pointer bg-muted/30">
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-indigo-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/20">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">Stock Reports</h3>
            <p className="text-sm text-muted-foreground">View detailed stock reports</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderBillCounterDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div className="flex-1">
          <h1 className="section-title">Welcome back, {user?.username}!</h1>
          <p className="text-muted-foreground mt-1 text-lg">Bill Counter Dashboard - Billing & Customer Management</p>
          {renderDashboardSearch()}
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2.5 rounded-xl border border-primary/20">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]"></div>
            <span className="text-sm font-bold text-primary uppercase tracking-wider">Billing Active</span>
          </div>
          <span className="inline-flex items-center bg-muted/50 px-3 py-1.5 rounded-full text-[10px] font-bold text-muted-foreground border border-border uppercase tracking-widest">
            <Clock className="w-3 h-3 mr-2" />
            Updated {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-primary cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'customers' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <Users className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.customers?.length || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Customers</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-indigo-500 cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'financial' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl">
                <FileText className="w-5 h-5 text-indigo-500" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">{dashboardData.bills?.length || 0}</h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Bills</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-emerald-500 cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'financial' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight">
                ₹{dashboardData.bills?.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0).toLocaleString()}
              </h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Total Revenue</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="hover:shadow-md transition-all duration-300 border-l-4 border-l-destructive cursor-pointer active:scale-95"
          onClick={() => navigate('/reports', { state: { activeTab: 'financial' } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="p-2.5 bg-destructive/10 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <span className="badge badge-destructive">Pending</span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold tracking-tight text-destructive">
                ₹{dashboardData.billStats?.totalPendingAmount?.toLocaleString() || 0}
              </h3>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Pending Amount</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-xl flex items-center font-bold">
            <div className="p-2 bg-primary/10 rounded-lg mr-3">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            Recent Transactions
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.href = '/bills'}
            className="text-primary hover:bg-primary/5"
          >
            View All Bills
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-premium">
            {dashboardData.recentBills?.map((bill, index) => (
              <div key={bill._id || index} className="flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 rounded-2xl border border-border transition-all group">
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="p-3 bg-card rounded-xl border border-border group-hover:scale-110 transition-transform shadow-sm">
                    <FileText className="w-6 h-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground truncate">Bill #{bill.billNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">{bill.customerName} • {new Date(bill.billDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground text-lg">₹{bill.totalAmount?.toLocaleString()}</p>
                  <span className={cn(
                    "badge mt-1",
                    bill.paymentStatus === 'paid' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                      bill.paymentStatus === 'partial' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                        "bg-destructive/10 text-destructive border-destructive/20"
                  )}>
                    {bill.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="group hover:border-primary/50 transition-all cursor-pointer bg-muted/30" onClick={() => window.location.href = '/customers/new'}>
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-primary rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
              <UserPlus className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">Add Customer</h3>
            <p className="text-sm text-muted-foreground">Create new customer profile</p>
          </CardContent>
        </Card>

        <Card className="group hover:border-emerald-500/50 transition-all cursor-pointer bg-muted/30" onClick={() => window.location.href = '/billing/new'}>
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-emerald-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20">
              <ShoppingCart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">Create Bill</h3>
            <p className="text-sm text-muted-foreground">Generate new bill for customer</p>
          </CardContent>
        </Card>

        <Card className="group hover:border-indigo-500/50 transition-all cursor-pointer bg-muted/30" onClick={() => window.location.href = '/customers'}>
          <CardContent className="pt-8 text-center">
            <div className="p-4 bg-indigo-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/20">
              <Eye className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">View Customers</h3>
            <p className="text-sm text-muted-foreground">Browse customer database</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-gray-300"></div>
      </div>
    );
  }

  const role = user?.role?.toLowerCase();

  return (
    <div className="min-h-screen">
      <div className="h-full">
        {(role === 'superadmin' || role === 'staff') && renderSuperAdminDashboard()}
        {(role === 'stockmanager') && renderStockManagerDashboard()}
        {role === 'billcounter' && renderBillCounterDashboard()}
        {!role && (
          <div className="text-center py-12 sm:py-16 bg-gray-200">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-slate-100 mb-4">Welcome to Inventory Management System</h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-slate-400">Please log in to access your dashboard</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
