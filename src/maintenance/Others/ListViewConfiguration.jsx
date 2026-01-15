import { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";

export default function ListViewConfiguration() {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [motherFieldOptions, setMotherFieldOptions] = useState([]);
  const [showAddMotherFieldModal, setShowAddMotherFieldModal] = useState(false);
  const [newMotherField, setNewMotherField] = useState('');
  
  // Pagination & Filter States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterMotherField, setFilterMotherField] = useState('');
  
  const [formData, setFormData] = useState({
    fieldName: '',
    MotherFieldCode: '',
    isVisible: true,
    columnOrder: null
  });

  useEffect(() => {
    fetchConfigs();
    fetchMotherFields();
  }, []);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterMotherField, itemsPerPage]);

  const fetchMotherFields = async () => {
    try {
      const { data, error } = await supabase
        .from('MotherFieldConfiguration')
        .select('*')
        .order('MotherFieldOrder', { ascending: true });

      if (error) throw error;
      setMotherFieldOptions(data || []);
    } catch (error) {
      console.error('Error fetching mother fields:', error);
    }
  };

  const fetchConfigs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ListViewConfiguration')
        .select('*')
        .order('columnOrder', { ascending: true, nullsFirst: false });

      if (error) throw error;
      setConfigs(data || []);
    } catch (error) {
      console.error('Error fetching configs:', error);
      alert('Error loading configuration: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingConfig(null);
    setFormData({
      fieldName: '',
      MotherFieldCode: '',
      isVisible: true,
      columnOrder: configs.filter(c => c.isVisible).length + 1
    });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (config) => {
    setEditingConfig(config);
    setFormData({
      fieldName: config.fieldName,
      MotherFieldCode: config.MotherFieldCode || '',
      isVisible: config.isVisible,
      columnOrder: config.columnOrder
    });
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingConfig(null);
    setFormData({
      fieldName: '',
      MotherFieldCode: '',
      isVisible: true,
      columnOrder: null
    });
  };

  const handleSave = async () => {
    try {
      if (!formData.fieldName.trim()) {
        alert('Field Name is required!');
        return;
      }

      if (!formData.MotherFieldCode.trim()) {
        alert('Mother Field is required!');
        return;
      }

      setSaving(true);

      if (editingConfig) {
        // Update existing
        const { error } = await supabase
          .from('ListViewConfiguration')
          .update({
            fieldName: formData.fieldName,
            MotherFieldCode: formData.MotherFieldCode,
            isVisible: formData.isVisible,
            columnOrder: formData.isVisible ? formData.columnOrder : null,
            DateModified: new Date().toISOString()
          })
          .eq('id', editingConfig.id)
          .select();

        if (error) throw error;
        alert('✅ Configuration updated successfully!');
      } else {
        // Insert new
        const { error } = await supabase
          .from('ListViewConfiguration')
          .insert([{
            fieldName: formData.fieldName,
            MotherFieldCode: formData.MotherFieldCode,
            isVisible: formData.isVisible,
            columnOrder: formData.isVisible ? formData.columnOrder : null,
            DateModified: new Date().toISOString()
          }])
          .select();

        if (error) throw error;
        alert('✅ Configuration added successfully!');
      }

      handleCloseModal();
      fetchConfigs();
    } catch (error) {
      console.error('Error saving config:', error);
      alert('❌ Error saving: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, fieldName) => {
    if (!window.confirm(`Are you sure you want to delete "${fieldName}"?`)) return;

    try {
      const { error } = await supabase
        .from('ListViewConfiguration')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('✅ Configuration deleted successfully!');
      fetchConfigs();
    } catch (error) {
      console.error('Error deleting config:', error);
      alert('❌ Error deleting: ' + error.message);
    }
  };

  const handleToggleVisibility = async (id, currentValue, fieldName) => {
    try {
      const { error } = await supabase
        .from('ListViewConfiguration')
        .update({
          isVisible: !currentValue,
          columnOrder: !currentValue ? (configs.filter(c => c.isVisible).length + 1) : null,
          DateModified: new Date().toISOString()
        })
        .eq('id', id)
        .select();

      if (error) throw error;
      fetchConfigs();
    } catch (error) {
      console.error('Error toggling visibility:', error);
      alert('❌ Error updating visibility: ' + error.message);
    }
  };

  const moveUp = async (index) => {
    if (index === 0) return;
    
    const newConfigs = [...configs];
    const temp = newConfigs[index].columnOrder;
    newConfigs[index].columnOrder = newConfigs[index - 1].columnOrder;
    newConfigs[index - 1].columnOrder = temp;

    [newConfigs[index], newConfigs[index - 1]] = [newConfigs[index - 1], newConfigs[index]];
    setConfigs(newConfigs);

    await updateOrder(newConfigs);
  };

  const moveDown = async (index) => {
    if (index === configs.length - 1) return;
    
    const newConfigs = [...configs];
    const temp = newConfigs[index].columnOrder;
    newConfigs[index].columnOrder = newConfigs[index + 1].columnOrder;
    newConfigs[index + 1].columnOrder = temp;

    [newConfigs[index], newConfigs[index + 1]] = [newConfigs[index + 1], newConfigs[index]];
    setConfigs(newConfigs);

    await updateOrder(newConfigs);
  };

  const updateOrder = async (orderedConfigs) => {
    try {
      const updates = orderedConfigs.map((config) => ({
        id: config.id,
        fieldName: config.fieldName,
        MotherFieldCode: config.MotherFieldCode,
        isVisible: config.isVisible,
        columnOrder: config.columnOrder,
        DateModified: new Date().toISOString()
      }));

      const { error } = await supabase
        .from('ListViewConfiguration')
        .upsert(updates);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating order:', error);
      alert('❌ Error updating order: ' + error.message);
    }
  };

  const handleAddMotherField = async () => {
    try {
      if (!newMotherField.trim()) {
        alert('Mother Field Name is required!');
        return;
      }

      setSaving(true);
      
      // Generate MotherFieldCode from name (e.g., "General Data" -> "GD")
      const code = newMotherField
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .join('');

      const { error } = await supabase
        .from('MotherFieldConfiguration')
        .insert([{
          MotherFieldName: newMotherField,
          MotherFieldCode: code,
          MotherFieldOrder: motherFieldOptions.length + 1
        }])
        .select();

      if (error) throw error;
      alert('✅ Mother Field added successfully!');
      setShowAddMotherFieldModal(false);
      setNewMotherField('');
      fetchMotherFields();
    } catch (error) {
      console.error('Error adding mother field:', error);
      alert('❌ Error adding: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMotherField = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? Fields using this will need reassignment.`)) return;

    try {
      const { error } = await supabase
        .from('MotherFieldConfiguration')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('✅ Mother Field deleted successfully!');
      fetchMotherFields();
    } catch (error) {
      console.error('Error deleting mother field:', error);
      alert('❌ Error deleting: ' + error.message);
    }
  };

  // Apply filters and pagination
  const searchFiltered = configs.filter(config =>
    config.fieldName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredConfigs = filterMotherField
    ? searchFiltered.filter(config => config.MotherFieldCode === filterMotherField)
    : searchFiltered;

  const totalPages = Math.ceil(filteredConfigs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedConfigs = filteredConfigs.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">List View Configuration</h1>
              <p className="text-gray-600 text-sm mt-1">Manage which fields appear in the customer list view</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddMotherFieldModal(true)}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition font-semibold"
              >
                Add Mother Field
              </button>
              <button
                onClick={handleOpenAddModal}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-semibold"
              >
                Add Field
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <input
            type="text"
            placeholder="🔍 Search field name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Filter and Pagination Controls */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Mother Field Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Filter by Tab:</label>
              <select
                value={filterMotherField}
                onChange={(e) => setFilterMotherField(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">All Tabs</option>
                {motherFieldOptions.map((option) => (
                  <option key={option.id} value={option.MotherFieldCode}>
                    {option.MotherFieldName}
                  </option>
                ))}
              </select>
            </div>

            {/* Items per page */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Show:</label>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-600">entries</span>
            </div>

            {/* Results count */}
            <div className="text-sm text-gray-600">
              Showing {filteredConfigs.length > 0 ? startIndex + 1 : 0} to {Math.min(endIndex, filteredConfigs.length)} of {filteredConfigs.length} entries
              {configs.length !== filteredConfigs.length && ` (filtered from ${configs.length} total)`}
            </div>
          </div>
        </div>

        {/* Configuration Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-blue-600 text-white text-center py-4">
            <h2 className="text-xl font-bold">FIELD CONFIGURATIONS</h2>
          </div>

          {paginatedConfigs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg mb-4">
                {filteredConfigs.length === 0 && configs.length > 0
                  ? 'No fields match your filters.'
                  : 'No fields configured yet.'}
              </p>
              {filteredConfigs.length === 0 && configs.length > 0 ? (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterMotherField('');
                  }}
                  className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={handleOpenAddModal}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Add First Field
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Field Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mother Field</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Visible</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Column Order</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Last Modified</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedConfigs.map((config) => {
                      const actualIndex = configs.findIndex(c => c.id === config.id);
                      return (
                        <tr key={config.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex gap-1">
                              <button
                                onClick={() => moveUp(actualIndex)}
                                disabled={actualIndex === 0}
                                className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Move Up"
                              >
                                ⬆️
                              </button>
                              <button
                                onClick={() => moveDown(actualIndex)}
                                disabled={actualIndex === configs.length - 1}
                                className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Move Down"
                              >
                                ⬇️
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {config.fieldName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                              {motherFieldOptions.find(m => m.MotherFieldCode === config.MotherFieldCode)?.MotherFieldName || config.MotherFieldCode || '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <button
                              onClick={() => handleToggleVisibility(config.id, config.isVisible, config.fieldName)}
                              className={`px-3 py-1 rounded text-xs font-semibold ${
                                config.isVisible
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {config.isVisible ? '✓ Visible' : '✗ Hidden'}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                            {config.columnOrder || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                            {config.DateModified ? new Date(config.DateModified).toLocaleDateString('en-GB') : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="flex justify-center gap-2">
                              <button
                                onClick={() => handleOpenEditModal(config)}
                                className="text-blue-600 hover:text-blue-900 text-xl"
                                title="Edit"
                              >
                                ✏️
                              </button>
                              <button
                                onClick={() => handleDelete(config.id, config.fieldName)}
                                className="text-red-600 hover:text-red-900 text-xl"
                                title="Delete"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="bg-gray-50 px-6 py-4 border-t flex items-center justify-between">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    ← Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      const showPage =
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1);

                      const showEllipsisBefore = page === currentPage - 2 && currentPage > 3;
                      const showEllipsisAfter = page === currentPage + 2 && currentPage < totalPages - 2;

                      return (
                        <div key={page} className="flex items-center gap-1">
                          {showEllipsisBefore && <span className="px-2 text-gray-500">...</span>}
                          {showPage && (
                            <button
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-1 rounded transition ${
                                currentPage === page
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white border hover:bg-gray-100'
                              }`}
                            >
                              {page}
                            </button>
                          )}
                          {showEllipsisAfter && <span className="px-2 text-gray-500">...</span>}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-white border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-bold mb-4">
                {editingConfig ? 'Edit Field Configuration' : 'Add New Field Configuration'}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Field Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fieldName}
                    onChange={(e) => setFormData({ ...formData, fieldName: e.target.value })}
                    placeholder="e.g., CMFCode, sbCompanyName"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter the exact field name from your database</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mother Field <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.MotherFieldCode}
                    onChange={(e) => setFormData({ ...formData, MotherFieldCode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  >
                    <option value="">-- Select Mother Field --</option>
                    {motherFieldOptions.map((option) => (
                      <option key={option.id} value={option.MotherFieldCode}>
                        {option.MotherFieldName} ({option.MotherFieldCode})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Which tab/section does this field belong to?</p>
                </div>

                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isVisible}
                      onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium text-gray-700">Visible in List View</span>
                  </label>
                </div>

                {formData.isVisible && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Column Order
                    </label>
                    <input
                      type="number"
                      value={formData.columnOrder || ''}
                      onChange={(e) => setFormData({ ...formData, columnOrder: parseInt(e.target.value) || null })}
                      placeholder="1, 2, 3..."
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">Order in which this field appears (lower numbers first)</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 transition"
                >
                  {saving ? 'Saving...' : editingConfig ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Mother Field Modal */}
        {showAddMotherFieldModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
              <h3 className="text-xl font-bold mb-4">Manage Mother Fields (Tabs)</h3>

              {/* Current Mother Fields */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Current Tabs:</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto border rounded p-2">
                  {motherFieldOptions.map((field) => (
                    <div key={field.id} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <div>
                        <span className="font-medium">{field.MotherFieldName}</span>
                        <span className="text-xs text-gray-500 ml-2">({field.MotherFieldCode})</span>
                      </div>
                      <button
                        onClick={() => handleDeleteMotherField(field.id, field.MotherFieldName)}
                        className="text-red-600 hover:text-red-900 text-sm"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add New Mother Field */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Tab Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newMotherField}
                    onChange={(e) => setNewMotherField(e.target.value)}
                    placeholder="e.g., General Data, Sales Area Data"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">This will create a new tab/section (Code will be auto-generated)</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddMotherFieldModal(false);
                    setNewMotherField('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
                  disabled={saving}
                >
                  Close
                </button>
                <button
                  onClick={handleAddMotherField}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  {saving ? 'Adding...' : 'Add Tab'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}