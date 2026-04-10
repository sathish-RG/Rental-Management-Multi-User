import React, { useState, useEffect } from 'react';
import { Search, Eye, Clock, AlertTriangle, CheckCircle, Edit2, X, Save, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import rentalService from '../../services/rentalService';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const ActiveRentals = () => {
    const [rentals, setRentals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Auth state for role check
    const user = useSelector((state) => state.login?.user);
    const isSuperAdmin = user?.role === 'superadmin';

    // Edit Modal State
    const [editingRental, setEditingRental] = useState(null);
    const [editForm, setEditForm] = useState({
        expectedReturnTime: '',
        advancePayment: 0,
        accessoriesPayment: 0,
        notes: ''
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchRentals();
    }, []);

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, pageSize]);

    const fetchRentals = async () => {
        try {
            const data = await rentalService.getAllRentals();
            setRentals(data.filter(r => r.status === 'active' || r.status === 'overdue'));
        } catch (err) {
            setError('Failed to fetch rentals');
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (rental) => {
        const { status, expectedReturnTime } = rental;

        if (status === 'completed') {
            return { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', label: 'Completed', icon: CheckCircle };
        }
        if (status === 'cancelled') {
            return { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200', label: 'Cancelled', icon: null };
        }
        if (status === 'overdue') {
            return { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', label: 'Overdue', icon: AlertTriangle };
        }

        if (expectedReturnTime) {
            const now = new Date();
            const expectedDate = new Date(expectedReturnTime);
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const expectedDay = new Date(expectedDate.getFullYear(), expectedDate.getMonth(), expectedDate.getDate());

            if (expectedDay < today) {
                return { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', label: 'Overdue', icon: AlertTriangle };
            } else if (expectedDay.getTime() === today.getTime()) {
                return { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', label: 'Due Today', icon: Clock };
            }
        }

        return { color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-200', label: 'Active', icon: null };
    };

    const handleEditClick = (rental) => {
        setEditingRental(rental);
        setEditForm({
            expectedReturnTime: rental.expectedReturnTime ? new Date(rental.expectedReturnTime).toISOString().slice(0, 16) : '',
            advancePayment: rental.advancePayment || 0,
            accessoriesPayment: rental.accessoriesPayment || 0,
            notes: rental.notes || ''
        });
    };

    const handleUpdateRental = async () => {
        try {
            setIsSaving(true);
            await rentalService.updateRental(editingRental._id, {
                expectedReturnTime: editForm.expectedReturnTime || null,
                advancePayment: parseFloat(editForm.advancePayment),
                accessoriesPayment: parseFloat(editForm.accessoriesPayment),
                notes: editForm.notes
            });
            toast.success('Rental updated successfully');
            setEditingRental(null);
            fetchRentals();
        } catch (err) {
            toast.error(err.message || 'Failed to update rental');
        } finally {
            setIsSaving(false);
        }
    };

    // Filtered results
    const filteredRentals = rentals.filter(rental =>
        rental.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.rentalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.customer?.phone?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination calculations
    const totalItems = filteredRentals.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);
    const paginatedRentals = filteredRentals.slice(startIndex, endIndex);

    // Smart page number generator with ellipsis
    const getPageNumbers = () => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
        const pages = [];
        pages.push(1);
        if (safePage > 3) pages.push('...');
        const start = Math.max(2, safePage - 1);
        const end = Math.min(totalPages - 1, safePage + 1);
        for (let i = start; i <= end; i++) pages.push(i);
        if (safePage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
        return pages;
    };

    const pageNumbers = getPageNumbers();

    if (loading) return <div className="p-6 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    return (
        <div className="p-6 bg-gray-50 dark:bg-slate-900 min-h-screen relative">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Active Rentals</h1>
                <button
                    onClick={() => navigate('/rentals/new')}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                >
                    New Rental
                </button>
            </div>

            {/* Search + Page Size Row */}
            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by customer, mobile or rental ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-ring dark:bg-slate-800 dark:text-white"
                    />
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    <label className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">Rows per page:</label>
                    <select
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className="border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-ring"
                    >
                        {[5, 10, 20, 50].map(size => (
                            <option key={size} value={size}>{size}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Rentals Table */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-slate-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Rental ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Items</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Out Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Expected Return</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedRentals.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                        {searchTerm ? `No rentals match "${searchTerm}"` : 'No active rentals found'}
                                    </td>
                                </tr>
                            ) : (
                                paginatedRentals.map((rental) => (
                                    <tr key={rental._id} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                            {rental.rentalId}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                            {rental.customer?.name}
                                            <div className="text-xs text-gray-400">{rental.customer?.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                                            {rental.items.length} items
                                            <div className="text-xs text-gray-400 truncate max-w-xs">
                                                {rental.items.map(i => i.item?.rentalProductId?.name || 'Unknown').join(', ')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                            {new Date(rental.outTime).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                            {rental.expectedReturnTime ? (
                                                <div>
                                                    <div>{new Date(rental.expectedReturnTime).toLocaleString()}</div>
                                                    {(() => {
                                                        const now = new Date();
                                                        const expectedDate = new Date(rental.expectedReturnTime);
                                                        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                                                        const expectedDay = new Date(expectedDate.getFullYear(), expectedDate.getMonth(), expectedDate.getDate());

                                                        if (expectedDay < today) {
                                                            return <div className="text-xs text-red-600 dark:text-red-400 font-semibold">Overdue!</div>;
                                                        } else if (expectedDay.getTime() === today.getTime()) {
                                                            return <div className="text-xs text-yellow-600 dark:text-yellow-400 font-semibold">Due Today!</div>;
                                                        }
                                                        return null;
                                                    })()}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">No return date set</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {(() => {
                                                const statusInfo = getStatusInfo(rental);
                                                const StatusIcon = statusInfo.icon;
                                                return (
                                                    <span className={`px-2 py-1 inline-flex items-center text-xs leading-5 font-semibold rounded-full ${statusInfo.color}`}>
                                                        {StatusIcon && <StatusIcon className="w-3 h-3 mr-1" />}
                                                        {statusInfo.label}
                                                    </span>
                                                );
                                            })()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {isSuperAdmin && (
                                                <button
                                                    onClick={() => handleEditClick(rental)}
                                                    className="inline-flex items-center text-amber-600 hover:text-amber-900 dark:text-amber-500 dark:hover:text-amber-400 mr-4 transition-colors"
                                                    title="Edit Rental Details"
                                                >
                                                    <Edit2 className="w-4 h-4 mr-1" /> Edit
                                                </button>
                                            )}
                                            <button
                                                onClick={() => navigate(`/rentals/return/${rental._id}`)}
                                                className="inline-flex items-center text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                                            >
                                                Return
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                {totalItems > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 gap-3">
                        {/* Results summary */}
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Showing{' '}
                            <span className="font-semibold text-gray-700 dark:text-gray-200">{startIndex + 1}</span>
                            {' '}–{' '}
                            <span className="font-semibold text-gray-700 dark:text-gray-200">{endIndex}</span>
                            {' '}of{' '}
                            <span className="font-semibold text-gray-700 dark:text-gray-200">{totalItems}</span>
                            {' '}rental{totalItems !== 1 ? 's' : ''}
                            {searchTerm && <span className="text-gray-400"> (filtered)</span>}
                        </p>

                        {/* Page controls */}
                        <div className="flex items-center gap-1">
                            {/* First page */}
                            <button
                                onClick={() => setCurrentPage(1)}
                                disabled={safePage === 1}
                                aria-label="First page"
                                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronsLeft className="w-4 h-4" />
                            </button>

                            {/* Prev page */}
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={safePage === 1}
                                aria-label="Previous page"
                                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            {/* Page numbers */}
                            {pageNumbers.map((page, idx) =>
                                page === '...' ? (
                                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 dark:text-gray-500 select-none">…</span>
                                ) : (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        aria-label={`Page ${page}`}
                                        aria-current={safePage === page ? 'page' : undefined}
                                        className={`min-w-[2rem] h-8 px-2 rounded-lg text-sm font-medium transition-colors ${
                                            safePage === page
                                                ? 'bg-primary text-primary-foreground shadow-sm'
                                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            {/* Next page */}
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={safePage === totalPages}
                                aria-label="Next page"
                                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>

                            {/* Last page */}
                            <button
                                onClick={() => setCurrentPage(totalPages)}
                                disabled={safePage === totalPages}
                                aria-label="Last page"
                                className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronsRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal (Super Admin only) */}
            {editingRental && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-slate-700">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Edit Active Rental</h2>
                            <button
                                onClick={() => setEditingRental(null)}
                                className="text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-slate-700 dark:hover:text-white p-1.5 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Expected Return Time</label>
                                <input
                                    type="datetime-local"
                                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary/50"
                                    value={editForm.expectedReturnTime}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, expectedReturnTime: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Advance Payment (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary/50"
                                    value={editForm.advancePayment}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, advancePayment: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Accessories Payment (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary/50"
                                    value={editForm.accessoriesPayment}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, accessoriesPayment: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rental Notes</label>
                                <textarea
                                    rows="3"
                                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-primary/50 resize-none"
                                    value={editForm.notes}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                                    placeholder="Add any internal update notes here..."
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <button
                                onClick={() => setEditingRental(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 dark:bg-slate-700 dark:text-gray-200 dark:border-slate-600 dark:hover:bg-slate-600"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateRental}
                                disabled={isSaving}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg shadow-sm hover:bg-primary/90 disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActiveRentals;
