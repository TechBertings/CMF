import React, { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";
import Swal from 'sweetalert2';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

const ApproverPositionTagging = () => {
  const [taggings, setTaggings] = useState([]);
  const [approvers, setApprovers] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentTagging, setCurrentTagging] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    ApproverID: '',
    PositionID: ''
  });

  useEffect(() => {
    fetchTaggings();
    fetchApprovers();
    fetchPositions();
  }, []);

  const fetchTaggings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ApproverPositionTagging')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setTaggings(data || []);
    } catch (error) {
      console.error('Error fetching taggings:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to fetch approver-position taggings',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovers = async () => {
    try {
      const { data, error } = await supabase
        .from('Approver')
        .select('*')
        .order('ApproverCode', { ascending: true });

      if (error) throw error;
      setApprovers(data || []);
    } catch (error) {
      console.error('Error fetching approvers:', error);
    }
  };

  const fetchPositions = async () => {
    try {
      const { data, error } = await supabase
        .from('Position')
        .select('*')
        .order('PositionCode', { ascending: true });

      if (error) throw error;
      setPositions(data || []);
    } catch (error) {
      console.error('Error fetching positions:', error);
    }
  };

  const getApproverName = (approverId) => {
    const approver = approvers.find(a => a.id === approverId);
    return approver ? `${approver.ApproverCode} - ${approver.Approver}` : '-';
  };

  const getPositionName = (positionId) => {
    const position = positions.find(p => p.id === positionId);
    return position ? `${position.PositionCode} - ${position.Position}` : '-';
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

    if (!formData.ApproverID || !formData.PositionID) {
      Swal.fire({
        icon: 'warning',
        title: 'Required Fields',
        text: 'Please select both approver and position',
      });
      return;
    }

    try {
      // Check for duplicate tagging
      const { data: existingTagging } = await supabase
        .from('ApproverPositionTagging')
        .select('id')
        .eq('ApproverID', parseInt(formData.ApproverID))
        .eq('PositionID', parseInt(formData.PositionID))
        .single();

      if (existingTagging && (!editMode || existingTagging.id !== currentTagging.id)) {
        Swal.fire({
          icon: 'warning',
          title: 'Duplicate Entry',
          text: 'This approver-position combination already exists!',
        });
        return;
      }

      if (editMode && currentTagging) {
        const { error } = await supabase
          .from('ApproverPositionTagging')
          .update({
            ApproverID: parseInt(formData.ApproverID),
            PositionID: parseInt(formData.PositionID)
          })
          .eq('id', currentTagging.id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: 'Tagging updated successfully',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        const { error } = await supabase
          .from('ApproverPositionTagging')
          .insert([{
            ApproverID: parseInt(formData.ApproverID),
            PositionID: parseInt(formData.PositionID)
          }]);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Approver-position tagging created successfully',
          timer: 1500,
          showConfirmButton: false,
        });
      }

      handleCloseModal();
      fetchTaggings();
    } catch (error) {
      console.error('Error saving tagging:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to save tagging',
      });
    }
  };

  const handleEdit = (tagging) => {
    setCurrentTagging(tagging);
    setFormData({
      ApproverID: tagging.ApproverID?.toString() || '',
      PositionID: tagging.PositionID?.toString() || ''
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id, approverId, positionId) => {
    const approverName = getApproverName(approverId);
    const positionName = getPositionName(positionId);

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete tagging: ${approverName} ↔ ${positionName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase
          .from('ApproverPositionTagging')
          .delete()
          .eq('id', id);

        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Tagging has been deleted.',
          timer: 1500,
          showConfirmButton: false,
        });

        fetchTaggings();
      } catch (error) {
        console.error('Error deleting tagging:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message || 'Failed to delete tagging',
        });
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentTagging(null);
    setFormData({
      ApproverID: '',
      PositionID: ''
    });
  };

  const filteredTaggings = taggings.filter(tagging => {
    const approverName = getApproverName(tagging.ApproverID).toLowerCase();
    const positionName = getPositionName(tagging.PositionID).toLowerCase();
    const search = searchTerm.toLowerCase();
    return approverName.includes(search) || positionName.includes(search);
  });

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
          <p style={{ marginTop: '15px', color: '#666' }}>Loading taggings...</p>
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
            Approver-Position Tagging
          </h2>
          <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
            Total: {taggings.length} tagging{taggings.length !== 1 ? 's' : ''}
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
          Add Tagging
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
            placeholder="Search approvers or positions..."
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

      {/* Tagging Table */}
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
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                  Approver
                </th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                  Position
                </th>
                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                  Created
                </th>
                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTaggings.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ 
                    textAlign: 'center', 
                    padding: '50px', 
                    color: '#999',
                    fontSize: '14px'
                  }}>
                    {searchTerm ? 'No taggings match your search' : 'No taggings found. Click "Add Tagging" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredTaggings.map((tagging) => (
                  <tr 
                    key={tagging.id} 
                    style={{ borderBottom: '1px solid #f0f0f0' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9f9f9'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <td style={{ padding: '15px' }}>
                      <strong style={{ color: '#333' }}>
                        {approvers.find(a => a.id === tagging.ApproverID)?.Approver || '-'}
                      </strong>
                    </td>
                    <td style={{ padding: '15px' }}>
                      <strong style={{ color: '#333' }}>
                        {positions.find(p => p.id === tagging.PositionID)?.Position || '-'}
                      </strong>
                    </td>
                    <td style={{ padding: '15px', color: '#666', fontSize: '13px' }}>
                      {tagging.created_at ? new Date(tagging.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }) : '-'}
                    </td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleEdit(tagging)}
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
                          onClick={() => handleDelete(tagging.id, tagging.ApproverID, tagging.PositionID)}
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
            maxWidth: '600px',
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
                {editMode ? 'Edit Tagging' : 'Add New Tagging'}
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
            <div style={{ padding: '20px' }}>
              {/* Approver Selection */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Select Approver <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <select
                  name="ApproverID"
                  value={formData.ApproverID}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    backgroundColor: 'white'
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#007bff'}
                  onBlur={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  <option value="">-- Select Approver --</option>
                  {approvers.map(approver => (
                    <option key={approver.id} value={approver.id}>
                    {approver.Approver}
                    </option>
                  ))}
                </select>
              </div>

              {/* Position Selection */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '600',
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Select Position <span style={{ color: '#dc3545' }}>*</span>
                </label>
                <select
                  name="PositionID"
                  value={formData.PositionID}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '6px',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    backgroundColor: 'white'
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = '#007bff'}
                  onBlur={e => e.currentTarget.style.borderColor = '#ddd'}
                >
                  <option value="">-- Select Position --</option>
                  {positions.map(position => (
                    <option key={position.id} value={position.id}>
                    {position.Position}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{
                padding: '12px',
                backgroundColor: '#e7f3ff',
                borderRadius: '6px',
                marginBottom: '20px',
                fontSize: '13px',
                color: '#1976d2'
              }}>
                <strong>Note:</strong> This will link the selected approver with the selected position. Each combination should be unique.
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
                  type="button"
                  onClick={handleSubmit}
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
                  {editMode ? 'Update Tagging' : 'Add Tagging'}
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

export default ApproverPositionTagging;