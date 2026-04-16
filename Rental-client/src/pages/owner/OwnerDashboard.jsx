import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';

const ALL_MODULES = [
  { id: 'rentals_core', label: 'Rentals Core' },
  { id: 'rental_products', label: 'Rental Products & Inventory' },
  { id: 'rental_suppliers', label: 'Rental Suppliers' },
  { id: 'rental_customers', label: 'Rental Customers' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'product_sales', label: 'Product Sales & Billing' },
  { id: 'purchase_inward', label: 'Purchase & Inward' },
  { id: 'service_maintenance', label: 'Service & Maintenance (Internal)' },
  { id: 'service_repair', label: 'Service & Repairs (Customer)' },
  { id: 'payment_accounts', label: 'Payment Accounts' },
  { id: 'reports_analytics', label: 'Reports & Analytics' }
];

const OwnerDashboard = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({ name: '', tenantId: '', enabledModules: [] });
  const [newAdminData, setNewAdminData] = useState({ adminUsername: '', adminEmail: '', adminPassword: '' });
  const navigate = useNavigate();

  // Create form state
  const [formData, setFormData] = useState({ 
    name: '', 
    tenantId: '', 
    dbName: '', 
    adminUsername: '', 
    adminEmail: '', 
    adminPassword: '',
    enabledModules: ALL_MODULES.map(m => m.id)
  });

  // Axios instance for master api with token
  const masterApi = axios.create({
    baseURL: `${import.meta.env.VITE_SERVER_URL || 'http://localhost:5000'}/api/master`,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('ownerToken')}`
    }
  });

  const fetchTenants = async () => {
    try {
      const response = await masterApi.get('/tenants');
      if (response.data.success) {
        setTenants(response.data.tenants);
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        toast.error("Session expired, please login again");
        localStorage.removeItem('ownerToken');
        navigate('/owner/login');
      }
      toast.error('Failed to load tenants');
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
    fetchTenants();
  }, [navigate]);

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.post('/tenants', formData);
      if (res.data.success) {
        toast.success("Tenant Provisioned Successfully!");
        setShowModal(false);
        setFormData({ 
          name: '', 
          tenantId: '', 
          dbName: '', 
          adminUsername: '', 
          adminEmail: '', 
          adminPassword: '',
          enabledModules: ALL_MODULES.map(m => m.id)
        });
        fetchTenants(); // refresh list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create tenant');
    }
  };

  const openEditModal = (tenant) => {
    const defaultModules = ALL_MODULES.map(m => m.id);
    setEditFormData({ 
      name: tenant.name, 
      tenantId: tenant.tenantId,
      enabledModules: tenant.enabledModules ? tenant.enabledModules : defaultModules
    });
    setNewAdminData({ adminUsername: '', adminEmail: '', adminPassword: '' });
    setShowEditModal(true);
  };

  const handleUpdateTenant = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.put(`/tenants/${editFormData.tenantId}`, { name: editFormData.name });
      if (res.data.success) {
        toast.success("Tenant Updated Successfully!");
        setShowEditModal(false);
        fetchTenants(); // refresh list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update tenant');
    }
  };

  const handleUpdateModules = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.put(`/tenants/${editFormData.tenantId}/modules`, {
        enabledModules: editFormData.enabledModules
      });
      if (res.data.success) {
        toast.success("Feature Modules Updated Successfully!");
        fetchTenants(); // refresh list
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update modules');
    }
  };

  const handleAddSuperAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await masterApi.post(`/tenants/${editFormData.tenantId}/superadmin`, newAdminData);
      if (res.data.success) {
        toast.success("Additional Super Admin Created Successfully!");
        setNewAdminData({ adminUsername: '', adminEmail: '', adminPassword: '' });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create secondary admin');
    }
  };

  const toggleStatus = async (tenantId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await masterApi.patch(`/tenants/${tenantId}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Tenant marked as ${newStatus}`);
        fetchTenants();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('ownerInfo');
    navigate('/owner/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 font-['Inter']">
      
      {/* Navbar */}
      <div className="flex justify-between items-center mb-12 backdrop-blur-lg bg-white/5 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white font-['Outfit'] tracking-wide">Owner Dashboard</h1>
        </div>
        <button 
          onClick={handleLogout}
          className="px-6 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-medium rounded-xl border border-rose-500/20 transition-all hover:scale-105"
        >
          Logout Admin
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white font-['Outfit']">Tenant Management</h2>
            <p className="text-slate-400 mt-2">Manage customer databases and subscriptions seamlessly.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Provision Database
          </button>
        </div>

        {/* Table */}
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700 text-slate-400 font-medium text-sm tracking-wider uppercase">
                <th className="p-6">Organization Name</th>
                <th className="p-6">Tenant ID</th>
                <th className="p-6">Database Schema</th>
                <th className="p-6">Created On</th>
                <th className="p-6 text-center">Status</th>
                <th className="p-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map(tenant => (
                <tr key={tenant._id} className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors group">
                  <td className="p-6 font-medium text-white">
                    <div className="flex flex-col">
                      <Link to={`/owner/tenant/${tenant.tenantId}`} className="hover:text-indigo-400 hover:underline transition-colors flex items-center gap-2">
                        {tenant.name}
                        <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </Link>
                      <div className="flex gap-1 mt-1 font-['Inter']">
                         {tenant.enabledModules?.includes('service_maintenance') && <span title="Internal Maintenance" className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>}
                         {tenant.enabledModules?.includes('service_repair') && <span title="Customer Repairs" className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                         <span className="text-[9px] text-slate-500 ml-1 font-medium leading-none">{tenant.enabledModules?.length || 0} features active</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-6"><span className="px-3 py-1 bg-slate-900 text-indigo-400 rounded-lg font-mono text-sm border border-slate-700">{tenant.tenantId}</span></td>
                  <td className="p-6 text-slate-400 text-sm font-mono">{tenant.dbName}</td>
                  <td className="p-6 text-slate-400">{new Date(tenant.createdAt).toLocaleDateString()}</td>
                  <td className="p-6 text-center">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                      tenant.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {tenant.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => openEditModal(tenant)}
                      className="px-4 py-2 rounded-xl text-sm font-medium border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10 transition-all"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => toggleStatus(tenant.tenantId, tenant.status)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                        tenant.status === 'active' 
                        ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10' 
                        : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                      }`}
                    >
                      {tenant.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
              {tenants.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <svg className="w-16 h-16 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <p className="text-lg font-medium">No tenants found</p>
                      <p className="text-sm">Provision a new database to get started.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal overlays logic... */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/60 transition-all">
          <div className="w-full max-w-lg bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-2xl font-bold font-['Outfit'] text-white mb-2">Provision Customer DB</h3>
            <p className="text-slate-400 text-sm mb-6">Create an isolated mongoDB environment for a new customer.</p>
            
            <form onSubmit={handleCreateTenant} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Organization/Customer Name</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Acme Rentals Inc." value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Tenant ID (Alias)</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm" placeholder="acmerentals" value={formData.tenantId} onChange={e => setFormData({...formData, tenantId: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Database Name (Optional)</label>
                <input type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm" placeholder="Leave blank to auto-generate" value={formData.dbName} onChange={e => setFormData({...formData, dbName: e.target.value})} />
              </div>

              <div className="border-t border-slate-700 my-4 pt-4">
                <h4 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-wider">Initial Features</h4>
                <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2">
                  {ALL_MODULES.map(mod => (
                    <label key={mod.id} className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900 p-2 rounded-lg border border-slate-700 hover:bg-slate-700 cursor-pointer transition-colors">
                      <input 
                        type="checkbox" 
                        className="form-checkbox h-3.5 w-3.5 text-indigo-500 rounded border-slate-600 bg-slate-800"
                        checked={formData.enabledModules.includes(mod.id)}
                        onChange={(e) => {
                           const checked = e.target.checked;
                           setFormData(prev => ({
                             ...prev,
                             enabledModules: checked 
                               ? [...prev.enabledModules, mod.id] 
                               : prev.enabledModules.filter(m => m !== mod.id)
                           }));
                        }}
                      />
                      <span>{mod.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-700 my-4 pt-4">
                <h4 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-wider">Initial Super Admin</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Admin Username</label>
                    <input required type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="admin" value={formData.adminUsername} onChange={e => setFormData({...formData, adminUsername: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Admin Email</label>
                    <input required type="email" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="admin@acme.com" value={formData.adminEmail} onChange={e => setFormData({...formData, adminEmail: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Admin Password</label>
                    <input required type="password" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="••••••••" value={formData.adminPassword} onChange={e => setFormData({...formData, adminPassword: e.target.value})} />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/25">Provision DB</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/60 transition-all overflow-y-auto">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-2xl relative">
            <button onClick={() => setShowEditModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h3 className="text-2xl font-bold font-['Outfit'] text-white mb-2">Edit Organization</h3>
            <p className="text-slate-400 text-sm mb-6">Update the business name for this tenant. Admin details cannot be changed from here.</p>
            
            <form onSubmit={handleUpdateTenant} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Organization/Customer Name</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Acme Rentals Inc." value={editFormData.name} onChange={e => setEditFormData({...editFormData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-500 mb-2">Tenant ID (Fixed)</label>
                <input disabled type="text" className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl text-slate-500 cursor-not-allowed focus:outline-none font-mono text-sm" value={editFormData.tenantId} />
              </div>

              <div className="pt-2 flex gap-4">
                <button type="submit" className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/25">Save Changes</button>
              </div>
            </form>

            <hr className="border-slate-700 my-8" />

            <h3 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-wider">Feature Modules Config</h3>
            <p className="text-slate-400 text-sm mb-4">Toggle specific features for this organization. Disabled features are hidden completely.</p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              {ALL_MODULES.map(mod => (
                <label key={mod.id} className="flex items-center space-x-3 text-sm text-slate-300 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 hover:bg-slate-900 transition cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="form-checkbox h-4 w-4 text-indigo-500 rounded border-slate-600 bg-slate-900 focus:ring-indigo-500 focus:ring-offset-slate-800"
                    checked={editFormData.enabledModules.includes(mod.id)}
                    onChange={(e) => {
                       const checked = e.target.checked;
                       setEditFormData(prev => ({
                         ...prev,
                         enabledModules: checked 
                           ? [...prev.enabledModules, mod.id] 
                           : prev.enabledModules.filter(m => m !== mod.id)
                       }));
                    }}
                  />
                  <span>{mod.label}</span>
                </label>
              ))}
            </div>
            <button 
               onClick={handleUpdateModules} 
               className="w-full py-3 mb-8 bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white rounded-xl text-sm font-medium transition-colors"
            >
               Save Feature Config
            </button>

            <hr className="border-slate-700 my-8" />

            <h3 className="text-sm font-bold text-indigo-400 mb-4 uppercase tracking-wider">Add Additional Super Admin</h3>
            <p className="text-slate-400 text-sm mb-6">Create a secondary superadmin account strictly restricted to this organization's database.</p>

            <form onSubmit={handleAddSuperAdmin} className="space-y-4 pb-4">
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
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-colors">Close</button>
                <button type="submit" className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/25">Create Admin</button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerDashboard;
