import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, Search, User, Package } from 'lucide-react';
import serviceCustomerService from '../services/serviceCustomerService';
import customerServiceJobService from '../services/customerServiceJobService';
import { toast } from 'react-toastify';

const CustomerServiceJobForm = ({ onClose, onSuccess, initialData = null }) => {
    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [customerSearch, setCustomerSearch] = useState('');
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
    const [isWalkIn, setIsWalkIn] = useState(false);

    const [formData, setFormData] = useState({
        customerId: '',
        walkInCustomer: {
            name: '',
            phone: ''
        },
        productName: '',
        productBrand: '',
        productModel: '',
        serialNumber: '',
        problemDescription: '',
        diagnosis: '',
        workDone: '',
        estimatedCost: 0,
        laborCost: 0,
        partsUsed: [],
        jobStatus: 'received',
        priority: 'normal',
        receivedDate: new Date().toISOString().split('T')[0],
        estimatedDeliveryDate: '',
        technicianName: '',
        internalNotes: '',
        customerNotes: ''
    });

    // Populate form if editing
    useEffect(() => {
        if (initialData) {
            setFormData({
                customerId: initialData.customerId?._id || initialData.customerId || '',
                walkInCustomer: initialData.walkInCustomer || { name: '', phone: '' },
                productName: initialData.productName || '',
                productBrand: initialData.productBrand || '',
                productModel: initialData.productModel || '',
                serialNumber: initialData.serialNumber || '',
                problemDescription: initialData.problemDescription || '',
                diagnosis: initialData.diagnosis || '',
                workDone: initialData.workDone || '',
                estimatedCost: initialData.estimatedCost || 0,
                laborCost: initialData.laborCost || 0,
                partsUsed: initialData.partsUsed || [],
                jobStatus: initialData.jobStatus || 'received',
                priority: initialData.priority || 'normal',
                receivedDate: initialData.receivedDate ? new Date(initialData.receivedDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                estimatedDeliveryDate: initialData.estimatedDeliveryDate ? new Date(initialData.estimatedDeliveryDate).toISOString().split('T')[0] : '',
                technicianName: initialData.technicianName || '',
                internalNotes: initialData.internalNotes || '',
                customerNotes: initialData.customerNotes || ''
            });

            if (initialData.walkInCustomer && (initialData.walkInCustomer.name || initialData.walkInCustomer.phone)) {
                setIsWalkIn(true);
            }

            if (initialData.customerId && typeof initialData.customerId === 'object') {
                setCustomerSearch(initialData.customerId.name);
            }
        }
    }, [initialData]);

    // Fetch customers for the selector
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const data = await serviceCustomerService.getAllServiceCustomers({ limit: 1000 });
                setCustomers(data.serviceCustomers || []);
            } catch (error) {
                console.error('Error fetching customers:', error);
                toast.error('Failed to load customers');
            }
        };
        fetchCustomers();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone.includes(customerSearch)
    );

    const handleCustomerSelect = (customer) => {
        setFormData(prev => ({ 
            ...prev, 
            customerId: customer._id,
            walkInCustomer: { name: '', phone: '' } 
        }));
        setCustomerSearch(customer.name);
        setShowCustomerDropdown(false);
        setIsWalkIn(false);
    };

    const toggleWalkIn = () => {
        const newVal = !isWalkIn;
        setIsWalkIn(newVal);
        if (newVal) {
            setFormData(prev => ({ ...prev, customerId: '', customerSearch: '' }));
            setCustomerSearch('');
        }
    };

    // Parts handling
    const addPart = () => {
        setFormData(prev => ({
            ...prev,
            partsUsed: [...prev.partsUsed, { partName: '', partCost: 0, quantity: 1 }]
        }));
    };

    const removePart = (index) => {
        setFormData(prev => ({
            ...prev,
            partsUsed: prev.partsUsed.filter((_, i) => i !== index)
        }));
    };

    const handlePartChange = (index, field, value) => {
        const newParts = [...formData.partsUsed];
        newParts[index][field] = value;
        setFormData(prev => ({ ...prev, partsUsed: newParts }));
    };

    const calculateTotalCost = () => {
        const partsCost = formData.partsUsed.reduce((sum, part) => sum + (Number(part.partCost) * Number(part.quantity)), 0);
        return Number(formData.laborCost) + partsCost;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!isWalkIn && !formData.customerId) {
            toast.error('Please select a customer or mark as walk-in');
            return;
        }
        if (isWalkIn && !formData.walkInCustomer.name) {
            toast.error('Walk-in customer name is required');
            return;
        }
        if (!formData.productName) {
            toast.error('Product name is required');
            return;
        }

        try {
            setLoading(true);
            const cleanedParts = formData.partsUsed.filter(p => p.partName.trim() !== '');
            const submitData = { ...formData, partsUsed: cleanedParts };

            if (initialData) {
                await customerServiceJobService.updateJob(initialData._id, submitData);
                toast.success('Service job updated successfully');
            } else {
                await customerServiceJobService.createJob(submitData);
                toast.success('Service job created successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.message || 'Failed to save service job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[150] p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-white dark:bg-slate-800 rounded-t-xl sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            {initialData ? 'Edit Service Job' : 'New Service Job'}
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Receive and track customer product repairs</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Section: Customer Info */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <User className="w-5 h-5" />
                            <h3 className="font-bold uppercase tracking-wider text-sm">Customer Information</h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                            {!isWalkIn ? (
                                <div className="relative">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search Customer <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <input
                                            type="text"
                                            value={customerSearch}
                                            onChange={(e) => {
                                                setCustomerSearch(e.target.value);
                                                setShowCustomerDropdown(true);
                                            }}
                                            onFocus={() => setShowCustomerDropdown(true)}
                                            placeholder="Name or phone..."
                                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                        />
                                    </div>
                                    {showCustomerDropdown && customerSearch.length > 0 && (
                                        <div className="absolute z-20 w-full mt-1 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                                            {filteredCustomers.length > 0 ? (
                                                filteredCustomers.map(c => (
                                                    <div
                                                        key={c._id}
                                                        onClick={() => handleCustomerSelect(c)}
                                                        className="px-4 py-3 hover:bg-primary/5 cursor-pointer border-b last:border-0 dark:border-slate-600"
                                                    >
                                                        <p className="font-bold text-sm text-gray-900 dark:text-white">{c.name}</p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">{c.phone}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="px-4 py-3 text-sm text-gray-500 italic">No customers found</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Walk-in Name <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            name="walkInCustomer.name"
                                            value={formData.walkInCustomer.name}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                            placeholder="Name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                                        <input
                                            type="text"
                                            name="walkInCustomer.phone"
                                            value={formData.walkInCustomer.phone}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                            placeholder="Phone number"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="pb-1">
                                <button
                                    type="button"
                                    onClick={toggleWalkIn}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        isWalkIn 
                                        ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                                    }`}
                                >
                                    {isWalkIn ? '✓ Walk-in Mode' : '+ Use Walk-in Mode'}
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Section: Product Info */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2 text-primary">
                            <Package className="w-5 h-5" />
                            <h3 className="font-bold uppercase tracking-wider text-sm">Product Details</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="productName"
                                    value={formData.productName}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="e.g. Sony Mirrorless Camera, Laptop, etc."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
                                <input
                                    type="text"
                                    name="productBrand"
                                    value={formData.productBrand}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="e.g. Sony, Dell, Canon"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
                                <input
                                    type="text"
                                    name="productModel"
                                    value={formData.productModel}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="e.g. A7IV, Latitude 5420"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Serial Number</label>
                                <input
                                    type="text"
                                    name="serialNumber"
                                    value={formData.serialNumber}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="SN / UID"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
                                <select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                >
                                    <option value="low">Low</option>
                                    <option value="normal">Normal</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Problem Description <span className="text-red-500">*</span></label>
                            <textarea
                                name="problemDescription"
                                value={formData.problemDescription}
                                onChange={handleInputChange}
                                required
                                rows="3"
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                placeholder="Details about the issue reported by the customer..."
                            />
                        </div>
                    </section>

                    {/* Section: Job Workflow */}
                    <section className="space-y-4">
                         <div className="flex items-center gap-2 text-primary">
                            <Save className="w-5 h-5" />
                            <h3 className="font-bold uppercase tracking-wider text-sm">Diagnosis & Work</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Technical Diagnosis</label>
                                <textarea
                                    name="diagnosis"
                                    value={formData.diagnosis}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="What's actually wrong? (Internal use)"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Work Done</label>
                                <textarea
                                    name="workDone"
                                    value={formData.workDone}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                    placeholder="Action taken to fix the issue..."
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select
                                    name="jobStatus"
                                    value={formData.jobStatus}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                >
                                    <option value="received">Received</option>
                                    <option value="awaiting_approval">Awaiting Approval</option>
                                    <option value="diagnosed">Diagnosed</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="ready">Ready (Completed)</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Received Date</label>
                                <input
                                    type="date"
                                    name="receivedDate"
                                    value={formData.receivedDate}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Est. Delivery Date</label>
                                <input
                                    type="date"
                                    name="estimatedDeliveryDate"
                                    value={formData.estimatedDeliveryDate}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Section: Costs & Parts */}
                    <section className="bg-gray-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Plus className="w-4 h-4 text-primary" /> Spare Parts & Labor
                            </h3>
                            <button
                                type="button"
                                onClick={addPart}
                                className="text-sm text-primary font-bold hover:underline"
                            >
                                + Add Spare Part
                            </button>
                        </div>

                        {formData.partsUsed.map((part, index) => (
                            <div key={index} className="flex gap-4 items-end animate-in slide-in-from-left-2 duration-200">
                                <div className="flex-1">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Part Name</label>
                                    <input
                                        type="text"
                                        value={part.partName}
                                        onChange={(e) => handlePartChange(index, 'partName', e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg outline-none dark:text-white"
                                        placeholder="Name"
                                    />
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Cost</label>
                                    <input
                                        type="number"
                                        value={part.partCost}
                                        onChange={(e) => handlePartChange(index, 'partCost', e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg outline-none dark:text-white"
                                    />
                                </div>
                                <div className="w-20">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Qty</label>
                                    <input
                                        type="number"
                                        value={part.quantity}
                                        onChange={(e) => handlePartChange(index, 'quantity', e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg outline-none dark:text-white"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removePart(index)}
                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        ))}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-200 dark:border-slate-700">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Labor Cost (₹)</label>
                                <input
                                    type="number"
                                    name="laborCost"
                                    value={formData.laborCost}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Initial Estimate (₹)</label>
                                <input
                                    type="number"
                                    name="estimatedCost"
                                    value={formData.estimatedCost}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <div className="text-right">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Calculated Total</p>
                                <p className="text-3xl font-black text-primary">₹{calculateTotalCost().toLocaleString()}</p>
                            </div>
                        </div>
                    </section>

                    {/* Section: Notes */}
                    <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Customer Notes (on invoice)</label>
                            <textarea
                                name="customerNotes"
                                value={formData.customerNotes}
                                onChange={handleInputChange}
                                rows="2"
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white text-sm"
                                placeholder="Notes visible to the customer..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Internal Notes</label>
                            <textarea
                                name="internalNotes"
                                value={formData.internalNotes}
                                onChange={handleInputChange}
                                rows="2"
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary/20 outline-none dark:text-white text-sm"
                                placeholder="Sensitive information only for staff..."
                            />
                        </div>
                    </section>
                </form>

                {/* Footer Footer */}
                <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-700 flex justify-end gap-3 bg-gray-50 dark:bg-slate-800/80 rounded-b-xl z-10">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        onClick={handleSubmit}
                        className="px-10 py-2.5 bg-primary text-white font-black rounded-xl hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : (initialData ? 'Update Job' : 'Create Job')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomerServiceJobForm;
