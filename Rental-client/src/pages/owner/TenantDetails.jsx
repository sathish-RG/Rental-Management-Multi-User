import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, useParams, Link } from 'react-router-dom';

const ALL_MODULES_MAP = {
  rentals_core: 'Rentals Core',
  rental_products: 'Rental Products & Inventory',
  rental_suppliers: 'Rental Suppliers',
  rental_customers: 'Rental Customers',
  accessories: 'Accessories',
  product_sales: 'Product Sales & Billing',
  purchase_inward: 'Purchase & Inward',
  service_maintenance: 'Service & Maintenance (Internal)',
  service_repair: 'Service & Repairs (Customer)',
  payment_accounts: 'Payment Accounts',
  reports_analytics: 'Reports & Analytics'
};

const TenantDetails = () => {
  const { tenantId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ tenantDetails: null, stats: null, usersList: [] });
  
  // Modals & Forms State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordFormData, setPasswordFormData] = useState({ userId: '', username: '', newPassword: '' });

  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState("");

  const [isEditingModules, setIsEditingModules] = useState(false);
  const [tempModules, setTempModules] = useState([]);

  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdminData, setNewAdminData] = useState({ adminUsername: '', adminEmail: '', adminPassword: '' });

  // Axios instance for master api with token
  const masterApi = axios.create({
    baseURL: `${import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'}/api/master`,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('ownerToken')}`
    }
  });

  const fetchTenantDetails = async () => {
    try {
      const response = await masterApi.get(`/tenants/${tenantId}/details`);
      if (response.data.success) {
        setData({
          tenantDetails: response.data.tenantDetails,
          stats: response.data.stats,
          usersList: response.data.usersList || []
        });
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
         toast.error("Session expired, please login again");
         localStorage.removeItem('ownerToken');
         navigate('/owner/login');
      } else {
         toast.error('Failed to load tenant details');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('ownerToken');
    if (!token) {
      navigate('/owner/login');
      return;
    }
    fetchTenantDetails();
  }, [tenantId, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('ownerInfo');
    navigate('/owner/login');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.put(`/tenants/${tenantId}/users/${passwordFormData.userId}/password`, {
        newPassword: passwordFormData.newPassword
      });
      if (res.data.success) {
        toast.success(`Password updated for ${passwordFormData.username}`);
        setShowPasswordModal(false);
        setPasswordFormData({ userId: '', username: '', newPassword: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    }
  };

  // ----- INLINE EDIT FUNCTIONS ----- //

  const toggleStatus = async () => {
    const newStatus = data.tenantDetails.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await masterApi.patch(`/tenants/${tenantId}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Tenant marked as ${newStatus}`);
        fetchTenantDetails();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!editNameValue.trim()) return;
    try {
      const res = await masterApi.put(`/tenants/${tenantId}`, { name: editNameValue });
      if (res.data.success) {
        toast.success("Name Updated Successfully!");
        setIsEditingName(false);
        fetchTenantDetails();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update name');
    }
  };

  const handleUpdateModules = async () => {
    try {
      const res = await masterApi.put(`/tenants/${tenantId}/modules`, {
        enabledModules: tempModules
      });
      if (res.data.success) {
        toast.success("Feature Modules Updated Successfully!");
        setIsEditingModules(false);
        fetchTenantDetails();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update modules');
    }
  };

  const handleAddSuperAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.post(`/tenants/${tenantId}/superadmin`, newAdminData);
      if (res.data.success) {
        toast.success("Additional Super Admin Created Successfully!");
        setShowAddAdminModal(false);
        setNewAdminData({ adminUsername: '', adminEmail: '', adminPassword: '' });
        fetchTenantDetails(); // refresh user list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create admin');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data.tenantDetails) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 font-['Inter'] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">Tenant not found</h2>
        <Link to="/owner/dashboard" className="px-6 py-2 bg-indigo-600 rounded-xl">Go Back</Link>
      </div>
    );
  }

  const { tenantDetails, stats, usersList } = data;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 font-['Inter']">
      
      {/* Navbar */}
      <div className="flex justify-between items-center mb-10 backdrop-blur-lg bg-white/5 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center space-x-4">
          <Link to="/owner/dashboard" className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center hover:bg-slate-700 transition-colors border border-slate-700">
             <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
             </svg>
          </Link>
          <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            {!isEditingName ? (
               <div className="flex items-center gap-2">
                 <h1 className="text-2xl font-bold text-white font-['Outfit'] tracking-wide">{tenantDetails.name}</h1>
                 <button onClick={() => { setEditNameValue(tenantDetails.name); setIsEditingName(true); }} className="text-slate-400 hover:text-indigo-400 transition-colors p-1">
                   <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                 </button>
               </div>
            ) : (
               <form onSubmit={handleUpdateName} className="flex items-center gap-2">
                 <input autoFocus type="text" value={editNameValue} onChange={e => setEditNameValue(e.target.value)} className="bg-slate-800 border border-indigo-500 rounded-lg px-3 py-1 text-white text-lg font-['Outfit'] w-48 focus:outline-none" />
                 <button type="submit" className="text-emerald-400 p-1 hover:text-emerald-300">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                 </button>
                 <button type="button" onClick={() => setIsEditingName(false)} className="text-rose-400 p-1 hover:text-rose-300">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
               </form>
            )}
            <p className="text-sm text-slate-400">Organization Details</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="px-6 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-medium rounded-xl border border-rose-500/20 transition-all hover:scale-105"
        >
          Logout Admin
        </button>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Left Column: Tenant Identity & Features */}
         <div className="lg:col-span-1 space-y-8">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-6 shadow-2xl">
               <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm text-indigo-400">Identity Details</h3>
               <div className="space-y-4">
                  <div>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Tenant ID</p>
                    <p className="text-indigo-300 font-mono text-lg bg-slate-900/50 p-3 rounded-xl border border-slate-700/50 inline-block">{tenantDetails.tenantId}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Database Schema</p>
                    <p className="text-slate-300 font-mono text-sm">{tenantDetails.dbName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Created On</p>
                    <p className="text-slate-300 font-medium">{new Date(tenantDetails.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Account Status</p>
                    <div className="flex items-center gap-3">
                       <span className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                         tenantDetails.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                       }`}>
                         {tenantDetails.status.toUpperCase()}
                       </span>
                       <button onClick={toggleStatus} className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium">
                          {tenantDetails.status === 'active' ? 'Suspend' : 'Activate'}
                       </button>
                    </div>
                  </div>
               </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-6 shadow-2xl relative">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider text-sm text-purple-400">Enabled Features</h3>
                  {!isEditingModules ? (
                     <button onClick={() => { setTempModules(tenantDetails.enabledModules || []); setIsEditingModules(true); }} className="text-slate-400 hover:text-purple-400 transition-colors">
                       <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                     </button>
                  ) : (
                     <div className="flex gap-2">
                        <button onClick={handleUpdateModules} className="text-emerald-400 p-1 hover:bg-emerald-400/10 rounded">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                        <button onClick={() => setIsEditingModules(false)} className="text-rose-400 p-1 hover:bg-rose-400/10 rounded">
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                     </div>
                  )}
               </div>

               {!isEditingModules ? (
                  <div className="flex flex-wrap gap-2">
                    {tenantDetails.enabledModules && tenantDetails.enabledModules.map(mod => (
                       <span key={mod} className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-lg text-xs font-medium">
                          {ALL_MODULES_MAP[mod] || mod}
                       </span>
                    ))}
                    {(!tenantDetails.enabledModules || tenantDetails.enabledModules.length === 0) && (
                       <span className="text-slate-500 text-sm italic">No features enabled</span>
                    )}
                  </div>
               ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                     {Object.entries(ALL_MODULES_MAP).map(([modId, modLabel]) => (
                       <label key={modId} className="flex items-center space-x-3 text-sm text-slate-300 bg-slate-900/50 p-2 rounded-lg border border-slate-700/50 hover:bg-slate-900 transition cursor-pointer">
                         <input 
                           type="checkbox" 
                           className="form-checkbox h-4 w-4 text-purple-500 rounded border-slate-600 bg-slate-800 focus:ring-purple-500"
                           checked={tempModules.includes(modId)}
                           onChange={(e) => {
                              const checked = e.target.checked;
                              setTempModules(prev => checked ? [...prev, modId] : prev.filter(m => m !== modId));
                           }}
                         />
                         <span>{modLabel}</span>
                       </label>
                     ))}
                  </div>
               )}
            </div>
         </div>

         {/* Right Column: Key Statistics from tenant DB */}
         <div className="lg:col-span-2">
            <h3 className="text-2xl font-bold text-white font-['Outfit'] mb-6 flex items-center gap-3">
               <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
               </svg>
               Usage Statistics
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Stat Card 1 */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-blue-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-blue-400 bg-blue-400/10 px-2 py-1 rounded-lg uppercase">Users</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit']">{stats.users}</h4>
                  <p className="text-slate-400 text-sm">Total staff accounts</p>
               </div>

               {/* Stat Card 2 */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-emerald-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-lg uppercase">Customers</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit']">{stats.customers}</h4>
                  <p className="text-slate-400 text-sm">Registered end-customers</p>
               </div>

               {/* Stat Card 3 */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-amber-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2 py-1 rounded-lg uppercase">Rentals</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit'] flex items-end gap-2">
                     {stats.rentals}
                     <span className="text-sm text-slate-400 font-normal mb-1">({stats.activeRentals} Active)</span>
                  </h4>
                  <p className="text-slate-400 text-sm">Total historical rental contracts</p>
               </div>

               {/* Stat Card 4 */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-rose-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-rose-400 bg-rose-400/10 px-2 py-1 rounded-lg uppercase">Products</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit']">{stats.products}</h4>
                  <p className="text-slate-400 text-sm">Products inside catalog</p>
               </div>

               {/* Stat Card 5 */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-cyan-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded-lg uppercase">Bills</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit']">{stats.bills}</h4>
                  <p className="text-slate-400 text-sm">Total sales bills processed</p>
               </div>

               {/* Stat Card 6: Service Jobs */}
               <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl hover:border-slate-600 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                     <div className="p-3 bg-indigo-500/10 rounded-2xl">
                        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                     </div>
                     <span className="text-xs font-bold text-indigo-400 bg-indigo-400/10 px-2 py-1 rounded-lg uppercase">Service</span>
                  </div>
                  <h4 className="text-4xl font-bold text-white mb-2 font-['Outfit'] flex items-end gap-2">
                     {stats.serviceJobs || 0}
                     {stats.pendingServiceJobs > 0 && (
                        <span className="text-sm text-rose-400 font-bold mb-1">({stats.pendingServiceJobs} Pending)</span>
                     )}
                  </h4>
                  <p className="text-slate-400 text-sm">Repair jobs & Maintenance</p>
               </div>
            </div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
         <div className="p-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/20">
            <h3 className="text-xl font-bold text-white font-['Outfit'] flex items-center gap-2">
               <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
               Tenant Users Roster
            </h3>
            <button 
               onClick={() => setShowAddAdminModal(true)}
               className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/20"
            >
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
               Add Super Admin
            </button>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-slate-900/50 border-b border-slate-700 text-slate-400 font-medium text-sm tracking-wider uppercase">
                     <th className="p-6">Username</th>
                     <th className="p-6">Email Address</th>
                     <th className="p-6">Role</th>
                     <th className="p-6">Status</th>
                     <th className="p-6 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {usersList.map(user => (
                     <tr key={user._id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors group">
                        <td className="p-6 font-medium text-white">{user.username}</td>
                        <td className="p-6 text-slate-400">{user.email}</td>
                        <td className="p-6 text-slate-300">
                           <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.role === 'superadmin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-700/50 text-slate-300 border border-slate-600'}`}>
                              {user.role}
                           </span>
                        </td>
                        <td className="p-6">
                           <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {user.status}
                           </span>
                        </td>
                        <td className="p-6 text-right">
                           <button 
                              onClick={() => {
                                 setPasswordFormData({ userId: user._id, username: user.username, newPassword: '' });
                                 setShowPasswordModal(true);
                              }}
                              className="px-4 py-2 rounded-xl text-sm font-medium border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-all font-semibold"
                           >
                              Reset Password
                           </button>
                        </td>
                     </tr>
                  ))}
                  {usersList.length === 0 && (
                     <tr>
                        <td colSpan="5" className="p-12 text-center text-slate-500">No users found for this tenant.</td>
                     </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>

      {/* Password Reset Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/60 transition-all">
          <div className="w-full max-w-sm bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative">
            <button onClick={() => setShowPasswordModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-2xl font-bold font-['Outfit'] text-white mb-2">Reset Password</h3>
            <p className="text-slate-400 text-sm mb-6">Change password for <strong className="text-indigo-400">{passwordFormData.username}</strong>.</p>
            
            <form onSubmit={handleChangePassword} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">New Password (Min 6 chars)</label>
                <input 
                   required 
                   minLength={6}
                   type="password" 
                   className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                   placeholder="••••••••" 
                   value={passwordFormData.newPassword} 
                   onChange={e => setPasswordFormData({...passwordFormData, newPassword: e.target.value})} 
                />
              </div>

              <div className="pt-4 flex gap-4">
                <button type="submit" className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-rose-500/25">Confirm Reset</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Super Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/60 transition-all">
          <div className="w-full max-w-sm bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative">
            <button onClick={() => setShowAddAdminModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-2xl font-bold font-['Outfit'] text-white mb-2">Add Super Admin</h3>
            <p className="text-slate-400 text-sm mb-6">Create an additional super admin account for this tenant.</p>
            
            <form onSubmit={handleAddSuperAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Admin Username</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="secondary_admin" value={newAdminData.adminUsername} onChange={e => setNewAdminData({...newAdminData, adminUsername: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Admin Email</label>
                <input required type="email" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="admin2@acme.com" value={newAdminData.adminEmail} onChange={e => setNewAdminData({...newAdminData, adminEmail: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Admin Password</label>
                <input required type="password" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="••••••••" value={newAdminData.adminPassword} onChange={e => setNewAdminData({...newAdminData, adminPassword: e.target.value})} />
              </div>

              <div className="pt-2 flex gap-4">
                <button type="submit" className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/25">Create Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default TenantDetails;
