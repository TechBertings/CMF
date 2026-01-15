import React, { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";
import Swal from 'sweetalert2';
import { Plus, Edit2, Trash2, X, Search, ChevronUp, ChevronDown } from 'lucide-react';

const AttachmentInfo = () => {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentAttachment, setCurrentAttachment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    AttachmentInfo: ''
  });

  // Fetch attachments from Supabase
  useEffect(() => {
    fetchAttachments();
  }, []);
  
  const fetchAttachments = async () => {
    try {
      setLoading(true);
      console.log('Fetching attachments from Supabase...');
      
      const { data, error } = await supabase
        .from('AttachmentInfo')
        .select('*')
        .order('id', { ascending: true });

      console.log('Supabase Response:', { data, error });
      console.log('Number of attachments:', data?.length);

      if (error) {
        console.error('Supabase Error:', error);
        throw error;
      }
      
      setAttachments(data || []);
    } catch (error) {
      console.error('Error fetching attachments:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to fetch attachment information',
      });
    } finally {
      setLoading(false);
    }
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

    if (!formData.AttachmentInfo.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Required Field',
        text: 'Attachment Information is required',
      });
      return;
    }

    try {
      if (editMode && currentAttachment) {
        // Update
        const { error } = await supabase
          .from('AttachmentInfo')
          .update({
            AttachmentInfo: formData.AttachmentInfo
          })
          .eq('id', currentAttachment.id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: 'Attachment information updated successfully',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        // Insert
        const { error } = await supabase
          .from('AttachmentInfo')
          .insert([{
            AttachmentInfo: formData.AttachmentInfo
          }]);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Attachment information added successfully',
          timer: 1500,
          showConfirmButton: false,
        });
      }

      handleCloseModal();
      fetchAttachments();
    } catch (error) {
      console.error('Error saving attachment:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to save attachment information',
      });
    }
  };

  const handleEdit = (attachment) => {
    setCurrentAttachment(attachment);
    setFormData({
      AttachmentInfo: attachment.AttachmentInfo || ''
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id, info) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete "${info}"? This action cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from('AttachmentInfo')
          .delete()
          .eq('id', id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Attachment information has been deleted.',
          timer: 1500,
          showConfirmButton: false,
        });

        fetchAttachments();
      } catch (error) {
        console.error('Error deleting attachment:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || 'Failed to delete attachment information',
        });
      }
    }
  };

 const moveItem = async (index, direction) => {
  if (
    (direction === 'up' && index === 0) ||
    (direction === 'down' && index === attachments.length - 1)
  ) {
    return;
  }

  const newIndex = direction === 'up' ? index - 1 : index + 1;
  const newAttachments = [...attachments];
  
  // Swap items
  [newAttachments[index], newAttachments[newIndex]] = [newAttachments[newIndex], newAttachments[index]];

  // Update local state immediately for smooth UI
  setAttachments(newAttachments);

  // Update the order in the database
  try {
    // Swap the Order values in the database
    const item1 = attachments[index];
    const item2 = attachments[newIndex];
    
    const order1 = item1.Order || (index + 1).toString();
    const order2 = item2.Order || (newIndex + 1).toString();

    // Update both items with swapped order values
    const { error: error1 } = await supabase
      .from('AttachmentInfo')
      .update({ Order: order2 })
      .eq('id', item1.id);

    const { error: error2 } = await supabase
      .from('AttachmentInfo')
      .update({ Order: order1 })
      .eq('id', item2.id);

    if (error1 || error2) {
      throw error1 || error2;
    }

    // Refresh to get updated data
    await fetchAttachments();

    Swal.fire({
      icon: 'success',
      title: 'Order Updated',
      text: 'Item order has been saved successfully.',
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to update item order',
    });
    // Revert local state on error
    fetchAttachments();
  }
};
  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentAttachment(null);
    setFormData({
      AttachmentInfo: ''
    });
  };

  // Filter attachments based on search
  const filteredAttachments = attachments.filter(att =>
    att.AttachmentInfo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px' 
      }}>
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
          <p style={{ marginTop: '15px', color: '#666' }}>Loading attachment information...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#333' }}>
            Attachment Information
          </h2>
          <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
            Total: {attachments.length} attachment{attachments.length !== 1 ? 's' : ''}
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
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = '#0056b3';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,123,255,0.4)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = '#007bff';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 2px 5px rgba(0,123,255,0.3)';
          }}
        >
          <Plus size={18} />
          Add Attachment
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ 
          position: 'relative',
          maxWidth: '400px'
        }}>
          <Search 
            size={18} 
            style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#999'
            }} 
          />
          <input
            type="text"
            placeholder="Search attachments..."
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
            onFocus={e => e.currentTarget.style.borderColor = '#007bff'}
            onBlur={e => e.currentTarget.style.borderColor = '#ddd'}
          />
        </div>
      </div>

      {/* Attachments Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333', width: '80px' }}>
                  #
                </th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                  Attachment Information
                </th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333', width: '150px' }}>
                  Created
                </th>
                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333', width: '100px' }}>
                  Order
                </th>
                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333', width: '180px' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAttachments.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ 
                    textAlign: 'center', 
                    padding: '50px', 
                    color: '#999',
                    fontSize: '14px'
                  }}>
                    {searchTerm ? 'No attachments match your search' : 'No attachment information found. Click "Add Attachment" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredAttachments.map((att, index) => (
                  <tr 
                    key={att.id} 
                    style={{ borderBottom: '1px solid #f0f0f0' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        backgroundColor: '#17a2b8',
                        color: 'white',
                        borderRadius: '50%',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>
                        {index + 1}
                      </span>
                    </td>
                    <td style={{ padding: '15px' }}>
                      <strong style={{ color: '#333' }}>{att.AttachmentInfo}</strong>
                    </td>
                    <td style={{ padding: '15px', color: '#666', fontSize: '13px' }}>
                      {att.created_at ? new Date(att.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : '-'}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button
                          onClick={() => moveItem(index, 'up')}
                          disabled={index === 0}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: index === 0 ? '#e9ecef' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: index === 0 ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            opacity: index === 0 ? 0.5 : 1
                          }}
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          onClick={() => moveItem(index, 'down')}
                          disabled={index === filteredAttachments.length - 1}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: index === filteredAttachments.length - 1 ? '#e9ecef' : '#6c757d',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: index === filteredAttachments.length - 1 ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            opacity: index === filteredAttachments.length - 1 ? 0.5 : 1
                          }}
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleEdit(att)}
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
                            fontWeight: '600',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = '#e0a800';
                            e.currentTarget.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = '#ffc107';
                            e.currentTarget.style.transform = 'scale(1)';
                          }}
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(att.id, att.AttachmentInfo)}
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
                            fontWeight: '600',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.backgroundColor = '#c82333';
                            e.currentTarget.style.transform = 'scale(1.05)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.backgroundColor = '#dc3545';
                            e.currentTarget.style.transform = 'scale(1)';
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

      {/* Modal */}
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
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '20px',
              borderBottom: '1px solid #dee2e6',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#333' }}>
                {editMode ? 'Edit Attachment Info' : 'Add New Attachment Info'}
              </h3>
              <button
                onClick={handleCloseModal}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#666'
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#333'}
                onMouseLeave={e => e.currentTarget.style.color = '#666'}
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Attachment Information <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <textarea
                  name="AttachmentInfo"
                  value={formData.AttachmentInfo}
                  onChange={handleInputChange}
                  placeholder="e.g., Bureau of Internal Revenue (BIR) Registration Certificate"
                  required
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#007bff'}
                  onBlur={e => e.currentTarget.style.borderColor = '#ddd'}
                />
              </div>

              {/* Modal Footer */}
              <div style={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'flex-end',
                paddingTop: '20px',
                borderTop: '1px solid #dee2e6'
              }}>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#5a6268'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#6c757d'}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#0056b3'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#007bff'}
                >
                  {editMode ? 'Update' : 'Add Attachment'}
                </button>
              </div>
            </form>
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

export default AttachmentInfo;