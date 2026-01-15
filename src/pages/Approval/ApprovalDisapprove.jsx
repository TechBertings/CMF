import CustomerFormWithTabs from "../../components/Customer/CustomerFormWithTabs";
import { FIELD_DEFINITIONS } from "../../components/Customer/FieldDefinitions";
import { useApprovalData, ApprovalTable } from "../../components/hooks/approvalHooks";
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function ApprovalDisapprove() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const fetchDisapprovedRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔍 Fetching disapproved records with:', { isAdmin, currentUser });
      
      // Build base query - Status = false means disapproved
      let query = supabase
        .from("ApprovedCMF")
        .select(`
          *,
          Details (
            id,
            CMFCode,
            sbCompanyName,
            sbBusinessName,
            DateCreated
          )
        `)
        .eq("Status", false)  // Disapproved records
        .order("DateApproved", { ascending: false });

      // ✅ FILTER BY APPROVER ID (if not admin)
      if (!isAdmin && currentUser?.Approver?.id) {
        console.log('👤 Filtering by Approver ID:', currentUser.Approver.id);
        query = query.eq("ApproverID", currentUser.Approver.id.toString());
      } else if (!isAdmin) {
        console.warn('⚠️ No approver ID found for non-admin user');
        setRecords([]);
        setLoading(false);
        return;
      }

      const { data: approvalData, error: approvalError } = await query;
      
      console.log('📊 Query result:', { approvalData, approvalError });
      
      if (approvalError) throw approvalError;

      // Fetch ALL Approvers for display
      const { data: approvers, error: approverError } = await supabase
        .from("Approver")
        .select("*");
      
      if (approverError) throw approverError;

      // Manually match ApproverID with Approver records
      const enrichedRecords = approvalData.map(record => {
        const approver = approvers.find(a => a.id.toString() === record.ApproverID);
        return {
          ...record,
          Approver: approver || null
        };
      });

      console.log('✅ Enriched disapproved records:', enrichedRecords);
      setRecords(enrichedRecords || []);
    } catch (err) {
      console.error('❌ Error fetching disapproved records:', err);
      setError(err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    // Only fetch when currentUser is loaded
    if (currentUser !== null || isAdmin) {
      console.log('🚀 Triggering fetchDisapprovedRecords...');
      fetchDisapprovedRecords();
    } else {
      console.log('⏳ Waiting for currentUser to load...');
    }
  }, [currentUser, isAdmin]);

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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-[1600px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">
              Disapproved Records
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
          /* Disapproved Records Table */
          <ApprovalTable
            records={records}
            loading={loading}
            error={error}
            onViewCustomer={handleViewCustomer}
            showActions={false}
            headerColor="red"
            headerText="Customer Master File (Disapproved)"
          />
        )}
      </div>
    </div>
  );
}