import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Wrench, Clock, CheckCircle, AlertCircle, IndianRupee, Eye, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import customerServiceJobService from '../services/customerServiceJobService';
import CustomerServiceJobForm from '../components/CustomerServiceJobForm';
import { toast } from 'react-toastify';

const CustomerServiceJobs = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ summary: { totalJobs: 0, totalRevenue: 0 }, byStatus: [] });
    const [showForm, setShowForm] = useState(false);
    const [filters, setFilters] = useState({
        jobStatus: '',
        priority: '',
        search: '',
        startDate: '',
        endDate: ''
    });

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const [jobsData, statsData] = await Promise.all([
                customerServiceJobService.getJobs(filters),
                customerServiceJobService.getJobStats()
            ]);
            setJobs(jobsData.jobs || []);
            setStats(statsData);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const applyFilters = () => {
        fetchJobs();
    };

    const clearFilters = () => {
        setFilters({
            jobStatus: '',
            priority: '',
            search: '',
            startDate: '',
            endDate: ''
        });
        // Short timeout to ensure state update before fetch
        setTimeout(() => fetchJobs(), 50);
    };

    const getStatusStyle = (status) => {
        const styles = {
            received: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
            awaiting_approval: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-400 font-bold border border-rose-200 dark:border-rose-900/50',
            diagnosed: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
            in_progress: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
            ready: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
            delivered: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300',
            cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
        };
        return styles[status] || 'bg-gray-100 text-gray-700';
    };

    const getPriorityStyle = (priority) => {
        const styles = {
            low: 'text-gray-500',
            normal: 'text-blue-500',
            high: 'text-orange-500 font-bold',
            urgent: 'text-red-600 font-black animate-pulse'
        };
        return styles[priority] || 'text-gray-500';
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Service & Repairs</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Manage customer product repair lifecycle</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-black rounded-xl hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all w-full md:w-auto"
                >
                    <Plus className="w-5 h-5" /> Receive New Product
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Total Jobs</p>
                        <p className="text-3xl font-black text-gray-900 dark:text-white">{stats.summary.totalJobs}</p>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600">
                        <Wrench className="w-8 h-8" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">In Progress</p>
                        <p className="text-3xl font-black text-amber-600">
                            {stats.byStatus.find(s => s._id === 'in_progress')?.count || 0}
                        </p>
                    </div>
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-amber-600">
                        <Clock className="w-8 h-8" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Ready for Pickup</p>
                        <p className="text-3xl font-black text-green-600">
                            {stats.byStatus.find(s => s._id === 'ready')?.count || 0}
                        </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl text-green-600">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Total Revenue</p>
                        <p className="text-3xl font-black text-primary">₹{stats.summary.totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-primary/10 rounded-xl text-primary font-bold text-xl">
                        ₹
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="relative md:col-span-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder="Search customer, product or serial..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 dark:text-white"
                        />
                    </div>
                    <select
                        name="jobStatus"
                        value={filters.jobStatus}
                        onChange={handleFilterChange}
                        className="px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 dark:text-white"
                    >
                        <option value="">All Status</option>
                        <option value="received">Received</option>
                        <option value="awaiting_approval">Awaiting Approval</option>
                        <option value="diagnosed">Diagnosed</option>
                        <option value="in_progress">In Progress</option>
                        <option value="ready">Ready</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    <select
                        name="priority"
                        value={filters.priority}
                        onChange={handleFilterChange}
                        className="px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 dark:text-white"
                    >
                        <option value="">All Priority</option>
                        <option value="low">Low</option>
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                    </select>
                    <div className="flex gap-2">
                        <button
                            onClick={applyFilters}
                            className="flex-1 px-4 py-2 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                        >
                            <Filter className="w-4 h-4" /> Filter
                        </button>
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-all"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Jobs Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto text-sm">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider text-[10px]">
                            <tr>
                                <th className="px-6 py-4">Job Info</th>
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Priority</th>
                                <th className="px-6 py-4">Total Cost</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                                        <p className="mt-4 text-gray-500 font-bold">Loading jobs...</p>
                                    </td>
                                </tr>
                            ) : jobs.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <div className="w-16 h-16 bg-gray-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Wrench className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-gray-500 font-bold">No service jobs found</p>
                                        <button onClick={() => setShowForm(true)} className="text-primary font-bold hover:underline mt-2">Start your first job</button>
                                    </td>
                                </tr>
                            ) : (
                                jobs.map((job) => (
                                    <tr key={job._id} className="hover:bg-primary/[0.01] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-black text-gray-900 dark:text-white">{job.productName}</span>
                                                <span className="text-xs text-gray-500">{job.productBrand} {job.productModel}</span>
                                                <span className="text-[10px] bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded mt-1 w-max font-mono">{job.serialNumber || 'No Serial'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800 dark:text-gray-200">
                                                    {job.customerId?.name || job.walkInCustomer?.name}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {job.customerId?.phone || job.walkInCustomer?.phone}
                                                </span>
                                                <span className="text-[10px] text-primary/70 italic mt-1 font-bold">
                                                    {job.customerId ? 'Registered Client' : 'Walk-in'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusStyle(job.jobStatus)}`}>
                                                {job.jobStatus.replace('_', ' ')}
                                            </span>
                                            <p className="text-[10px] text-gray-400 mt-1">Rec: {new Date(job.receivedDate).toLocaleDateString()}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs uppercase font-black tracking-tight ${getPriorityStyle(job.priority)}`}>
                                                {job.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-black text-gray-900 dark:text-white">₹{job.actualCost.toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => navigate(`/service/jobs/${job._id}`)}
                                                    className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-all"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                                {/* Edit can also be here but Detail page is better for management */}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination Placeholder (Backend has pagination ready) */}
            <div className="flex justify-between items-center px-2">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Showing {jobs.length} service jobs</p>
                {/* Add simple next/prev if needed */}
            </div>

            {/* New Job Modal */}
            {showForm && (
                <CustomerServiceJobForm
                    onClose={() => setShowForm(false)}
                    onSuccess={fetchJobs}
                />
            )}
        </div>
    );
};

export default CustomerServiceJobs;
