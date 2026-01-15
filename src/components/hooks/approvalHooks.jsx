// ==================== SHARED APPROVAL HOOKS ====================
import { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";
import { DROPDOWN_TABLES } from './customerHooks';
import { useDropdownData } from './useDropdownData';
import { Eye, CheckCircle, XCircle } from 'lucide-react'; 
import Swal from "sweetalert2";
/**
 * Custom hook for approval data management
 * Handles both pending and approved records
 */
export const useApprovalData = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // PH Address data
  const [phRegions, setPhRegions] = useState([]);
  const [sbProvinces, setSbProvinces] = useState([]);
  const [sbCities, setSbCities] = useState([]);
  const [sbBarangays, setSbBarangays] = useState([]);
  const [sdProvinces, setSdProvinces] = useState([]);
  const [sdCities, setSdCities] = useState([]);
  const [sdBarangays, setSdBarangays] = useState([]);

  // Consolidated dropdown data
  const [dropdownData, setDropdownData] = useState({
    approvers: [],
    positions: [],
    approverPositionTagging: [],
    vatStatuses: [],
    PaymentTerms: [],
    sbTitle: [],
    sbTradeName: [],
    sdTitle: [],
    sdDeliveryAddress: [],
    CollectionProcedure: [],
    Ventilation: [],
    NatureOfUpdate: [],
    AccountGroup: [],
    CounteringPolicy: [],
    CustomerClass: [],
    CustomerGroup: [],
    CustomerChain: [],
    SalesArea: [],
    SalesDistrict: [],
    SalesOffice: [],
    SalesGroup: [],
    DeliveryPriority: [],
    ShippingCondition: [],
    TermsOfPayment: [],
    Authorization: [],
    SearchTerm: [],
    GoodReceivingHours: [],
    CG1: [],
    CG2: [],
    CG3: [],
    CG4: [],
    CG5: [],
    DistributionChannel: [],
    Incoterms: [],
    PartnerFunction: [],
    Principal: [],
    SalesDivision: [],
    Salesman: [],
    SalesOrg: []
  });

  // Fetch all dropdown data
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);

        // Fetch PH Regions
        const regionsResponse = await fetch("https://psgc.cloud/api/regions");
        const regionsData = await regionsResponse.json();
        setPhRegions(regionsData);

        // Fetch all dropdown tables in parallel
        const results = {};
        await Promise.all(
          DROPDOWN_TABLES.map(async ({ name, orderBy }) => {
            const { data, error } = await supabase
              .from(name)
              .select('*')
              .order(orderBy, { ascending: true });

            if (error) throw error;
            results[name] = data || [];
          })
        );

        // Fetch Approver Position Tagging with joins
        const { data: tagData, error: tagError } = await supabase
          .from("ApproverPositionTagging")
          .select(`
            *,
            Approver (id, Approver, ApproverCode),
            Position (id, Position, PositionCode)
          `)
          .order("id", { ascending: true });

        if (tagError) throw tagError;

        // Map to state structure
        setDropdownData({
          approvers: results.Approver || [],
          positions: results.Position || [],
          approverPositionTagging: tagData || [],
          vatStatuses: results.VATStatus || [],
          PaymentTerms: results.PaymentTerms || [],
          sbTitle: results.SbTitle || [],
          sbTradeName: results.sbTradeName || [],
          sdTitle: results.sdTitle || [],
          sdDeliveryAddress: results.sdDeliveryAddress || [],
          CollectionProcedure: results.CollectionProcedure || [],
          Ventilation: results.Ventilation || [],
          NatureOfUpdate: results.NatureOfUpdate || [],
          AccountGroup: results.AccountGroup || [],
          CounteringPolicy: results.CounteringPolicy || [],
          CustomerClass: results.CustomerClass || [],
          CustomerGroup: results.CustomerGroup || [],
          CustomerChain: results.CustomerChain || [],
          SalesArea: results.SalesArea || [],
          SalesDistrict: results.SalesDistrict || [],
          SalesOffice: results.SalesOffice || [],
          SalesGroup: results.SalesGroup || [],
          DeliveryPriority: results.DeliveryPriority || [],
          ShippingCondition: results.ShippingCondition || [],
          TermsOfPayment: results.TermsOfPayment || [],
          Authorization: results.Authorization || [],
          SearchTerm: results.SearchTerm || [],
          GoodReceivingHours: results.GoodReceivingHours || [],
          CG1: results.CG1 || [],
          CG2: results.CG2 || [],
          CG3: results.CG3 || [],
          CG4: results.CG4 || [],
          CG5: results.CG5 || [],
          DistributionChannel: results.DistributionChannel || [],
          Incoterms: results.Incoterms || [],
          PartnerFunction: results.PartnerFunction || [],
          Principal: results.Principal || [],
          SalesDivision: results.SalesDivision || [],
          Salesman: results.Salesman || [],
          SalesOrg: results.SalesOrg || []
        });
      } catch (error) {
        console.error("Error fetching dropdown data:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Fetch customer details
  const handleViewCustomer = async (detailsId) => {
    try {
      const { data, error } = await supabase
        .from("Details")
        .select("*")
        .eq("id", detailsId)
        .single();

      if (error) throw error;
      
      setSelectedCustomer(data);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Error fetching customer details:", error);
      alert("Failed to load customer details");
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedCustomer(null);
  };

  return {
    loading,
    error,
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
    handleCloseForm,
    setShowForm
  };
};

/**
/**
 * Fetch approval records based on status
 * @param {boolean} isApproved - true for approved, false for pending
 */
export const useApprovalRecords = (isApproved = false, currentUser = null, isAdmin = false) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔍 Fetching records with:', { isApproved, isAdmin, currentUser });
      
      // Build base query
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
        `);

      // Filter by approval status
     if (isApproved) {
  query = query.eq("Status", "Approved").order("DateApproved", { ascending: false }); // ✅ Changed
} else {
  query = query.eq("Status", "Pending").order("created_at", { ascending: false }); // ✅ Changed
}

      // ✅ FILTER BY APPROVER ID (if not admin)
      // ApproverID in ApprovedCMF should match the Approver table's `id` field
      if (!isAdmin && currentUser?.Approver?.id) {
        console.log('👤 Filtering by Approver ID:', currentUser.Approver.id);
        query = query.eq("ApproverID", currentUser.Approver.id.toString());
      } else if (!isAdmin) {
        console.warn('⚠️ No approver ID found for non-admin user');
        // If user is not admin and has no approver, return empty results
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

      console.log('✅ Enriched records:', enrichedRecords);
      setRecords(enrichedRecords || []);
    } catch (err) {
      console.error('❌ Error fetching approval records:', err);
      setError(err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch when currentUser is loaded (or if admin)
    if (currentUser !== null || isAdmin) {
      console.log('🚀 Triggering fetchRecords...');
      fetchRecords();
    } else {
      console.log('⏳ Waiting for currentUser to load...');
    }
  }, [isApproved, currentUser, isAdmin]);

  return { records, loading, error, refetch: fetchRecords };
};


/**
 * Approval actions (approve/disapprove)
 */
export const useApprovalActions = (refetch) => {
  const handleApprove = async (ApproverID) => {
    // ✅ Confirmation dialog
    const result = await Swal.fire({
      title: 'Approve Request?',
      text: 'Are you sure you want to approve this customer request?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Approve',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const { error } = await supabase
        .from("ApprovedCMF")
        .update({
          isApproved: true,
          Status: 'Approved', // ✅ Changed from boolean to text
          DateApproved: new Date().toISOString(),
        })
        .eq("id", ApproverID);

      if (error) throw error;

      // ✅ Success message
      await Swal.fire({
        icon: 'success',
        title: 'Approved!',
        text: 'Customer request has been approved successfully.',
        timer: 2000,
        showConfirmButton: false
      });

      if (refetch) refetch();
    } catch (error) {
      console.error("Error approving:", error);
      
      // ✅ Error message
      Swal.fire({
        icon: 'error',
        title: 'Failed to Approve',
        text: error.message || 'An error occurred while approving the request.',
        confirmButtonColor: '#dc2626'
      });
    }
  };

  const handleDisapprove = async (ApproverID) => {
    // ✅ Confirmation dialog with textarea for reason
    const result = await Swal.fire({
      title: 'Disapprove Request?',
      text: 'Are you sure you want to disapprove this customer request?',
      icon: 'warning',
      input: 'textarea',
      inputLabel: 'Reason for disapproval (optional)',
      inputPlaceholder: 'Enter reason here...',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Disapprove',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      const disapprovalReason = result.value || 'No reason provided';

      const { error } = await supabase
        .from("ApprovedCMF")
        .update({
          isApproved: false,
          Status: 'Disapproved', // ✅ Set to 'Disapproved'
          DateApproved: new Date().toISOString(),
          DisapprovalReason: disapprovalReason,
        })
        .eq("id", ApproverID);

      if (error) throw error;

      // ✅ Success message
      await Swal.fire({
        icon: 'success',
        title: 'Disapproved',
        text: 'Customer request has been disapproved.',
        timer: 2000,
        showConfirmButton: false
      });

      if (refetch) refetch();
    } catch (error) {
      console.error("Error disapproving:", error);
      
      // ✅ Error message
      Swal.fire({
        icon: 'error',
        title: 'Failed to Disapprove',
        text: error.message || 'An error occurred while disapproving the request.',
        confirmButtonColor: '#dc2626'
      });
    }
  };

  return { handleApprove, handleDisapprove };
};
// ==================== REUSABLE COMPONENTS ====================

/**
 * Reusable Approval Table Component
 */
export const ApprovalTable = ({
  records,
  loading,
  error,
  onViewCustomer,
  onApprove,
  onDisapprove,
  showActions = true,
  headerColor = "blue",
  headerText = "Records"
}) => {
  const headerColors = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    amber: "bg-amber-400",
    red: "bg-red-500",
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-600">
        <p>Error: {error}</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No records found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className={`${headerColors[headerColor]} text-white text-center py-4`}>
        <h2 className="text-xl font-bold">{headerText}</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                CMF Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer/Company Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date Created
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {showActions ? 'Approver' : 'Approved By'}
              </th>
              {!showActions && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Approved
                </th>
              )}
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {records.map((record) => (
              <tr key={record.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {record.Details?.CMFCode || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {record.Details?.sbCompanyName || record.Details?.sbBusinessName || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {record.Details?.DateCreated 
                    ? new Date(record.Details.DateCreated).toLocaleDateString('en-GB') 
                    : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {record.Approver?.Approver || '-'}
                </td>
                {!showActions && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.DateApproved 
                      ? new Date(record.DateApproved).toLocaleDateString('en-GB') + ' ' +
                        new Date(record.DateApproved).toLocaleTimeString('en-GB')
                      : '-'}
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center gap-2">
                    {/* View Button */}
                    <button 
                      onClick={() => onViewCustomer(record.DetailsID)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    
                    {/* Approve/Disapprove Buttons */}
                    {showActions && onApprove && onDisapprove && (
                      <>
                        <button 
                          onClick={() => onApprove(record.id)}
                          className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => onDisapprove(record.id)}
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Disapprove"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};