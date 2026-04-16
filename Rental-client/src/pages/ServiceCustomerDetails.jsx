import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, User, Phone, Mail, MapPin, Calendar, Wrench, Clock, CheckCircle, ArrowUpRight } from 'lucide-react';
import serviceCustomerService from '../services/serviceCustomerService';
import customerServiceJobService from '../services/customerServiceJobService';
import { toast } from 'react-toastify';

const ServiceCustomerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [customerData, jobsData] = await Promise.all([
                    serviceCustomerService.getServiceCustomerById(id),
                    customerServiceJobService.getCustomerJobs(id)
                ]);
                setCustomer(customerData.customer);
                setJobs(jobsData.jobs || []);
            } catch (error) {
                console.error('Error fetching customer details:', error);
                toast.error('Failed to load customer details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="p-8 text-center">
                <h3 className="text-xl font-bold">Customer not found</h3>
                <Link to="/service/customers" className="text-primary hover:underline">Back to Customers</Link>
            </div>
        );
    }

    return (
        <div className="p-6 bg-slate-50 dark:bg-slate-900 min-h-screen">
            {/* Back Button */}
            <button 
                onClick={() => navigate('/service/customers')}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-6 group"
            >
                <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Back to Service Customers</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="flex flex-col items-center text-center mb-8">
                            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                                <User className="w-12 h-12 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{customer.name}</h2>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Service Customer ID: {customer._id.slice(-6).toUpperCase()}</p>
                            <span className={`mt-4 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                                customer.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                                {customer.status}
                            </span>
                        </div>

                        <div className="space-y-6 border-t border-slate-100 dark:border-slate-700 pt-8">
                            <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                    <Phone className="w-5 h-5 text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Phone Number</p>
                                    <p className="text-slate-900 dark:text-white font-medium">{customer.phone}</p>
                                </div>
                            </div>

                            {customer.email && (
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                        <Mail className="w-5 h-5 text-slate-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Email Address</p>
                                        <p className="text-slate-900 dark:text-white font-medium truncate max-w-[180px]">{customer.email}</p>
                                    </div>
                                </div>
                            )}

                            {customer.address?.street && (
                                <div className="flex items-start gap-4">
                                    <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl mt-1">
                                        <MapPin className="w-5 h-5 text-slate-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Address</p>
                                        <p className="text-slate-900 dark:text-white font-medium text-sm leading-relaxed">
                                            {customer.address.street},<br />
                                            {customer.address.city}, {customer.address.state} {customer.address.zipCode}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                    <Calendar className="w-5 h-5 text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Customer Since</p>
                                    <p className="text-slate-900 dark:text-white font-medium">{new Date(customer.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content: Job History */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <Wrench className="w-6 h-6 text-primary" />
                            Repair Job History
                        </h3>
                        <div className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold">
                            {jobs.length} Total Jobs
                        </div>
                    </div>

                    {jobs.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4">
                            {jobs.map(job => (
                                <div key={job._id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary/50 transition-all group">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                                                <Package className="w-6 h-6 text-slate-400" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{job.productName}</h4>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${
                                                        job.jobStatus === 'delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {job.jobStatus}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {new Date(job.receivedDate).toLocaleDateString()}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {job.productBrand} {job.productModel}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-6">
                                            <div className="text-right hidden sm:block">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Service Fee</p>
                                                <p className="font-bold text-slate-900 dark:text-white">₹{job.actualCost?.toLocaleString() || job.totalCost?.toLocaleString()}</p>
                                            </div>
                                            <button 
                                                onClick={() => navigate(`/service/jobs/${job._id}`)}
                                                className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl hover:bg-primary hover:text-white text-slate-400 transition-all group/btn"
                                            >
                                                <ArrowUpRight className="w-5 h-5 group-hover/btn:scale-110" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
                            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <h4 className="font-bold text-slate-900 dark:text-white">No job history found</h4>
                            <p className="text-slate-500 text-sm mt-1">This customer hasn't had any service jobs recorded yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Package = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
);

export default ServiceCustomerDetails;
