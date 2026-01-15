import CustomerFormWithTabs from "../../components/Customer/CustomerFormWithTabs";
import { FIELD_DEFINITIONS } from "../../components/Customer/FieldDefinitions";
import {useApprovalData,useApprovalRecords,ApprovalTable} from "../../components/hooks/approvalHooks";
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function ApprovalHistory() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchCurrentUser = async () => {
    try {
      // Get user from localStorage (stored by Login component)
      const savedUser = localStorage.getItem('cmf_user');
      if (!savedUser) {
        console.error('No user found in localStorage');
        return;
      }
      
      const loggedInUser = JSON.parse(savedUser);
      
      const { data, error } = await supabase
        .from('UserAccount')
        .select(`
          *,
          UserRole:role_id (role),
          Approver:approver_id (id, ApproverCode, Approver)
        `)
        .eq('username', loggedInUser.username)
        .single();

      if (error) throw error;

      console.log('📋 Current user data:', data);
      setCurrentUser(data);
      setIsAdmin(data.UserRole?.role === 'Admin');
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const {
    showForm,
    selectedCustomer,
    phRegions,
    sbProvinces,
    sbCities,
    sbBarangays,
    sdProvinces,
    sdCities,
    sdBarangays,
    dropdownData,
    handleViewCustomer,
    handleCloseForm
  } = useApprovalData();

  // Fetch approved records (isApproved = true)
  const { records: approvedRecords, loading, error } = useApprovalRecords(true, currentUser, isAdmin);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-[1600px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">
              Approved CMF
            </h1>
            {showForm && (
              <button
                onClick={handleCloseForm}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
              >
                ← Back to List
              </button>
            )}
          </div>
        </div>

        {/* Show Form or Table */}
        {showForm && selectedCustomer ? (
          <CustomerFormWithTabs
            allAvailableFields={FIELD_DEFINITIONS}
            formData={selectedCustomer}
            onFormChange={() => {}}
            onSave={() => {}}
            onClear={() => {}}
            onSalesAreaChange={() => {}}
            onApproverChange={() => {}}
            saving={false}
            readOnly={true}
            phRegions={phRegions}
            sbProvinces={sbProvinces}
            sbCities={sbCities}
            sbBarangays={sbBarangays}
            sdProvinces={sdProvinces}
            sdCities={sdCities}
            sdBarangays={sdBarangays}
            {...dropdownData}
            showNavigationButtons={false}
            title="View Customer Details (Read Only)"
          />
        ) : (
          /* Approved Records Table */
          <ApprovalTable
            records={approvedRecords}
            loading={loading}
            error={error}
            onViewCustomer={handleViewCustomer}
            showActions={false}
            headerColor="green"
            headerText="Customer Master File (Approved)"
          />
        )}
      </div>
    </div>
  );
}