import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Swal from 'sweetalert2';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

/**
 * Reusable General Data Manager Component
 * Similar to CompanyCodeDataUtils but for General Data tables
 * 
 * @param {Object} config - Configuration object
 * @param {string} config.tableName - Supabase table name
 * @param {string} config.title - Display title (e.g., "Nature of Updates")
 * @param {string} config.singularTitle - Singular form (e.g., "Nature of Update")
 * @param {string} config.codePrefix - Code prefix (e.g., "NOU" for NOU-001)
 * @param {string} config.codeField - Code field name in DB (e.g., "NatureOfUpdateCode")
 * @param {string} config.nameField - Name field in DB (e.g., "NatureOfUpdateName")
 * @param {string} config.placeholder - Input placeholder text
 */
const GeneralDataUtils = ({ config }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    [config.nameField]: ''
  });

  useEffect(() => {
    fetchItems();
  }, []);
  
  const fetchItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from(config.tableName)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error(`Error fetching ${config.title}:`, error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || `Failed to fetch ${config.title.toLowerCase()}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const generateNextCode = () => {
    if (items.length === 0) return `${config.codePrefix}-00001`;
    
    const codes = items
      .map(item => item[config.codeField])
      .filter(code => code && code.startsWith(`${config.codePrefix}-`))
      .map(code => parseInt(code.split('-')[1]))
      .filter(num => !isNaN(num));
    
    const maxNumber = codes.length > 0 ? Math.max(...codes) : 0;
    const nextNumber = maxNumber + 1;
    return `${config.codePrefix}-${String(nextNumber).padStart(5, '0')}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData[config.nameField].trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Required Field',
        text: `${config.singularTitle} Name is required`,
      });
      return;
    }

    try {
      if (editMode && currentItem) {
        const { error } = await supabase
          .from(config.tableName)
          .update({
            [config.nameField]: formData[config.nameField]
          })
          .eq('id', currentItem.id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: `${config.singularTitle} updated successfully`,
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        const newCode = generateNextCode();
        
        const { error } = await supabase
          .from(config.tableName)
          .insert([{
            [config.codeField]: newCode,
            [config.nameField]: formData[config.nameField]
          }]);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: `${config.singularTitle} added successfully with code ${newCode}`,
          timer: 1500,
          showConfirmButton: false,
        });
      }

      handleCloseModal();
      fetchItems();
    } catch (error) {
      console.error(`Error saving ${config.singularTitle}:`, error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || `Failed to save ${config.singularTitle.toLowerCase()}`,
      });
    }
  };

  const handleEdit = (item) => {
    setCurrentItem(item);
    setFormData({
      [config.nameField]: item[config.nameField] || ''
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id, code) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete ${config.singularTitle} "${code}"? This action cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from(config.tableName)
          .delete()
          .eq('id', id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: `${config.singularTitle} has been deleted.`,
          timer: 1500,
          showConfirmButton: false,
        });

        fetchItems();
      } catch (error) {
        console.error(`Error deleting ${config.singularTitle}:`, error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || `Failed to delete ${config.singularTitle.toLowerCase()}`,
        });
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentItem(null);
    setFormData({
      [config.nameField]: ''
    });
  };

  const filteredItems = items.filter(item =>
    item[config.codeField]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item[config.nameField]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading {config.title.toLowerCase()}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            {config.title}
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Total: {items.length} {items.length !== 1 ? config.title.toLowerCase() : config.singularTitle.toLowerCase()}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl font-semibold"
        >
          <Plus size={18} />
          Add {config.singularTitle}
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={`Search ${config.title.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Code</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{config.singularTitle} Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Created</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm 
                      ? `No ${config.title.toLowerCase()} match your search` 
                      : `No ${config.title.toLowerCase()} found. Click "Add ${config.singularTitle}" to create one.`
                    }
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                        {item[config.codeField]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900">{item[config.nameField]}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.created_at 
                        ? new Date(item.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })
                        : '-'
                      }
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleEdit(item)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors text-sm font-semibold"
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item[config.codeField])}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm font-semibold"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-800">
                {editMode ? `Edit ${config.singularTitle}` : `Add New ${config.singularTitle}`}
              </h3>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {config.singularTitle} Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name={config.nameField}
                  value={formData[config.nameField]}
                  onChange={handleInputChange}
                  placeholder={config.placeholder}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  {editMode ? `Update ${config.singularTitle}` : `Add ${config.singularTitle}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneralDataUtils;