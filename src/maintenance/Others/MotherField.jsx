import { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";

export default function MotherField() {
  const [motherFields, setMotherFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [formData, setFormData] = useState({
    MotherFieldName: '',
    MotherFieldCode: '',
    MotherFieldOrder: null
  });

  useEffect(() => {
    fetchMotherFields();
  }, []);

  const fetchMotherFields = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('MotherFieldConfiguration')
        .select('*')
        .order('MotherFieldOrder', { ascending: true, nullsFirst: false });

      if (error) throw error;
      setMotherFields(data || []);
    } catch (error) {
      console.error('Error fetching mother fields:', error);
      alert('Error loading mother fields: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingField(null);
    setFormData({
      MotherFieldName: '',
      MotherFieldCode: '',
      MotherFieldOrder: motherFields.length + 1
    });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (field) => {
    setEditingField(field);
    setFormData({
      MotherFieldName: field.MotherFieldName,
      MotherFieldCode: field.MotherFieldCode || '',
      MotherFieldOrder: field.MotherFieldOrder
    });
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingField(null);
    setFormData({
      MotherFieldName: '',
      MotherFieldCode: '',
      MotherFieldOrder: null
    });
  };

  const handleSave = async () => {
    try {
      if (!formData.MotherFieldName.trim()) {
        alert('Mother Field Name is required!');
        return;
      }

      if (!formData.MotherFieldCode.trim()) {
        alert('Mother Field Code is required!');
        return;
      }

      setSaving(true);

      if (editingField) {
        // Update existing
        const { error } = await supabase
          .from('MotherFieldConfiguration')
          .update({
            MotherFieldName: formData.MotherFieldName,
            MotherFieldCode: formData.MotherFieldCode,
            MotherFieldOrder: formData.MotherFieldOrder
          })
          .eq('id', editingField.id)
          .select();

        if (error) throw error;
        alert('✅ Mother Field updated successfully!');
      } else {
        // Insert new
        const { error } = await supabase
          .from('MotherFieldConfiguration')
          .insert([{
            MotherFieldName: formData.MotherFieldName,
            MotherFieldCode: formData.MotherFieldCode,
            MotherFieldOrder: formData.MotherFieldOrder
          }])
          .select();

        if (error) throw error;
        alert('✅ Mother Field added successfully!');
      }

      handleCloseModal();
      fetchMotherFields();
    } catch (error) {
      console.error('Error saving mother field:', error);
      alert('❌ Error saving: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window(`Are you sure you want to delete "${name}"?\n\nWarning: Fields using this Mother Field will need to be reassigned.`)) {
      return;
    }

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

  const moveUp = async (index) => {
    if (index === 0) return;
    
    const newFields = [...motherFields];
    const temp = newFields[index].MotherFieldOrder;
    newFields[index].MotherFieldOrder = newFields[index - 1].MotherFieldOrder;
    newFields[index - 1].MotherFieldOrder = temp;

    [newFields[index], newFields[index - 1]] = [newFields[index - 1], newFields[index]];
    setMotherFields(newFields);

    await updateOrder(newFields);
  };

  const moveDown = async (index) => {
    if (index === motherFields.length - 1) return;
    
    const newFields = [...motherFields];
    const temp = newFields[index].MotherFieldOrder;
    newFields[index].MotherFieldOrder = newFields[index + 1].MotherFieldOrder;
    newFields[index + 1].MotherFieldOrder = temp;

    [newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]];
    setMotherFields(newFields);

    await updateOrder(newFields);
  };

  const updateOrder = async (orderedFields) => {
    try {
      const updates = orderedFields.map((field) => ({
        id: field.id,
        MotherFieldName: field.MotherFieldName,
        MotherFieldCode: field.MotherFieldCode,
        MotherFieldOrder: field.MotherFieldOrder
      }));

      const { error } = await supabase
        .from('MotherFieldConfiguration')
        .upsert(updates);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating order:', error);
      alert('❌ Error updating order: ' + error.message);
    }
  };

  const filteredFields = motherFields.filter(field =>
    field.MotherFieldName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (field.MotherFieldCode && field.MotherFieldCode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading mother fields...</div>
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
              <h1 className="text-2xl font-bold text-gray-800">Mother Field Configuration</h1>
              <p className="text-gray-600 text-sm mt-1">Manage tabs/sections for field organization</p>
            </div>
            <button
              onClick={handleOpenAddModal}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-semibold"
            >
              Add Mother Field
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <input
            type="text"
            placeholder="🔍 Search mother field name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Mother Fields Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="bg-blue-600 text-white text-center py-4">
            <h2 className="text-xl font-bold">MOTHER FIELD LIST</h2>
          </div>

          {filteredFields.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg mb-4">No mother fields configured yet.</p>
              <button
                onClick={handleOpenAddModal}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Add First Mother Field
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mother Field Code</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mother Field Name</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Display Order</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredFields.map((field, index) => (
                    <tr key={field.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex gap-1">
                          <button
                            onClick={() => moveUp(index)}
                            disabled={index === 0}
                            className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Up"
                          >
                            ⬆️
                          </button>
                          <button
                            onClick={() => moveDown(index)}
                            disabled={index === filteredFields.length - 1}
                            className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Move Down"
                          >
                            ⬇️
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-semibold">
                          {field.MotherFieldCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {field.MotherFieldName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                        {field.MotherFieldOrder || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleOpenEditModal(field)}
                            className="text-blue-600 hover:text-blue-900 text-xl"
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(field.id, field.MotherFieldName)}
                            className="text-red-600 hover:text-red-900 text-xl"
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-bold mb-4">
                {editingField ? 'Edit Mother Field' : 'Add New Mother Field'}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mother Field Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.MotherFieldCode}
                    onChange={(e) => setFormData({ ...formData, MotherFieldCode: e.target.value })}
                    placeholder="e.g., GEN_DATA, COMP_CODE"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Short code identifier (uppercase recommended)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mother Field Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.MotherFieldName}
                    onChange={(e) => setFormData({ ...formData, MotherFieldName: e.target.value })}
                    placeholder="e.g., General Data, Company Code Data"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Display name for this tab/section</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.MotherFieldOrder || ''}
                    onChange={(e) => setFormData({ ...formData, MotherFieldOrder: parseInt(e.target.value) || null })}
                    placeholder="1, 2, 3..."
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Order in which tabs appear (lower numbers first)</p>
                </div>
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
                  {saving ? 'Saving...' : editingField ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}