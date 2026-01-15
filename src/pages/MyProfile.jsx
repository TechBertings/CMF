import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, Shield, Camera, Edit2, Save, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import Swal from 'sweetalert2';

const MyProfile = ({ sidebarExpanded }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [photoPreview, setPhotoPreview] = useState(null);
  
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    sex: '',
    contact_number: '',
    photo_url: '',
    password: '',
    confirm_password: ''
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('cmf_user'));
      
      if (!userData?.id) {
        throw new Error('User not found');
      }

      const { data, error } = await supabase
        .from('UserAccount')
        .select(`
          *,
          UserRole:role_id (
            role_id,
            role
          )
        `)
        .eq('id', userData.id)
        .single();

      if (error) throw error;

      setCurrentUser(data);
      setFormData({
        full_name: data.full_name || '',
        age: data.age || '',
        sex: data.sex || '',
        contact_number: data.contact_number || '',
        photo_url: data.photo_url || '',
        password: '',
        confirm_password: ''
      });
      setPhotoPreview(data.photo_url);
    } catch (error) {
      console.error('Error loading profile:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load profile'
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

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid File',
          text: 'Please select an image file'
        });
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({
          icon: 'warning',
          title: 'File Too Large',
          text: 'Please select an image under 2MB'
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setPhotoPreview(base64String);
        setFormData(prev => ({
          ...prev,
          photo_url: base64String
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      if (formData.age && (formData.age < 1 || formData.age > 120)) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Age',
          text: 'Please enter a valid age'
        });
        return;
      }

      // Validate password if provided
      if (formData.password) {
        if (formData.password.length < 6) {
          Swal.fire({
            icon: 'warning',
            title: 'Weak Password',
            text: 'Password must be at least 6 characters'
          });
          return;
        }

        if (formData.password !== formData.confirm_password) {
          Swal.fire({
            icon: 'warning',
            title: 'Password Mismatch',
            text: 'Passwords do not match'
          });
          return;
        }
      }

      const updateData = {
        full_name: formData.full_name || null,
        age: formData.age ? parseInt(formData.age) : null,
        sex: formData.sex || null,
        contact_number: formData.contact_number || null,
        photo_url: formData.photo_url || null
      };

      // Only update password if provided
      if (formData.password) {
        updateData.password = formData.password;
      }

      const { error } = await supabase
        .from('UserAccount')
        .update(updateData)
        .eq('id', currentUser.id);

      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Profile updated successfully',
        timer: 1500,
        showConfirmButton: false
      });

      setEditMode(false);
      loadUserProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update profile'
      });
    }
  };

  const handleCancel = () => {
    setFormData({
      full_name: currentUser.full_name || '',
      age: currentUser.age || '',
      sex: currentUser.sex || '',
      contact_number: currentUser.contact_number || '',
      photo_url: currentUser.photo_url || '',
      password: '',
      confirm_password: ''
    });
    setPhotoPreview(currentUser.photo_url);
    setEditMode(false);
  };

  if (loading) {
    return (
      <div style={{ 
        marginLeft: sidebarExpanded ? '256px' : '80px',
        transition: 'margin-left 0.3s',
        padding: '40px',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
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
          <p style={{ marginTop: '15px', color: '#666' }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: '40px',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ 
            margin: 0, 
            fontSize: '28px', 
            fontWeight: '700', 
            color: '#333' 
          }}>
            My Profile
          </h2>
          <p style={{ 
            margin: '5px 0 0 0', 
            color: '#666', 
            fontSize: '14px' 
          }}>
            Manage your personal information
          </p>
        </div>

        {/* Profile Card */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          overflow: 'hidden'
        }}>
          {/* Cover Section */}
          <div style={{
            height: '160px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            position: 'relative'
          }}>
            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  padding: '10px 20px',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)';
                }}
              >
                <Edit2 size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Picture */}
          <div style={{
            padding: '0 40px',
            marginTop: '-80px',
            marginBottom: '30px'
          }}>
            <div style={{ position: 'relative', width: 'fit-content' }}>
              {photoPreview ? (
                <img 
                  src={photoPreview}
                  alt="Profile"
                  style={{
                    width: '160px',
                    height: '160px',
                    borderRadius: '50%',
                    border: '6px solid white',
                    objectFit: 'cover',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                  }}
                />
              ) : (
                <div style={{
                  width: '160px',
                  height: '160px',
                  borderRadius: '50%',
                  border: '6px solid white',
                  backgroundColor: '#e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  <User size={60} color="#999" />
                </div>
              )}

              {editMode && (
                <label style={{
                  position: 'absolute',
                  bottom: '10px',
                  right: '10px',
                  width: '40px',
                  height: '40px',
                  backgroundColor: '#007bff',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0,123,255,0.4)',
                  border: '3px solid white'
                }}>
                  <Camera size={20} color="white" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoChange}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Profile Info */}
          <div style={{ padding: '0 40px 40px' }}>
            {!editMode ? (
              // View Mode
              <>
                <div style={{ marginBottom: '30px' }}>
                  <h3 style={{ 
                    margin: 0, 
                    fontSize: '24px', 
                    fontWeight: '700', 
                    color: '#333' 
                  }}>
                    {currentUser.full_name || 'No name set'}
                  </h3>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '8px',
                    padding: '6px 14px',
                    backgroundColor: '#e3f2fd',
                    color: '#1976d2',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}>
                    <Shield size={14} />
                    {currentUser.UserRole?.role || 'No Role'}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '24px'
                }}>
                  <InfoItem 
                    icon={<User size={18} />}
                    label="Username"
                    value={currentUser.username}
                  />
                  <InfoItem 
                    icon={<Mail size={18} />}
                    label="Age"
                    value={currentUser.age || 'Not set'}
                  />
                  <InfoItem 
                    icon={<Mail size={18} />}
                    label="Sex"
                    value={currentUser.sex || 'Not set'}
                  />
                  <InfoItem 
                    icon={<Phone size={18} />}
                    label="Contact Number"
                    value={currentUser.contact_number || 'Not set'}
                  />
                  <InfoItem 
                    icon={<Calendar size={18} />}
                    label="Member Since"
                    value={new Date(currentUser.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  />
                </div>
              </>
            ) : (
              // Edit Mode
              <div>
                <h3 style={{ 
                  margin: '0 0 24px 0', 
                  fontSize: '20px', 
                  fontWeight: '700', 
                  color: '#333' 
                }}>
                  Edit Profile Information
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '20px'
                }}>
                  <FormField
                    label="Full Name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                  />

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '20px'
                  }}>
                    <FormField
                      label="Age"
                      name="age"
                      type="number"
                      value={formData.age}
                      onChange={handleInputChange}
                      placeholder="Age"
                      min="1"
                      max="120"
                    />

                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontWeight: '600',
                        color: '#333',
                        fontSize: '14px'
                      }}>
                        Sex
                      </label>
                      <select
                        name="sex"
                        value={formData.sex}
                        onChange={handleInputChange}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: '1px solid #ddd',
                          borderRadius: '8px',
                          fontSize: '14px',
                          outline: 'none',
                          backgroundColor: 'white',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                  </div>

                  <FormField
                    label="Contact Number"
                    name="contact_number"
                    type="tel"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    placeholder="e.g., 09171234567"
                  />

                  <div style={{
                    borderTop: '2px solid #e9ecef',
                    paddingTop: '20px',
                    marginTop: '10px'
                  }}>
                    <h4 style={{
                      margin: '0 0 16px 0',
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#333'
                    }}>
                      Change Password (Optional)
                    </h4>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr',
                      gap: '16px'
                    }}>
                      <FormField
                        label="New Password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Leave blank to keep current password"
                      />

                      <FormField
                        label="Confirm New Password"
                        name="confirm_password"
                        type="password"
                        value={formData.confirm_password}
                        onChange={handleInputChange}
                        placeholder="Confirm your new password"
                      />
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '12px',
                  marginTop: '32px',
                  justifyContent: 'flex-end'
                }}>
                  <button
                    onClick={handleCancel}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#5a6268'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6c757d'}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    style={{
                      padding: '12px 24px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#218838'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#28a745'}
                  >
                    <Save size={16} />
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div style={{
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    border: '1px solid #e9ecef'
  }}>
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
      color: '#666'
    }}>
      {icon}
      <span style={{ fontSize: '13px', fontWeight: '600' }}>{label}</span>
    </div>
    <div style={{
      fontSize: '15px',
      fontWeight: '500',
      color: '#333'
    }}>
      {value}
    </div>
  </div>
);

const FormField = ({ label, name, type = 'text', value, onChange, placeholder, min, max }) => (
  <div>
    <label style={{
      display: 'block',
      marginBottom: '8px',
      fontWeight: '600',
      color: '#333',
      fontSize: '14px'
    }}>
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      min={min}
      max={max}
      style={{
        width: '100%',
        padding: '12px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
      }}
      onFocus={(e) => e.currentTarget.style.borderColor = '#007bff'}
      onBlur={(e) => e.currentTarget.style.borderColor = '#ddd'}
    />
  </div>
);

export default MyProfile;