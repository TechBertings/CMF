import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import Swal from "sweetalert2";
import { Plus, Edit2, X, Search, Eye, EyeOff, Upload, User, Settings, Key, Package, Users } from "lucide-react";
import { collection, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const UserAccount = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [approvers, setApprovers] = useState([]);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [roleFilter, setRoleFilter] = useState("");
  const [licenseKeys, setLicenseKeys] = useState([]);
  const [selectedLicenseDetails, setSelectedLicenseDetails] = useState(null);
  const [loadingLicenseDetails, setLoadingLicenseDetails] = useState(false);
  const [availableUserSlots, setAvailableUserSlots] = useState([]);
  const [selectedUserSlot, setSelectedUserSlot] = useState(null);
  const [showUserSlotModal, setShowUserSlotModal] = useState(false);
  const activeUsers = users.filter(u => u.is_active).length;
  const deactivatedUsers = users.filter(u => !u.is_active).length;
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role_id: "",
    approver_id: "",
    full_name: "",
    age: "",
    sex: "",
    contact_number: "",
    photo_url: "",
    license_key: "",
    user_code: "",
    firebase_user_id: "",
    is_active: true,
  });

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchApprovers();
    fetchActiveLicenses();
  }, []);
  
 const filteredUsers = users.filter((user) => {
  const matchesSearch = 
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase());
  
  const matchesRole = roleFilter === "" || user.role_id?.toString() === roleFilter;
  
  return matchesSearch && matchesRole;
 });

// ⭐ PAGINATION LOGIC
 const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
 const startIndex = (currentPage - 1) * itemsPerPage;
 const endIndex = startIndex + itemsPerPage;
 const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

// Reset to page 1 when search/filter changes
  useEffect(() => {
  setCurrentPage(1);
  }, [searchTerm, roleFilter]);

  const fetchApprovers = async () => {
    try {
      const { data, error } = await supabase
        .from("Approver")
        .select("*")
        .order("Approver", { ascending: true });

      if (error) throw error;
      setApprovers(data || []);
    } catch (error) {
      console.error("Error fetching approvers:", error);
    }
  };

  // ⭐ DEACTIVATE FUNCTION
  const handleDeactivate = async (user) => {
  const newStatus = !user.is_active;
  const actionText = newStatus ? "activate" : "deactivate";
  
  const result = await Swal.fire({
    title: `${newStatus ? "Activate" : "Deactivate"} Account?`,
    text: `Are you sure you want to ${actionText} ${user.username}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: newStatus ? "#388E3C" : "#f59e0b",
    cancelButtonColor: "#6c757d",
    confirmButtonText: `Yes, ${actionText}!`,
    cancelButtonText: "Cancel"
  });

  if (!result.isConfirmed) return;

  try {
    const { error } = await supabase
      .from("UserAccount")
      .update({ is_active: newStatus })
      .eq("id", user.id);

    if (error) throw error;

    // Update local state
    setUsers(prevUsers => 
      prevUsers.map(u => u.id === user.id ? { ...u, is_active: newStatus } : u)
    );

    Swal.fire({
      icon: "success",
      title: `Account ${newStatus ? "Activated" : "Deactivated"}!`,
      text: `${user.username} has been ${newStatus ? "activated" : "deactivated"} successfully.`,
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    Swal.fire({
      icon: "error",
      title: "Error!",
      text: "Failed to update account status.",
    });
  }
  };

// ⭐ DELETE FUNCTION
  const handleDelete = async (user) => {
  const result = await Swal.fire({
    title: "Delete Account?",
    html: `
      <p>Are you sure you want to <strong>permanently delete</strong> this account?</p>
      <div style="margin-top: 15px; padding: 15px; background-color: #ffebee; border-radius: 8px; border-left: 4px solid #dc2626;">
        <p style="margin: 0; color: #991b1b; font-weight: 600;">⚠️ Warning: This action cannot be undone!</p>
        <p style="margin: 8px 0 0 0; font-size: 14px; color: #666;">
          Username: <strong>${user.username}</strong>
        </p>
      </div>
    `,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete permanently!",
    cancelButtonText: "Cancel",
    focusCancel: true
  });

  if (!result.isConfirmed) return;

  // Second confirmation for extra safety
  const confirmAgain = await Swal.fire({
    title: "Final Confirmation",
    text: "Type DELETE to confirm deletion",
    input: "text",
    inputPlaceholder: "Type DELETE here",
    icon: "error",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Delete Now",
    inputValidator: (value) => {
      if (value !== "DELETE") {
        return "You must type DELETE to confirm!";
      }
    }
  });

  if (!confirmAgain.isConfirmed) return;

  try {
    // Release license if user has one
    if (user.license_key && user.firebase_user_id && user.firebase_client_id) {
      try {
        const userRef = doc(
          db,
          "services",
          user.license_key,
          "clients",
          user.firebase_client_id,
          "users",
          user.firebase_user_id
        );
        
        await updateDoc(userRef, { 
          isTaken: false,
          assignedAt: null,
          assignedUsername: null
        });
        
        console.log(`✓ License ${user.license_key} released during deletion`);
      } catch (err) {
        console.error("Error releasing license:", err);
      }
    }

    // Delete user from Supabase
    const { error } = await supabase
      .from("UserAccount")
      .delete()
      .eq("id", user.id);

    if (error) throw error;

    // Update local state
    setUsers(prevUsers => prevUsers.filter(u => u.id !== user.id));

    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: `Account ${user.username} has been permanently deleted.`,
      timer: 2000,
      showConfirmButton: false,
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    Swal.fire({
      icon: "error",
      title: "Error!",
      text: "Failed to delete account.",
    });
  }
  };

  const fetchActiveLicenses = async () => {
    try {
      const { data, error } = await supabase
        .from("licenses")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLicenseKeys(data || []);
    } catch (error) {
      console.error("Error fetching licenses:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch license keys",
      });
    }
  };

  const fetchLicenseDetails = async (licenseKey) => {
    if (!licenseKey) {
      setSelectedLicenseDetails(null);
      setAvailableUserSlots([]);
      return;
    }

    setLoadingLicenseDetails(true);
    try {
      // Get the service document
      const serviceRef = doc(db, "services", licenseKey);
      const serviceSnap = await getDoc(serviceRef);

      if (!serviceSnap.exists()) {
        setSelectedLicenseDetails(null);
        setAvailableUserSlots([]);
        setLoadingLicenseDetails(false);
        return;
      }

      const serviceData = serviceSnap.data();

      // Count total users across all clients and collect available users
      const clientsRef = collection(db, "services", licenseKey, "clients");
      const clientsSnap = await getDocs(clientsRef);

      let totalUsers = 0;
      let takenUsers = 0;
      let availableUsers = 0;
      const availableSlots = [];

      for (const clientDoc of clientsSnap.docs) {
        const usersRef = collection(db, "services", licenseKey, "clients", clientDoc.id, "users");
        const usersSnap = await getDocs(usersRef);
        
        totalUsers += usersSnap.size;
        usersSnap.docs.forEach(userDoc => {
          const userData = userDoc.data();
          if (userData.isTaken) {
            takenUsers++;
          } else {
            availableUsers++;
            // Collect available user slots
            availableSlots.push({
              id: userDoc.id,
              clientId: clientDoc.id,
              clientName: clientDoc.data().name || clientDoc.id,
              userCode: userData.userCode || userDoc.id,
              licenseKey: userData.licenseKey || licenseKey,
              subscriptionStart: userData.subscriptionStart,
              subscriptionEnd: userData.subscriptionEnd,
              createdAt: userData.createdAt,
            });
          }
        });
      }

      setSelectedLicenseDetails({
        licenseKey: licenseKey,
        name: serviceData.name || 'N/A',
        totalUsers: totalUsers,
        availableUsers: availableUsers,
        inUseUsers: takenUsers,
        clientsCount: clientsSnap.size,
        subscriptionStart: serviceData.subscriptionStart || null,
        subscriptionEnd: serviceData.subscriptionEnd || null,
      });

      setAvailableUserSlots(availableSlots);

    } catch (error) {
      console.error("Error fetching license details:", error);
      setSelectedLicenseDetails(null);
      setAvailableUserSlots([]);
    } finally {
      setLoadingLicenseDetails(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("UserAccount")
        .select(`
          *,
          UserRole:role_id (
            role_id,
            role
          ),
          Approver:approver_id (
            id,
            Approver
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch users",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const { data, error } = await supabase
        .from("UserRole")
        .select("*")
        .order("role", { ascending: true });

      if (error) throw error;
      setRoles(data || []);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const handleInputChange = (e) => {
  const { name, value } = e.target;
  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));

  // If license_key changed, fetch its details
  if (name === 'license_key') {
    fetchLicenseDetails(value);
    
    // ⭐ Reset selected slot pag nag-change ng license (para pilitin mag-select ulit)
    if (editMode && currentUser && currentUser.license_key !== value) {
      setSelectedUserSlot(null);
    }
  }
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
        setFormData((prev) => ({
          ...prev,
          photo_url: base64String
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  // License Key validation
  if (!formData.license_key && !editMode) {
    Swal.fire({
      icon: "warning",
      title: "License Key Required",
      text: "Please select a license key to create a new account",
    });
    return;
  }

  // ⭐ User slot validation - kasama na pag nag-edit at nag-change ng license
  const licenseChanged = editMode && currentUser && (currentUser.license_key !== formData.license_key);
  const isAddingLicense = editMode && currentUser && !currentUser.license_key && formData.license_key;
  
  if ((!editMode || licenseChanged || isAddingLicense) && !selectedUserSlot) {
    Swal.fire({
      icon: "warning",
      title: "User Slot Required",
      text: "Please select an available user slot from the license",
    });
    return;
  }

  // Check if license has available users
  if ((!editMode || licenseChanged || isAddingLicense) && selectedLicenseDetails && selectedLicenseDetails.availableUsers === 0) {
    Swal.fire({
      icon: "error",
      title: "No Available Users",
      text: "This license key has no available user slots. All users are already taken.",
    });
    return;
  }

  // ... rest of validations ...

  try {
    const userData = {
      username: formData.username,
      password: formData.password,
      role_id: parseInt(formData.role_id),
      approver_id: formData.approver_id ? parseInt(formData.approver_id) : null,
      full_name: formData.full_name || null,
      age: formData.age ? parseInt(formData.age) : null,
      sex: formData.sex || null,
      contact_number: formData.contact_number || null,
      photo_url: formData.photo_url || null,
      license_key: formData.license_key || null,
      user_code: selectedUserSlot?.userCode || formData.user_code || null,
      firebase_user_id: selectedUserSlot?.id || formData.firebase_user_id || null,
      firebase_client_id: selectedUserSlot?.clientId || null,
    };

    if (editMode && currentUser) {
      // ⭐ CHECK IF LICENSE CHANGED OR ADDED
      const hadNoLicense = !currentUser.license_key;
      const licenseChanged = currentUser.license_key !== formData.license_key;
      
      // Update user in Supabase
      const { error } = await supabase
        .from("UserAccount")
        .update(userData)
        .eq("id", currentUser.id);

      if (error) throw error;

      // ⭐ HANDLE LICENSE CHANGES IN FIREBASE
      if (licenseChanged && !hadNoLicense) {
        // Release old license (set isTaken = false) - only if had license before
        if (currentUser.firebase_user_id && currentUser.firebase_client_id) {
          try {
            const oldUserRef = doc(
              db,
              "services",
              currentUser.license_key,
              "clients",
              currentUser.firebase_client_id,
              "users",
              currentUser.firebase_user_id
            );
            
            await updateDoc(oldUserRef, { 
              isTaken: false,
              assignedAt: null,
              assignedUsername: null
            });
            
            console.log(`✓ Old license ${currentUser.license_key} released (now available)`);
          } catch (err) {
            console.error("Error releasing old license:", err);
          }
        }
      }

      // ⭐ Mark new license as taken (for both: adding new license or changing license)
      if ((hadNoLicense || licenseChanged) && selectedUserSlot && formData.license_key) {
        try {
          const newUserRef = doc(
            db,
            "services",
            formData.license_key,
            "clients",
            selectedUserSlot.clientId,
            "users",
            selectedUserSlot.id
          );
          
          await updateDoc(newUserRef, { 
            isTaken: true,
            assignedAt: new Date(),
            assignedUsername: formData.username
          });
          
          console.log(`✓ License ${formData.license_key} slot ${selectedUserSlot.userCode} marked as taken`);
        } catch (err) {
          console.error("Error marking new license:", err);
        }
      }
      if (formData.license_key) {
        await fetchLicenseDetails(formData.license_key);
      }

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: (hadNoLicense || licenseChanged)
          ? "User account and license updated successfully" 
          : "User account updated successfully",
        timer: 1500,
        showConfirmButton: false,
      });

    } else {
      // CREATE NEW USER (existing code remains same)
      const { data: existingUser } = await supabase
        .from("UserAccount")
        .select("username")
        .eq("username", formData.username)
        .single();

      if (existingUser) {
        Swal.fire({
          icon: "error",
          title: "Username Exists",
          text: "This username is already taken",
        });
        return;
      }

      const { error } = await supabase
        .from("UserAccount")
        .insert([userData]);

      if (error) throw error;

      // Mark the user slot as taken in Firebase
      if (selectedUserSlot && formData.license_key) {
        const userRef = doc(
          db,
          "services",
          formData.license_key,
          "clients",
          selectedUserSlot.clientId,
          "users",
          selectedUserSlot.id
        );
        
        await updateDoc(userRef, { 
          isTaken: true,
          assignedAt: new Date(),
          assignedUsername: formData.username
        });

        console.log(`✓ License slot ${selectedUserSlot.userCode} automatically marked as taken`);
      }

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "User account created and license assigned successfully",
        timer: 2000,
        showConfirmButton: false,
      });
    }

    handleCloseModal();
    fetchUsers();
  } catch (error) {
    console.error("Error saving user:", error);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message || "Failed to save user account",
    });
  }
  };

  const handleEdit = (user) => {
  setCurrentUser(user);
  setFormData({
    username: user.username || "",
    password: user.password || "",
    role_id: user.role_id || "",
    approver_id: user.approver_id || "",
    full_name: user.full_name || "",
    age: user.age || "",
    sex: user.sex || "",
    contact_number: user.contact_number || "",
    photo_url: user.photo_url || "",
    license_key: user.license_key || "",
    user_code: user.user_code || "",
    firebase_user_id: user.firebase_user_id || "",
    is_active: user.is_active !== undefined ? user.is_active : true, // ⭐ ADD THIS
  });
  setPhotoPreview(user.photo_url || null);
  
  if (user.license_key) {
    fetchLicenseDetails(user.license_key);
    
    if (user.firebase_user_id && user.firebase_client_id) {
      setSelectedUserSlot({
        id: user.firebase_user_id,
        clientId: user.firebase_client_id,
        userCode: user.user_code || user.firebase_user_id,
        licenseKey: user.license_key
      });
    }
  }
  
  setEditMode(true);
  setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentUser(null);
    setShowPassword(false);
    setPhotoPreview(null);
    setSelectedLicenseDetails(null);
    setAvailableUserSlots([]);
    setSelectedUserSlot(null);
    setShowUserSlotModal(false);
    setFormData({
      username: "",
      password: "",
      role_id: "",
      approver_id: "",
      full_name: "",
      age: "",
      sex: "",
      contact_number: "",
      photo_url: "",
      license_key: "",
      user_code: "",
      firebase_user_id: "",
      is_active: true, 
    });
  };



  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f5f7fa" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: "50px", height: "50px", border: "5px solid #f3f3f3", borderTop: "5px solid #4169E1", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto" }}></div>
          <p style={{ marginTop: "15px", color: "#666" }}>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "30px", backgroundColor: "#f5f7fa", minHeight: "100vh" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header with Search and Filter */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px", gap: "15px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "15px", flex: 1, maxWidth: "600px" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#999" }} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "100%", padding: "10px 10px 10px 40px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", outline: "none", backgroundColor: "white" }}
              />
            </div>
            
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ padding: "10px 35px 10px 15px", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", outline: "none", cursor: "pointer", backgroundColor: "white" }}
            >
              <option value="">All Roles</option>
              {roles.map((role) => (
                <option key={role.role_id} value={role.role_id}>
                  {role.role}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowModal(true)}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 24px", backgroundColor: "#4169E1", color: "white", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#3557c9"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#4169E1"}
          >
            <Plus size={18} />
            Add New User
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: "15px", marginBottom: "25px" }}>
          <div style={{ padding: "12px 20px", backgroundColor: "#E3F2FD", borderRadius: "8px", fontSize: "14px", fontWeight: "600", color: "#1976D2" }}>
            Total: {users.length}
          </div>
          <div style={{ padding: "12px 20px", backgroundColor: "#E8F5E9", borderRadius: "8px", fontSize: "14px", fontWeight: "600", color: "#388E3C" }}>
            Active: {activeUsers}
          </div>
          <div style={{ padding: "12px 20px", backgroundColor: "#FFEBEE", borderRadius: "8px", fontSize: "14px", fontWeight: "600", color: "#D32F2F" }}>
            Deactivated: {deactivatedUsers}
          </div>
        </div>

   {/* User Cards Grid */}
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
  {paginatedUsers.length === 0 ? (
    <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px", color: "#999" }}>
      {searchTerm || roleFilter ? "No users match your search" : 'No users found. Click "Add New User" to create one.'}
    </div>
  ) : (
    paginatedUsers.map((user) => (
      <div
        key={user.id}
        style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
          transition: "all 0.2s",
          opacity: user.is_active ? 1 : 0.6,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.12)";
          e.currentTarget.style.transform = "translateY(-2px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        <button
          onClick={() => handleEdit(user)}
          style={{
            position: "absolute",
            top: "15px",
            right: "15px",
            padding: "8px",
            backgroundColor: "transparent",
            border: "none",
            cursor: "pointer",
            borderRadius: "6px",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f0f0f0"}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
        >
          <Settings size={18} color="#666" />
        </button>

        {user.photo_url ? (
          <img
            src={user.photo_url}
            alt={user.username}
            style={{
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              objectFit: "cover",
              marginBottom: "15px",
              border: "4px solid #f0f0f0",
              filter: user.is_active ? "none" : "grayscale(100%)"
            }}
          />
        ) : (
          <div style={{
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            backgroundColor: user.is_active ? "#5b8def" : "#9ca3af",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "15px",
            border: "4px solid #f0f0f0"
          }}>
            <User size={45} color="white" />
          </div>
        )}

        {/* STATUS BADGE */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          padding: "4px 12px",
          backgroundColor: user.is_active ? "#E8F5E9" : "#FFEBEE",
          color: user.is_active ? "#388E3C" : "#D32F2F",
          borderRadius: "20px",
          fontSize: "12px",
          fontWeight: "600",
          marginBottom: "12px"
        }}>
          <div style={{ 
            width: "6px", 
            height: "6px", 
            borderRadius: "50%", 
            backgroundColor: user.is_active ? "#388E3C" : "#D32F2F" 
          }}></div>
          {user.is_active ? "Active" : "Deactivated"}
        </div>

        <h3 style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: "700", color: "#333" }}>
          {user.full_name || user.username}
        </h3>

        <div style={{
          padding: "4px 14px",
          backgroundColor: "#E8EAF6",
          color: "#5E35B1",
          borderRadius: "20px",
          fontSize: "13px",
          fontWeight: "600",
          marginBottom: "15px"
        }}>
          {user.UserRole?.role || "No Role"}
        </div>

        <p style={{ margin: "0 0 15px 0", fontSize: "13px", color: "#666" }}>
          {user.username}
        </p>

        {/* ⭐ IMPROVED ACTION BUTTONS */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "8px", width: "100%" }}>
          <button
            onClick={() => handleEdit(user)}
            style={{
              padding: "10px",
              backgroundColor: "#4169E1",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#3557c9"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#4169E1"}
          >
            <Edit2 size={16} />
            Edit
          </button>

        <button
    onClick={() => handleDeactivate(user)}
    style={{
      padding: "10px",
      backgroundColor: "#f5f5f5",
      color: "#666",
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.2s",
      minWidth: "44px"
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = user.is_active ? "#fff3cd" : "#d1fae5";
      e.currentTarget.style.borderColor = user.is_active ? "#ffc107" : "#10b981";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = "#f5f5f5";
      e.currentTarget.style.borderColor = "#e0e0e0";
    }}
    title={user.is_active ? "Deactivate" : "Activate"}
  >
    {user.is_active ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    )}
  </button>

         <button
    onClick={() => handleDelete(user)}
    style={{
      padding: "10px",
      backgroundColor: "#f5f5f5",
      color: "#666",
      border: "1px solid #e0e0e0",
      borderRadius: "8px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.2s",
      minWidth: "44px"
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = "#ffebee";
      e.currentTarget.style.borderColor = "#dc2626";
      e.currentTarget.style.color = "#dc2626";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = "#f5f5f5";
      e.currentTarget.style.borderColor = "#e0e0e0";
      e.currentTarget.style.color = "#666";
    }}
    title="Delete"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  </button>
        </div>
      </div>
    ))
  )}
</div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ backgroundColor: "white", borderRadius: "12px", width: "100%", maxWidth: "600px", maxHeight: "90vh", overflow: "auto", boxShadow: "0 10px 40px rgba(0,0,0,0.2)" }}>
            <div style={{ padding: "20px", borderBottom: "1px solid #dee2e6", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, backgroundColor: "white", zIndex: 10 }}>
              <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#333" }}>
                {editMode ? "Edit User Account" : "Add New User"}
              </h3>
              <button
                onClick={handleCloseModal}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "5px", display: "flex", alignItems: "center", color: "#666" }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ padding: "20px" }}>
              <div style={{ marginBottom: "20px", textAlign: "center" }}>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                  Profile Photo
                </label>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" style={{ width: "100px", height: "100px", borderRadius: "50%", objectFit: "cover", border: "3px solid #4169E1" }} />
                  ) : (
                    <div style={{ width: "100px", height: "100px", borderRadius: "50%", backgroundColor: "#f0f0f0", display: "flex", alignItems: "center", justifyContent: "center", border: "2px dashed #ddd" }}>
                      <User size={40} color="#999" />
                    </div>
                  )}
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "8px 16px", backgroundColor: "#4169E1", color: "white", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}>
                    <Upload size={16} />
                    Choose Photo
                    <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: "none" }} />
                  </label>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    placeholder="Age"
                    min="1"
                    max="120"
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Sex
                  </label>
                  <select
                    name="sex"
                    value={formData.sex}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "white", cursor: "pointer" }}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    placeholder="e.g., 09171234567"
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                {/* LICENSE KEY FIELD */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    License Key <span style={{ color: "#dc3545" }}>*</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <Key size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#999", zIndex: 1 }} />
                    <select
                      name="license_key"
                      value={formData.license_key}
                      onChange={handleInputChange}
                      style={{ 
                        width: "100%", 
                        padding: "10px 10px 10px 40px", 
                        border: "1px solid #ddd", 
                        borderRadius: "6px", 
                        fontSize: "14px", 
                        outline: "none", 
                        boxSizing: "border-box", 
                        backgroundColor: editMode ? "#f0f0f0" : "white", 
                        appearance: "none",
                        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23999' d='M6 9L1 4h10z'/%3E%3C/svg%3E\")",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 12px center"
                      }}
                    >
                      <option value="">Select License Key</option>
                      {licenseKeys.map((license) => (
                        <option key={license.id} value={license.license_key}>
                          {license.license_key}
                        </option>
                      ))}
                    </select>
                  </div>

                  {loadingLicenseDetails && (
                    <div style={{ marginTop: "10px", padding: "12px", backgroundColor: "#f8f9fa", borderRadius: "6px", textAlign: "center", color: "#666" }}>
                      Loading license details...
                    </div>
                  )}

                {selectedLicenseDetails && !loadingLicenseDetails && (
  <div style={{ marginTop: "12px", padding: "20px", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)", border: "2px solid #7dd3fc", borderRadius: "16px", position: "relative", overflow: "hidden" }}>
    {/* Decorative elements */}
    <div style={{ position: "absolute", top: "-30px", right: "-30px", width: "120px", height: "120px", borderRadius: "50%", backgroundColor: "rgba(56, 189, 248, 0.1)" }}></div>
    <div style={{ position: "absolute", bottom: "-20px", left: "-20px", width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "rgba(14, 165, 233, 0.1)" }}></div>

    <div style={{ position: "relative", zIndex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", paddingBottom: "12px", borderBottom: "2px solid #bae6fd" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)" }}>
          <Key size={18} color="white" />
        </div>
        <div>
          <span style={{ fontWeight: "700", fontSize: "15px", color: "#0c4a6e" }}>License Information</span>
          <p style={{ margin: 0, fontSize: "11px", color: "#0369a1", marginTop: "2px" }}>Real-time availability status</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "16px" }}>
        <div style={{ padding: "16px", backgroundColor: "white", borderRadius: "12px", border: "1px solid #e0f2fe", boxShadow: "0 2px 8px rgba(14, 165, 233, 0.08)" }}>
          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>Total Users</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#0c4a6e" }}>{selectedLicenseDetails.totalUsers}</div>
        </div>

        <div style={{ padding: "16px", backgroundColor: "white", borderRadius: "12px", border: "1px solid #e0f2fe", boxShadow: "0 2px 8px rgba(14, 165, 233, 0.08)" }}>
          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>Available</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: selectedLicenseDetails.availableUsers > 0 ? "#16a34a" : "#dc2626" }}>
            {selectedLicenseDetails.availableUsers}
          </div>
        </div>

        <div style={{ padding: "16px", backgroundColor: "white", borderRadius: "12px", border: "1px solid #e0f2fe", boxShadow: "0 2px 8px rgba(14, 165, 233, 0.08)" }}>
          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>In-Use</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#f59e0b" }}>{selectedLicenseDetails.inUseUsers}</div>
        </div>

        <div style={{ padding: "16px", backgroundColor: "white", borderRadius: "12px", border: "1px solid #e0f2fe", boxShadow: "0 2px 8px rgba(14, 165, 233, 0.08)" }}>
          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>Clients</div>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#0284c7" }}>{selectedLicenseDetails.clientsCount}</div>
        </div>
      </div>

      {selectedLicenseDetails.availableUsers === 0 && (
        <div style={{ padding: "14px", backgroundColor: "#fee2e2", borderRadius: "10px", fontSize: "13px", color: "#991b1b", fontWeight: "600", textAlign: "center", border: "2px solid #fecaca", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
          <span style={{ fontSize: "18px" }}>⚠️</span>
          No available user slots for this license!
        </div>
      )}

      {selectedLicenseDetails.availableUsers > 0 && (
        <button
          type="button"
          onClick={() => setShowUserSlotModal(true)}
          style={{
            width: "100%",
            padding: "14px",
            background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.3s",
            boxShadow: "0 4px 12px rgba(14, 165, 233, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(14, 165, 233, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(14, 165, 233, 0.3)";
          }}
        >
          <Users size={18} />
          Select User Slot ({selectedLicenseDetails.availableUsers} available)
        </button>
      )}
    </div>
  </div>
)}

                 {selectedUserSlot && (
  <div style={{ marginTop: "12px", padding: "16px", background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)", border: "2px solid #6ee7b7", borderRadius: "12px", position: "relative", overflow: "hidden" }}>
    {/* Decorative circle */}
    <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.3)" }}></div>
    
    <div style={{ position: "relative", zIndex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
        <div style={{ width: "24px", height: "24px", borderRadius: "6px", backgroundColor: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "white", fontSize: "16px" }}>✓</span>
        </div>
        <div style={{ fontSize: "13px", fontWeight: "700", color: "#065f46" }}>
          User Slot Selected
        </div>
      </div>
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div style={{ padding: "12px", backgroundColor: "rgba(255,255,255,0.7)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
          <div style={{ fontSize: "10px", color: "#059669", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>User Code</div>
          <div style={{ fontSize: "14px", fontWeight: "700", color: "#064e3b", fontFamily: "monospace" }}>{selectedUserSlot.userCode}</div>
        </div>
        <div style={{ padding: "12px", backgroundColor: "rgba(255,255,255,0.7)", borderRadius: "8px", backdropFilter: "blur(10px)" }}>
          <div style={{ fontSize: "10px", color: "#059669", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>Client</div>
          <div style={{ fontSize: "13px", fontWeight: "700", color: "#064e3b" }}>{selectedUserSlot.clientName}</div>
        </div>
      </div>
    </div>
  </div>
)}

                  {editMode && formData.license_key && (
                    <p style={{ fontSize: "12px", color: "#666", marginTop: "8px", display: "flex", alignItems: "center", gap: "5px" }}>
                      <Key size={12} />
                      Current: <span style={{ fontWeight: "600" }}>{formData.license_key}</span>
                    </p>
                  )}

                  {!editMode && licenseKeys.length === 0 && (
                    <p style={{ fontSize: "12px", color: "#dc3545", marginTop: "8px", backgroundColor: "#ffebee", padding: "10px", borderRadius: "6px", fontWeight: "600" }}>
                      ⚠️ No active licenses available. Please add a license key first in License Management.
                    </p>
                  )}

                  {!editMode && licenseKeys.length > 0 && !formData.license_key && (
                    <p style={{ fontSize: "12px", color: "#666", marginTop: "8px", fontStyle: "italic" }}>
                      💡 Select a license key to view available users
                    </p>
                  )}
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Username <span style={{ color: "#dc3545" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Enter username"
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Password <span style={{ color: "#dc3545" }}>*</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter password"
                      style={{ width: "100%", padding: "10px 40px 10px 10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: "5px", display: "flex", alignItems: "center", color: "#666" }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Role <span style={{ color: "#dc3545" }}>*</span>
                  </label>
                  <select
                    name="role_id"
                    value={formData.role_id}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "white", cursor: "pointer" }}
                  >
                    <option value="">Select Role</option>
                    {roles.map((role) => (
                      <option key={role.role_id} value={role.role_id}>
                        {role.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#333", fontSize: "14px" }}>
                    Approver Link (Optional)
                  </label>
                  <select
                    name="approver_id"
                    value={formData.approver_id}
                    onChange={handleInputChange}
                    style={{ width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none", boxSizing: "border-box", backgroundColor: "white", cursor: "pointer" }}
                  >
                    <option value="">None</option>
                    {approvers.map((approver) => (
                      <option key={approver.id} value={approver.id}>
                        {approver.Approver}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "25px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  style={{ padding: "10px 20px", backgroundColor: "#6c757d", color: "white", border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#5a6268"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#6c757d"}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  style={{ padding: "10px 20px", backgroundColor: "#4169E1", color: "white", border: "none", borderRadius: "6px", fontSize: "14px", fontWeight: "600", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#3557c9"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#4169E1"}
                >
                  {editMode ? "Update User" : "Create User"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
{/* ⭐ PAGINATION CONTROLS */}
{filteredUsers.length > 0 && (
  <div style={{ marginTop: "30px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
    {/* Page Info */}
    <div style={{ fontSize: "14px", color: "#666" }}>
      Showing <strong>{startIndex + 1}</strong> to <strong>{Math.min(endIndex, filteredUsers.length)}</strong> of <strong>{filteredUsers.length}</strong> users
    </div>

    {/* Pagination Buttons */}
    {totalPages > 1 && (
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        {/* Previous Button */}
        <button
          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
          style={{
            padding: "8px 16px",
            backgroundColor: currentPage === 1 ? "#f5f5f5" : "white",
            color: currentPage === 1 ? "#999" : "#333",
            border: "1px solid #ddd",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: currentPage === 1 ? "not-allowed" : "pointer",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            if (currentPage !== 1) {
              e.currentTarget.style.backgroundColor = "#f9f9f9";
              e.currentTarget.style.borderColor = "#4169E1";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== 1) {
              e.currentTarget.style.backgroundColor = "white";
              e.currentTarget.style.borderColor = "#ddd";
            }
          }}
        >
          ← Previous
        </button>

        {/* Page Numbers */}
        <div style={{ display: "flex", gap: "4px" }}>
          {[...Array(totalPages)].map((_, index) => {
            const pageNumber = index + 1;
            
            // Show first page, last page, current page, and pages around current
            const showPage = 
              pageNumber === 1 || 
              pageNumber === totalPages || 
              (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1);
            
            // Show ellipsis
            const showEllipsis = 
              (pageNumber === currentPage - 2 && currentPage > 3) ||
              (pageNumber === currentPage + 2 && currentPage < totalPages - 2);

            if (showEllipsis) {
              return (
                <span key={pageNumber} style={{ padding: "8px 12px", color: "#999", fontSize: "14px" }}>
                  ...
                </span>
              );
            }

            if (!showPage) return null;

            return (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                style={{
                  minWidth: "40px",
                  padding: "8px 12px",
                  backgroundColor: currentPage === pageNumber ? "#4169E1" : "white",
                  color: currentPage === pageNumber ? "white" : "#333",
                  border: currentPage === pageNumber ? "1px solid #4169E1" : "1px solid #ddd",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== pageNumber) {
                    e.currentTarget.style.backgroundColor = "#f9f9f9";
                    e.currentTarget.style.borderColor = "#4169E1";
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== pageNumber) {
                    e.currentTarget.style.backgroundColor = "white";
                    e.currentTarget.style.borderColor = "#ddd";
                  }
                }}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          disabled={currentPage === totalPages}
          style={{
            padding: "8px 16px",
            backgroundColor: currentPage === totalPages ? "#f5f5f5" : "white",
            color: currentPage === totalPages ? "#999" : "#333",
            border: "1px solid #ddd",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            if (currentPage !== totalPages) {
              e.currentTarget.style.backgroundColor = "#f9f9f9";
              e.currentTarget.style.borderColor = "#4169E1";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== totalPages) {
              e.currentTarget.style.backgroundColor = "white";
              e.currentTarget.style.borderColor = "#ddd";
            }
          }}
        >
          Next →
        </button>
      </div>
    )}
  </div>
)}
      {/* User Slot Selection Modal */}
   {showUserSlotModal && (
  <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1100, padding: "20px" }}>
    <div style={{ backgroundColor: "white", borderRadius: "24px", width: "100%", maxWidth: "900px", maxHeight: "85vh", overflow: "hidden", boxShadow: "0 25px 50px rgba(0,0,0,0.3)" }}>
      {/* Header */}
      <div style={{ padding: "24px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "48px", height: "48px", borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Users size={24} color="white" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "white" }}>
              Available User Slots
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,255,255,0.9)", marginTop: "4px" }}>
              Select an available slot to assign
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowUserSlotModal(false)}
          style={{ background: "rgba(255,255,255,0.2)", border: "none", cursor: "pointer", padding: "8px", display: "flex", alignItems: "center", borderRadius: "8px", transition: "all 0.2s" }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.3)"}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.2)"}
        >
          <X size={24} color="white" />
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: "24px", maxHeight: "calc(85vh - 96px)", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px", backgroundColor: "#f0f7ff", borderRadius: "12px", marginBottom: "20px", border: "2px solid #e0efff" }}>
          <Package size={20} color="#667eea" />
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: "13px", color: "#666", marginBottom: "2px" }}>Selected License</p>
            <p style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: "#333", fontFamily: "monospace" }}>
              {formData.license_key}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>Available Slots</p>
            <p style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: "#667eea" }}>
              {availableUserSlots.length}
            </p>
          </div>
        </div>

        {availableUserSlots.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#999" }}>
            <Package size={56} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
            <p style={{ fontSize: "16px", fontWeight: "600", marginBottom: "8px" }}>No Available Slots</p>
            <p style={{ fontSize: "14px", color: "#666" }}>All user slots for this license are already taken</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {availableUserSlots.map((slot, index) => (
              <div
                key={`${slot.clientId}-${slot.id}`}
                onClick={() => {
                  setSelectedUserSlot(slot);
                  setFormData(prev => ({
                    ...prev,
                    user_code: slot.userCode,
                    firebase_user_id: slot.id
                  }));
                  setShowUserSlotModal(false);
                }}
                style={{
                  padding: "20px",
                  backgroundColor: "white",
                  border: "2px solid #e5e7eb",
                  borderRadius: "16px",
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  position: "relative",
                  overflow: "hidden"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#667eea";
                  e.currentTarget.style.backgroundColor = "#f9fafb";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(102, 126, 234, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                  e.currentTarget.style.backgroundColor = "white";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* Slot Number Badge */}
                <div style={{ position: "absolute", top: "12px", right: "12px", width: "32px", height: "32px", borderRadius: "8px", backgroundColor: "#667eea", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700" }}>
                  {index + 1}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "8px" }}>
                  <div>
                    <div style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>User Code</div>
                    <div style={{ fontSize: "16px", fontWeight: "700", color: "#111827", fontFamily: "monospace" }}>{slot.userCode}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>Client Name</div>
                    <div style={{ fontSize: "15px", fontWeight: "600", color: "#374151" }}>{slot.clientName}</div>
                  </div>
                </div>

                <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #f3f4f6" }}>
                  <div style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: "600" }}>License Key</div>
                  <div style={{ fontSize: "12px", fontWeight: "600", color: "#6b7280", fontFamily: "monospace", backgroundColor: "#f9fafb", padding: "8px 12px", borderRadius: "6px" }}>
                    {slot.licenseKey}
                  </div>
                </div>

                {/* Availability Badge */}
                <div style={{ marginTop: "12px", display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px", backgroundColor: "#d1fae5", color: "#065f46", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#10b981" }}></div>
                  Available
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default UserAccount;