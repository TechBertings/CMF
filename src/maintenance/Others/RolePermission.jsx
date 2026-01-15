import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";
import Swal from "sweetalert2";
import { Shield, Users, Edit2, Check, X, AlertCircle } from "lucide-react";

const RolePermissions = () => {
  const [roles, setRoles] = useState([]);
  const [pages, setPages] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState({});

  // Available pages in the system
  const SYSTEM_PAGES = [
    { id: "customer", name: "Dashboard", category: "Main" },
    { id: "CustomerFileList", name: "Customer Master File", category: "Main" },
    { id: "ApprovalList", name: "Pending Approvals", category: "Approvals" },
    { id: "ApprovalHistory", name: "Approved CMF", category: "Approvals" },
    { id: "ApprovalDisapprove", name: "Disapproved CMF", category: "Approvals" },
    { id: "Reporting", name: "Reporting", category: "Main" },
    { id: "MaintenanceApprover", name: "Approver Maintenance", category: "Maintenance" },
    { id: "MaintenanceCompanyCodeData", name: "Company Code Data", category: "Maintenance" },
    { id: "MaintenanceSalesAreaData", name: "Sales Area Data", category: "Maintenance" },
    { id: "MaintenanceGeneralData", name: "General Data", category: "Maintenance" },
    { id: "MaintenanceOthers", name: "Other Settings", category: "Maintenance" },
    { id: "UserAccount", name: "User Accounts", category: "Admin" },
  ];

  useEffect(() => {
    fetchRolesAndPermissions();
  }, []);

  const fetchRolesAndPermissions = async () => {
    try {
      setLoading(true);

      // Fetch all roles
      const { data: rolesData, error: rolesError } = await supabase
        .from("UserRole")
        .select("*")
        .order("role", { ascending: true });

      if (rolesError) throw rolesError;

      // Fetch all permissions
      const { data: permsData, error: permsError } = await supabase
        .from("RolePermissions")
        .select("*");

      if (permsError) throw permsError;

      setRoles(rolesData || []);
      setPermissions(permsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch roles and permissions",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditRole = (role) => {
    setEditingRole(role.role_id);
    
    // Get current permissions for this role
    const rolePerms = permissions.filter(p => p.role_id === role.role_id);
    const permsMap = {};
    rolePerms.forEach(p => {
      permsMap[p.page_id] = true;
    });
    
    setSelectedPermissions(permsMap);
  };

  const handleTogglePermission = (pageId) => {
    setSelectedPermissions(prev => ({
      ...prev,
      [pageId]: !prev[pageId]
    }));
  };

  const handleSavePermissions = async (roleId) => {
    try {
      // Delete existing permissions for this role
      const { error: deleteError } = await supabase
        .from("RolePermissions")
        .delete()
        .eq("role_id", roleId);

      if (deleteError) throw deleteError;

      // Insert new permissions
      const newPermissions = Object.entries(selectedPermissions)
        .filter(([_, isEnabled]) => isEnabled)
        .map(([pageId, _]) => ({
          role_id: roleId,
          page_id: pageId,
        }));

      if (newPermissions.length > 0) {
        const { error: insertError } = await supabase
          .from("RolePermissions")
          .insert(newPermissions);

        if (insertError) throw insertError;
      }

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Permissions updated successfully",
        timer: 1500,
        showConfirmButton: false,
      });

      setEditingRole(null);
      fetchRolesAndPermissions();
    } catch (error) {
      console.error("Error saving permissions:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update permissions",
      });
    }
  };

  const getRolePermissionCount = (roleId) => {
    return permissions.filter(p => p.role_id === roleId).length;
  };

  const getRoleColor = (roleName) => {
    const colors = {
      Admin: "bg-cyan-500",
      Approver: "bg-blue-500",
      Encoder: "bg-purple-500",
      Viewer: "bg-green-500",
    };
    return colors[roleName] || "bg-gray-500";
  };

  const groupPagesByCategory = () => {
    const grouped = {};
    SYSTEM_PAGES.forEach(page => {
      if (!grouped[page.category]) {
        grouped[page.category] = [];
      }
      grouped[page.category].push(page);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading roles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-800">Role & Permissions</h1>
        </div>
        <p className="text-gray-600">Manage user roles and their access to different pages</p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded">
        <div className="flex items-start">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <strong>Tip:</strong> Click "Edit Access" to modify permissions. Changes are saved to the database and will affect user access immediately.
          </div>
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map((role) => (
          <div
            key={role.role_id}
            className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200"
          >
            {/* Card Header */}
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-14 h-14 ${getRoleColor(role.role)} rounded-xl flex items-center justify-center`}>
                  <Users className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{role.role}</h3>
                  <p className="text-sm text-gray-500">Manage user roles and permissions</p>
                </div>
              </div>

              {/* Status and Count */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Active</span>
                </div>
                <span className="text-sm text-gray-500">
                  {getRolePermissionCount(role.role_id)} / {SYSTEM_PAGES.length} pages
                </span>
              </div>

              {/* Edit Button */}
              <button
                onClick={() => handleEditRole(role)}
                className="w-full py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit Access
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingRole && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Edit {roles.find(r => r.role_id === editingRole)?.role} Permissions
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Select which pages this role can access
                  </p>
                </div>
                <button
                  onClick={() => setEditingRole(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {Object.entries(groupPagesByCategory()).map(([category, pages]) => (
                <div key={category} className="mb-6 last:mb-0">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <div className="w-1 h-6 bg-blue-500 rounded"></div>
                    {category}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {pages.map((page) => (
                      <label
                        key={page.id}
                        className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedPermissions[page.id]
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions[page.id] || false}
                          onChange={() => handleTogglePermission(page.id)}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-800">{page.name}</div>
                          <div className="text-xs text-gray-500">{page.id}</div>
                        </div>
                        {selectedPermissions[page.id] && (
                          <Check className="w-5 h-5 text-blue-600" />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setEditingRole(null)}
                className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSavePermissions(editingRole)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolePermissions;