import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Swal from 'sweetalert2';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

/**
 * Reusable Master Data Manager Component
 * 
 * @param {Object} config - Configuration object
 * @param {string} config.tableName - Supabase table name
 * @param {string} config.title - Display title (e.g., "Delivery Priorities")
 * @param {string} config.singularTitle - Singular form (e.g., "Priority")
 * @param {string} config.codePrefix - Code prefix (e.g., "DELP" for DELP-001)
 * @param {string} config.codeField - Code field name in DB (e.g., "DeliveryPriorityCode")
 * @param {string} config.nameField - Name field in DB (e.g., "DeliveryPriority")
 * @param {string} config.placeholder - Input placeholder text
 */
const CompanyCodeDataUtils = ({ config }) => {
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '5px solid #f3f3f3',
            borderTop: '5px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }}></div>
          <p style={{ marginTop: '15px', color: '#666' }}>Loading {config.title.toLowerCase()}...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#333' }}>
            {config.title}
          </h2>
          <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
            Total: {items.length} {items.length !== 1 ? config.title.toLowerCase() : config.singularTitle.toLowerCase()}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 24px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 5px rgba(0,123,255,0.3)'
          }}
        >
          <Plus size={18} />
          Add {config.singularTitle}
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
          <input
            type="text"
            placeholder={`Search ${config.title.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 10px 10px 40px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Code</th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>{config.singularTitle} Name</th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Created</th>
                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '50px', color: '#999', fontSize: '14px' }}>
                    {searchTerm ? `No ${config.title.toLowerCase()} match your search` : `No ${config.title.toLowerCase()} found. Click "Add ${config.singularTitle}" to create one.`}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '15px' }}>
                      <span style={{
                        padding: '4px 12px',
                        backgroundColor: '#e8f4f8',
                        color: '#0277bd',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}>
                        {item[config.codeField]}
                      </span>
                    </td>
                    <td style={{ padding: '15px' }}>
                      <strong style={{ color: '#333' }}>{item[config.nameField]}</strong>
                    </td>
                    <td style={{ padding: '15px', color: '#666', fontSize: '13px' }}>
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : '-'}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleEdit(item)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#ffc107',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '13px',
                            fontWeight: '600'
                          }}
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item[config.codeField])}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '13px',
                            fontWeight: '600'
                          }}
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

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #dee2e6',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#333' }}>
                {editMode ? `Edit ${config.singularTitle}` : `Add New ${config.singularTitle}`}
              </h3>
              <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333', fontSize: '14px' }}>
                  {config.singularTitle} Name <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <input
                  type="text"
                  name={config.nameField}
                  value={formData[config.nameField]}
                  onChange={handleInputChange}
                  placeholder={config.placeholder}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #dee2e6' }}>
                <button
                  onClick={handleCloseModal}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  {editMode ? `Update ${config.singularTitle}` : `Add ${config.singularTitle}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default CompanyCodeDataUtils;