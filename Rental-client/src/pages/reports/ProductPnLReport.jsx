import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Package, Wrench, RefreshCw, AlertCircle, X } from 'lucide-react';
import { getProductPnLReport, getItemPnLReport } from '../../services/reportService';

const ProductPnLReport = () => {
    const [loading, setLoading] = useState(true);
    const [pnlData, setPnlData] = useState([]);
    const [error, setError] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [itemData, setItemData] = useState([]);
    const [loadingItems, setLoadingItems] = useState(false);

    useEffect(() => {
        fetchPnLData();
    }, []);

    const fetchPnLData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getProductPnLReport();
            if (response.success) {
                setPnlData(response.data);
            } else {
                setError(response.message || 'Failed to fetch P&L data');
            }
        } catch (err) {
            console.error('Error fetching P&L data:', err);
            setError('An error occurred while fetching reports.');
        } finally {
            setLoading(false);
        }
    };

    const handleProductClick = async (product) => {
        setSelectedProduct(product);
        try {
            setLoadingItems(true);
            setItemData([]);
            const response = await getItemPnLReport(product._id);
            if (response.success) {
                setItemData(response.data);
            }
        } catch (err) {
            console.error('Error fetching item P&L data:', err);
        } finally {
            setLoadingItems(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    if (loading && pnlData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm animate-pulse">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="mt-4 text-sm font-black text-slate-500 tracking-widest uppercase">Analyzing Profit & Loss...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-white dark:bg-slate-800 rounded-xl border border-red-200 dark:border-red-900/30">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Failed to load report</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-6">{error}</p>
                <button
                    onClick={fetchPnLData}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors font-medium"
                >
                    <RefreshCw className="w-4 h-4" /> Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 overscroll-x-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                            <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-slate-800 dark:text-white transition-colors">Product Profit & Loss</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Detailed breakdown of earnings, costs, and ROI per product</p>
                        </div>
                    </div>
                    <div>
                        <button
                            onClick={fetchPnLData}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="px-6 py-4">Product Info</th>
                                <th className="px-6 py-4 text-center">Assets (Qty)</th>
                                <th className="px-6 py-4 text-right">Purchase Cost</th>
                                <th className="px-6 py-4 text-right">Maint. Cost</th>
                                <th className="px-6 py-4 text-right">Total Earnings</th>
                                <th className="px-6 py-4 text-right">Net Profit</th>
                                <th className="px-6 py-4 text-center">ROI</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700/50">
                            {pnlData.length > 0 ? (
                                pnlData.map((item) => (
                                    <tr 
                                        key={item._id} 
                                        onClick={() => handleProductClick(item)}
                                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors">{item.name}</div>
                                            <div className="text-xs text-slate-500 mt-1">{item.categoryName || 'Uncategorized'} | SKU: {item.sku || 'N/A'}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium text-xs border border-slate-200 dark:border-slate-700">
                                                <Package className="w-3.5 h-3.5" />
                                                {item.totalAssets}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right text-slate-600 dark:text-slate-300 font-medium">
                                            {formatCurrency(item.totalPurchaseCost)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                                                <Wrench className="w-3.5 h-3.5" />
                                                {formatCurrency(item.totalMaintenanceCost)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                                                <DollarSign className="w-4 h-4" />
                                                {formatCurrency(item.totalRevenue)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className={`font-black text-base ${item.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                                {item.netProfit > 0 ? '+' : ''}{formatCurrency(item.netProfit)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-xs ${
                                                item.roiPercent >= 100 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' :
                                                item.roiPercent > 0 ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                                                'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
                                            }`}>
                                                {item.roiPercent >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                                                {item.roiPercent.toFixed(1)}%
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                                        No products found or data available to calculate P&L.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="bg-slate-50 dark:bg-slate-900/80 font-bold text-slate-800 dark:text-white border-t-2 border-slate-200 dark:border-slate-700">
                            <tr>
                                <td className="px-6 py-4 uppercase text-xs tracking-wider">Grand Total</td>
                                <td className="px-6 py-4 text-center">{pnlData.reduce((sum, item) => sum + item.totalAssets, 0)}</td>
                                <td className="px-6 py-4 text-right">{formatCurrency(pnlData.reduce((sum, item) => sum + item.totalPurchaseCost, 0))}</td>
                                <td className="px-6 py-4 text-right">{formatCurrency(pnlData.reduce((sum, item) => sum + item.totalMaintenanceCost, 0))}</td>
                                <td className="px-6 py-4 text-right text-emerald-600 dark:text-emerald-400">{formatCurrency(pnlData.reduce((sum, item) => sum + item.totalRevenue, 0))}</td>
                                <td className="px-6 py-4 text-right">
                                    {formatCurrency(pnlData.reduce((sum, item) => sum + item.netProfit, 0))}
                                </td>
                                <td className="px-6 py-4 text-center text-xs text-slate-500">Avg across products</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Item Details Modal */}
            {selectedProduct && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[150] p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-5xl my-8 flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center p-6 border-b dark:border-slate-700">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Package className="w-5 h-5 text-primary" />
                                    {selectedProduct.name} - Individual Assets
                                </h3>
                                <p className="text-sm text-slate-500 mt-1">Detailed P&L for every specific item of this product.</p>
                            </div>
                            <button onClick={() => setSelectedProduct(null)} className="text-gray-400 hover:text-gray-500 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto overflow-x-auto flex-grow">
                            {loadingItems ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                    <span className="mt-4 text-sm font-medium text-slate-500">Loading asset details...</span>
                                </div>
                            ) : (
                                <table className="w-full text-left text-sm whitespace-nowrap border border-slate-200 dark:border-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider text-[11px]">
                                        <tr>
                                            <th className="px-4 py-3">Identifier</th>
                                            <th className="px-4 py-3">Status/Cond.</th>
                                            <th className="px-4 py-3 text-right">Purchase Cost</th>
                                            <th className="px-4 py-3 text-right">Maint. Cost</th>
                                            <th className="px-4 py-3 text-right">Total Earnings</th>
                                            <th className="px-4 py-3 text-right">Net Profit</th>
                                            <th className="px-4 py-3 text-center">ROI</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700/50">
                                        {itemData.length > 0 ? (
                                            itemData.map((asset) => (
                                                <tr key={asset._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{asset.uniqueIdentifier}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-col gap-1">
                                                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase w-fit ${asset.status === 'available' ? 'bg-emerald-100 text-emerald-700' : asset.status === 'rented' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                                                                {asset.status}
                                                            </span>
                                                            <span className="text-xs text-slate-500">{asset.condition}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">{formatCurrency(asset.purchaseCost)}</td>
                                                    <td className="px-4 py-3 text-right text-amber-600 dark:text-amber-400">{formatCurrency(asset.totalServiceCost)}</td>
                                                    <td className="px-4 py-3 text-right text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(asset.totalRevenue)}</td>
                                                    <td className="px-4 py-3 text-right">
                                                        <span className={`font-bold ${asset.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                            {asset.netProfit > 0 ? '+' : ''}{formatCurrency(asset.netProfit)}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center font-bold">
                                                        <span className={`${asset.roiPercent >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                            {asset.roiPercent.toFixed(1)}%
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                                                    No assets found for this product.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductPnLReport;
