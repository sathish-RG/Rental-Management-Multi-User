import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import categoryService from "../services/categoryService";

const CategoryManagement = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.login?.user || null);

  // Categories state
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active"
  });
  const [formErrors, setFormErrors] = useState({});

  // Fetch categories
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      // Pass null to get all categories regardless of status
      const categoriesData = await categoryService.getAllCategories(null);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.name?.trim()) {
      errors.name = "Category name is required";
    }

    if (formData.name?.trim().length < 2) {
      errors.name = "Category name must be at least 2 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, formData);
      } else {
        await categoryService.createCategory(formData);
      }

      // Reset form and refresh categories
      resetForm();
      await fetchCategories();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving category:', error);
      setError('Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
      status: category.status
    });
    setShowModal(true);
  };

  // Handle status toggle
  const handleStatusToggle = async (category) => {
    try {
      const newStatus = category.status === 'active' ? 'inactive' : 'active';
      await categoryService.toggleCategoryStatus(category.id, newStatus);
      await fetchCategories();
    } catch (error) {
      console.error('Error updating category status:', error);
      setError('Failed to update category status');
    }
  };

  // Handle delete
  const handleDelete = async (category) => {
    if (window.confirm(`Are you sure you want to delete the category "${category.name}"? This action cannot be undone.`)) {
      try {
        setLoading(true);
        await categoryService.deleteCategory(category.id);
        await fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        setError('Failed to delete category');
      } finally {
        setLoading(false);
      }
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      status: "active"
    });
    setEditingCategory(null);
    setFormErrors({});
  };

  const canModify = user?.role === "superadmin";

  return (
    <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-3 rounded mb-4 flex items-center justify-between">
          <span className="text-sm sm:text-base">❌ {error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 ml-2 sm:ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-gray-100 rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2 sm:gap-3">
              <span className="bg-primary p-1.5 sm:p-2 rounded-lg text-primary-foreground text-sm sm:text-base">🏷️</span>
              <span className="truncate">Category Management</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">
              Manage your product categories - {categories.length} categories total
            </p>
          </div>
          {canModify && (
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-sm transition-all duration-200 flex items-center gap-2 min-w-0 whitespace-nowrap"
            >
              <span className="text-base sm:text-lg">➕</span>
              <span className="hidden sm:inline">Add New Category</span>
              <span className="sm:hidden">Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Categories Display */}
      {loading && categories.length === 0 ? (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-primary"></div>
          <span className="ml-3 sm:ml-4 text-sm sm:text-base text-gray-600">Loading categories...</span>
        </div>
      ) : !loading && categories.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <div className="text-gray-400 text-4xl sm:text-6xl mb-4">🏷️</div>
          <p className="text-gray-600 text-base sm:text-lg">No categories found</p>
          {canModify && (
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="mt-3 sm:mt-4 bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold text-sm sm:text-base shadow-sm"
            >
              Create First Category
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {categories.map((category) => (
            <div key={category.id} className="bg-gray-100 rounded-lg shadow-sm p-4 sm:p-6 border border-gray-300 dark:border-slate-700 transition-colors duration-300">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-slate-100 truncate flex-1 mr-2">
                  {category.name}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${category.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                  }`}>
                  {category.status}
                </span>
              </div>

              {category.description && (
                <p className="text-sm text-gray-600 dark:text-slate-400 mb-4 line-clamp-2">
                  {category.description}
                </p>
              )}

              {canModify && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => handleEdit(category)}
                    className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800 py-2 px-3 sm:px-4 rounded-lg transition-colors font-medium text-sm sm:text-base"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleStatusToggle(category)}
                    className={`py-2 px-3 sm:px-4 rounded-lg transition-colors font-medium text-sm sm:text-base ${category.status === 'active'
                        ? 'bg-red-100 hover:bg-red-200 text-red-700'
                        : 'bg-green-100 hover:bg-green-200 text-green-700'
                      }`}
                  >
                    {category.status === 'active' ? '🚫 Deactivate' : '✅ Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    className="bg-red-100 hover:bg-red-200 text-red-700 py-2 px-3 sm:px-4 rounded-lg transition-colors font-medium text-sm sm:text-base"
                  >
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Category Modal */}
      {showModal && canModify && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-100 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-slate-100">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h2>
              <button
                onClick={() => { setShowModal(false); resetForm(); }}
                className="text-gray-400 hover:text-gray-600 text-xl sm:text-2xl"
              >✕</button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              {/* Category Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Category Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent ${formErrors.name ? "border-red-500" : "border-gray-300"}`}
                  placeholder="Enter category name"
                />
                {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent bg-white dark:bg-slate-800 dark:text-slate-100"
                  placeholder="Enter category description"
                  rows="3"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-4 pt-4 sm:pt-6 border-t">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 dark:text-slate-300 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base order-2 sm:order-1"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-colors text-sm sm:text-base order-1 sm:order-2 ${loading
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm hover:shadow-md"
                    }`}
                >
                  {loading
                    ? "Saving..."
                    : editingCategory
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;
