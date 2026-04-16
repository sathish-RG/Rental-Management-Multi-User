import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Wrench, Clock, CheckCircle, Package, User,
    FileText, Calendar, Edit3, Trash2, ChevronRight, AlertCircle,
    Printer, Share2, IndianRupee, Save
} from 'lucide-react';
import customerServiceJobService from '../services/customerServiceJobService';
import CustomerServiceJobForm from '../components/CustomerServiceJobForm';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { selectUser } from '../redux/features/auth/loginSlice';

const CustomerServiceJobDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showEditForm, setShowEditForm] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [printTitle, setPrintTitle] = useState('Job Card');
    const user = useSelector(selectUser);

    const fetchJobData = async () => {
        try {
            setLoading(true);
            const data = await customerServiceJobService.getJobById(id);
            setJob(data.job);
        } catch (error) {
            toast.error(error.message);
            navigate('/service/jobs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobData();
    }, [id]);

    const handleStatusChange = async (newStatus) => {
        try {
            setStatusUpdating(true);
            await customerServiceJobService.updateStatus(id, newStatus);
            toast.success(`Job status updated to ${newStatus.replace('_', ' ')}`);
            fetchJobData();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleApprove = async () => {
        try {
            setStatusUpdating(true);
            await customerServiceJobService.approveJob(id);
            toast.success('Job approved successfully');
            fetchJobData();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this service job record? This cannot be undone.')) return;
        try {
            await customerServiceJobService.deleteJob(id);
            toast.success('Job deleted successfully');
            navigate('/service/jobs');
        } catch (error) {
            toast.error(error.message);
        }
    };

    if (loading) {
        return (
            <div className="h-[60vh] flex items-center justify-center">
                <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!job) return null;
    const isSuperAdmin = user?.role === 'superadmin';

    const STATUS_FLOW = ['received', 'awaiting_approval', 'diagnosed', 'in_progress', 'ready', 'delivered'];
    const currentStatusIndex = STATUS_FLOW.indexOf(job.jobStatus);

    return (
        <>
        {/* --- WEB INTERFACE (Hidden on Print) --- */}
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 print:hidden">
            {/* Navigation Header */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => navigate('/service/jobs')}
                    className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors font-bold group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Back to Jobs
                </button>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowEditForm(true)}
                        className="p-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 shadow-sm transition-all"
                        title="Edit Job"
                    >
                        <Edit3 className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 shadow-sm transition-all group"
                        title="Delete Job"
                    >
                        <Trash2 className="w-5 h-5 text-red-500" />
                    </button>
                    <button
                        onClick={() => {
                            setPrintTitle('Job Card');
                            setTimeout(() => window.print(), 50);
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all"
                        title="Print Job Card"
                    >
                        <Printer className="w-5 h-5" /> Job Card
                    </button>
                    <button
                        onClick={() => {
                            setPrintTitle('Service Invoice');
                            setTimeout(() => window.print(), 50);
                        }}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-black rounded-xl hover:shadow-lg hover:shadow-primary/20 transition-all"
                    >
                        <FileText className="w-5 h-5" /> Print Invoice
                    </button>
                </div>
            </div>

            {/* Status Stepper */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    {STATUS_FLOW.map((status, index) => {
                        const isCompleted = index < currentStatusIndex || job.jobStatus === 'delivered';
                        const isCurrent = index === currentStatusIndex;
                        const isLast = index === STATUS_FLOW.length - 1;

                        return (
                            <React.Fragment key={status}>
                                <div className="flex flex-col items-center gap-2 relative">
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                                            isCompleted ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' :
                                            isCurrent ? 'bg-primary text-white shadow-xl shadow-primary/30 ring-4 ring-primary/20 scale-110' :
                                            'bg-gray-100 dark:bg-slate-700 text-gray-400'
                                        }`}
                                    >
                                        {isCompleted ? <CheckCircle className="w-6 h-6" /> : <span className="font-black">{index + 1}</span>}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isCurrent ? 'text-primary' : 'text-gray-400'}`}>
                                        {status.replace('_', ' ')}
                                    </span>
                                </div>
                                {!isLast && (
                                    <div className={`hidden md:block flex-1 h-0.5 max-w-[80px] rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500' : 'bg-gray-100 dark:bg-slate-700'}`} />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>

                {job.jobStatus === 'awaiting_approval' && !job.isApproved && isSuperAdmin && (
                    <div className="mt-8 flex justify-center">
                        <button
                            disabled={statusUpdating}
                            onClick={handleApprove}
                            className="px-10 py-4 bg-emerald-600 text-white hover:bg-emerald-700 font-black rounded-2xl transition-all flex items-center gap-3 shadow-xl shadow-emerald-600/20 animate-bounce"
                        >
                            <CheckCircle className="w-6 h-6" />
                            {statusUpdating ? 'Approving...' : 'Approve Repair Job'}
                        </button>
                    </div>
                )}

                {job.jobStatus !== 'delivered' && job.jobStatus !== 'cancelled' && (job.jobStatus !== 'awaiting_approval' || job.isApproved) && (
                    <div className="mt-8 flex justify-center">
                        <button
                            disabled={statusUpdating}
                            onClick={() => handleStatusChange(STATUS_FLOW[currentStatusIndex + 1])}
                            className="px-8 py-3 bg-primary/10 text-primary hover:bg-primary hover:text-white font-black rounded-2xl transition-all flex items-center gap-3 disabled:opacity-50"
                        >
                            {statusUpdating ? 'Updating...' : `Mark as ${STATUS_FLOW[currentStatusIndex + 1]?.replace('_', ' ')}`}
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Job Details Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 space-y-6">
                        <div className="flex items-center gap-3 border-b border-gray-50 dark:border-slate-700 pb-4">
                            <Package className="w-6 h-6 text-primary" />
                            <h3 className="text-xl font-black text-gray-900 dark:text-white">Product Information</h3>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product Name</p>
                                <p className="font-black text-lg text-gray-900 dark:text-white">{job.productName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Brand & Model</p>
                                <p className="font-bold text-gray-700 dark:text-gray-300">{job.productBrand || 'N/A'} {job.productModel || ''}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Serial Number</p>
                                <p className="font-mono text-sm bg-gray-50 dark:bg-slate-900 px-2 py-1 rounded inline-block text-gray-600 dark:text-gray-400">
                                    {job.serialNumber || 'NONE'}
                                </p>
                            </div>
                        </div>

                        <div className="bg-amber-50 dark:bg-amber-900/10 p-6 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <AlertCircle className="w-3 h-3" /> Reported Problem
                            </p>
                            <p className="text-gray-800 dark:text-gray-200 font-medium italic">"{job.problemDescription}"</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Diagnosis (Internal)</h4>
                                <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-900/50 p-4 rounded-xl min-h-[60px]">
                                    {job.diagnosis || 'Pending diagnosis...'}
                                </p>
                            </div>
                            <div>
                                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Work Done</h4>
                                <p className="text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-slate-900/50 p-4 rounded-xl min-h-[60px]">
                                    {job.workDone || 'Pending work...'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Costing Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                         <div className="p-8 pb-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <IndianRupee className="w-6 h-6 text-primary" />
                                <h3 className="text-xl font-black text-gray-900 dark:text-white">Repair Costing</h3>
                            </div>
                        </div>

                        <div className="px-8 overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-gray-400 font-bold text-[10px] uppercase tracking-widest border-b border-gray-50 dark:border-slate-700">
                                    <tr>
                                        <th className="py-4 text-left">Description</th>
                                        <th className="py-4 text-center">Qty</th>
                                        <th className="py-4 text-right">Unit Price</th>
                                        <th className="py-4 text-right">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-700">
                                    {job.partsUsed.map((part, i) => (
                                        <tr key={i}>
                                            <td className="py-4 font-bold text-gray-800 dark:text-gray-200">{part.partName}</td>
                                            <td className="py-4 text-center text-gray-500">{part.quantity}</td>
                                            <td className="py-4 text-right text-gray-500">₹{part.partCost.toLocaleString()}</td>
                                            <td className="py-4 text-right font-black">₹{(part.partCost * part.quantity).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    <tr>
                                        <td className="py-4 font-bold text-primary italic">Service Labor Charge</td>
                                        <td className="py-4"></td>
                                        <td className="py-4"></td>
                                        <td className="py-4 text-right font-black text-primary">₹{job.laborCost.toLocaleString()}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="bg-primary/5 dark:bg-primary/10 p-8 flex justify-between items-center mt-4">
                            <div className="flex gap-8">
                                <div>
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Estimate</p>
                                    <p className="text-lg font-bold text-gray-500 line-through">₹{job.estimatedCost.toLocaleString()}</p>
                                </div>
                                <div className="p-px bg-primary/20" />
                                <div>
                                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Actual Amount</p>
                                    <p className="text-4xl font-black text-primary">₹{job.actualCost.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Sidebar Info */}
                <div className="space-y-8">
                    {/* Customer Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 space-y-6">
                        <div className="flex items-center gap-3 border-b border-gray-50 dark:border-slate-700 pb-4">
                            <User className="w-5 h-5 text-primary" />
                            <h3 className="font-black text-gray-900 dark:text-white">Customer</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-xl font-black text-primary">{job.customerId?.name || job.walkInCustomer?.name}</p>
                                <p className="text-gray-500 font-bold">{job.customerId?.phone || job.walkInCustomer?.phone}</p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Calendar className="w-4 h-4" /> Received: {new Date(job.receivedDate).toLocaleDateString()}
                                </div>
                                <div className={`flex items-center gap-2 text-xs font-bold ${job.priority === 'urgent' ? 'text-red-500' : 'text-gray-500'}`}>
                                    <AlertCircle className="w-4 h-4" /> Priority: {job.priority.toUpperCase()}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Timeline & Meta */}
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 space-y-6">
                        <div className="flex items-center gap-3 border-b border-gray-50 dark:border-slate-700 pb-4">
                            <Clock className="w-5 h-5 text-primary" />
                            <h3 className="font-black text-gray-900 dark:text-white">Dates & Log</h3>
                        </div>

                        <div className="space-y-4 text-sm font-medium">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Est. Delivery:</span>
                                <span>{job.estimatedDeliveryDate ? new Date(job.estimatedDeliveryDate).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Completed On:</span>
                                <span>{job.completedDate ? new Date(job.completedDate).toLocaleDateString() : '---'}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-gray-400">Delivered On:</span>
                                <span>{job.deliveredDate ? new Date(job.deliveredDate).toLocaleDateString() : '---'}</span>
                            </div>
                            {job.isApproved && (
                                <div className="pt-4 border-t border-gray-50 dark:border-slate-700">
                                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                                        <CheckCircle className="w-3 h-3" /> Approved By
                                    </p>
                                    <p className="font-bold text-gray-700 dark:text-gray-300">{job.approvedBy?.username || job.approvedBy?.name || 'Authorized Personnel'}</p>
                                    <p className="text-[10px] text-gray-400">{new Date(job.approvalDate).toLocaleString()}</p>
                                </div>
                            )}
                            <div className="pt-4 border-t border-gray-50 dark:border-slate-700">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Technician</p>
                                <p className="font-bold text-gray-700 dark:text-gray-300">{job.technicianName || 'Not Assigned'}</p>
                            </div>
                             <div className="pt-2">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Created By</p>
                                <p className="text-xs text-gray-500">{job.createdBy?.name || 'System'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Internal Notes */}
                    {job.internalNotes && (
                        <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-3xl border border-red-100 dark:border-red-900/30">
                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2">Staff Only Notes</p>
                            <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap">{job.internalNotes}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showEditForm && (
                <CustomerServiceJobForm
                    initialData={job}
                    onClose={() => setShowEditForm(false)}
                    onSuccess={fetchJobData}
                />
            )}
        </div>

        {/* --- PRINT INTERFACE (Hidden on Web) --- */}
        <div className="hidden print:block max-w-[21cm] mx-auto bg-white p-8 text-black font-sans">
            {/* Print Header */}
            <div className="flex justify-between items-start border-b-4 border-gray-900 pb-6 mb-8">
                <div>
                    <h1 className="text-5xl font-black uppercase text-gray-900 tracking-tighter mb-2">{printTitle}</h1>
                    <p className="text-gray-600 font-bold text-lg">Service & Repair Center</p>
                    <p className="text-gray-500 text-sm mt-1">Professional Electronics & Hardware Repair</p>
                </div>
                <div className="text-right flex flex-col gap-1">
                    <p className="text-2xl font-bold text-gray-900">#{job._id.slice(-8).toUpperCase()}</p>
                    <p className="text-gray-600 font-medium">Date: {new Date().toLocaleDateString()}</p>
                    <div className="inline-block px-3 py-1 bg-gray-100 border border-gray-300 rounded mt-2 text-sm font-bold uppercase">
                        {job.jobStatus.replace('_', ' ')}
                    </div>
                </div>
            </div>

            {/* Print Grid Data */}
            <div className="grid grid-cols-2 gap-12 mb-8">
                {/* Customer Info */}
                <div>
                    <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-200 pb-2">Customer Details</h3>
                    <div className="text-gray-800 space-y-1">
                        <p className="text-xl font-bold">{job.customerId?.name || job.walkInCustomer?.name}</p>
                        <p className="font-medium text-gray-600">{job.customerId?.phone || job.walkInCustomer?.phone}</p>
                        {job.customerId?.email && <p className="text-gray-600">{job.customerId.email}</p>}
                    </div>
                </div>
                
                {/* Product Info */}
                <div>
                    <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-200 pb-2">Equipment Details</h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm pt-1">
                        <span className="text-gray-500 font-bold">Product:</span>
                        <span className="font-medium text-gray-900">{job.productName}</span>
                        
                        <span className="text-gray-500 font-bold">Brand/Model:</span>
                        <span className="font-medium text-gray-900">{job.productBrand || 'N/A'} {job.productModel || ''}</span>
                        
                        <span className="text-gray-500 font-bold">Serial Number:</span>
                        <span className="font-mono text-gray-800">{job.serialNumber || 'N/A'}</span>
                    </div>
                </div>
            </div>

            {/* Problem & Diagnosis */}
            <div className="mb-10 bg-gray-50 p-6 border border-gray-200 rounded-xl space-y-4">
                <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Reported Issue</h3>
                    <p className="text-gray-900 font-medium italic">"{job.problemDescription}"</p>
                </div>
                {job.diagnosis && (
                    <div className="pt-4 border-t border-gray-200">
                        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Diagnosis / Checks</h3>
                        <p className="text-gray-800">{job.diagnosis}</p>
                    </div>
                )}
                {job.workDone && (
                    <div className="pt-4 border-t border-gray-200">
                        <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1">Work Done</h3>
                        <p className="text-gray-800">{job.workDone}</p>
                    </div>
                )}
            </div>

            {/* Financial Details */}
            <div className="mb-10">
                <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-4 border-b-2 border-gray-900 pb-2">Parts & Labor Breakdown</h3>
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b-2 border-gray-300">
                            <th className="py-3 px-2 text-gray-500 font-black uppercase tracking-widest text-[10px]">Description</th>
                            <th className="py-3 px-2 text-center text-gray-500 font-black uppercase tracking-widest text-[10px] w-24">Qty</th>
                            <th className="py-3 px-2 text-right text-gray-500 font-black uppercase tracking-widest text-[10px] w-32">Unit Price</th>
                            <th className="py-3 px-2 text-right text-gray-500 font-black uppercase tracking-widest text-[10px] w-32">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {job.partsUsed.map((part, i) => (
                            <tr key={i}>
                                <td className="py-4 px-2 text-gray-800 font-bold">{part.partName}</td>
                                <td className="py-4 px-2 text-center text-gray-600">{part.quantity}</td>
                                <td className="py-4 px-2 text-right text-gray-600">₹{(part.partCost || 0).toLocaleString()}</td>
                                <td className="py-4 px-2 text-right text-gray-900 font-black">₹{((part.partCost || 0) * (part.quantity || 1)).toLocaleString()}</td>
                            </tr>
                        ))}
                        {job.laborCost > 0 && (
                            <tr>
                                <td className="py-4 px-2 text-gray-800 font-bold">Service & Labor Charges</td>
                                <td className="py-4 px-2 text-center text-gray-600">-</td>
                                <td className="py-4 px-2 text-right text-gray-600">-</td>
                                <td className="py-4 px-2 text-right text-gray-900 font-black">₹{(job.laborCost || 0).toLocaleString()}</td>
                            </tr>
                        )}
                        {(!job.partsUsed.length && !job.laborCost) && (
                            <tr>
                                <td colSpan="4" className="py-8 text-center text-gray-400 italic">No charges added yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Summary Box */}
            <div className="flex justify-end mb-16 mt-8">
                <div className="w-2/3 md:w-1/2 border-2 border-gray-900 rounded-xl p-6 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600 font-bold uppercase tracking-widest text-xs">Subtotal</span>
                        <span className="text-gray-900 font-bold">₹{(job.actualCost || 0).toLocaleString()}</span>
                    </div>
                    {/* Expandable for taxes if needed in the future */}
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-300">
                        <span className="text-xl font-black text-gray-900 uppercase tracking-widest">Total Amount</span>
                        <span className="text-3xl font-black text-gray-900">₹{(job.actualCost || 0).toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Footer / Signatures */}
            <div className="grid grid-cols-2 gap-16 mt-16 pb-8">
                <div className="text-center pt-8 border-t border-gray-300">
                    <p className="text-gray-800 font-black uppercase tracking-widest text-xs mb-1">Customer Signature</p>
                    <p className="text-gray-400 text-[10px]">I acknowledge receipt and agree to terms.</p>
                </div>
                <div className="text-center pt-8 border-t border-gray-300">
                    <p className="text-gray-800 font-black uppercase tracking-widest text-xs mb-1">Authorized Signatory</p>
                    <p className="text-gray-400 text-[10px]">For Service & Repair Center</p>
                </div>
            </div>

            {/* Terms Footer */}
            <div className="mt-8 text-[10px] text-gray-400 text-center border-t border-gray-100 pt-6 font-medium">
                <p>1. Parts replaced carry standard warranty as per manufacturer. Labor is non-refundable.</p>
                <p>2. Goods left over 30 days post-repair are subject to disposal or storage fees.</p>
                <p className="mt-2 font-bold text-gray-500">Thank you for choosing us for your service needs!</p>
            </div>
        </div>
        </>
    );
};

export default CustomerServiceJobDetail;
