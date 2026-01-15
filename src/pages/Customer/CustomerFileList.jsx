// ==================== COMPLETE CustomerFileList.jsx - COPY THIS ENTIRE FILE ====================

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import CustomerFormWithTabs from "../../components/Customer/CustomerFormWithTabs";
import { FIELD_DEFINITIONS } from "../../components/Customer/FieldDefinitions";
import {usePHAddress,rowsToPipeStrings,fetchTransportZone} from "../../components/hooks/customerHooks";
import { useDropdownData } from "../../components/hooks/useDropdownData";
import { Eye, Edit2, Trash2 } from "lucide-react";

export default function CustomerFileList() {
  // ==================== STATE ====================
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFields, setActiveFields] = useState([]);
  const [allAvailableFields, setAllAvailableFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [showDrafts, setShowDrafts] = useState(false);

  // PH Address states - using custom hook
  const {
    regions: phRegions,
    fetchProvinces,
    fetchCities,
    fetchCitiesFromRegion,
    fetchBarangays
  } = usePHAddress();

  // Address data states (Sold-to and Ship-to)
  const [sbProvinces, setSbProvinces] = useState([]);
  const [sbCities, setSbCities] = useState([]);
  const [sbBarangays, setSbBarangays] = useState([]);
  const [sdProvinces, setSdProvinces] = useState([]);
  const [sdCities, setSdCities] = useState([]);
  const [sdBarangays, setSdBarangays] = useState([]);

  // All dropdown data states
  const {dropdownData} = useDropdownData();

  // ==================== EFFECTS ====================
 

  useEffect(() => {
    loadDrafts();
    fetchCurrentUser();
    fetchActiveFields();
    fetchRecords();
  }, []);

  useEffect(() => {
    if (currentUser !== null) {
      fetchRecords();
    }
  }, [currentUser, isAdmin]);


  // ==================== DRAFT MANAGEMENT ====================
  const saveDraft = () => {
    try {
      const draftData = {
        ...formData,
        savedAt: new Date().toISOString(),
        draftId: formData.draftId || `draft_${Date.now()}`,
      };

      const existingDrafts = JSON.parse(localStorage.getItem('cmf_drafts') || '[]');
      const draftIndex = existingDrafts.findIndex(d => d.draftId === draftData.draftId);
      
      if (draftIndex >= 0) {
        existingDrafts[draftIndex] = draftData;
        alert('Draft updated successfully!');
      } else {
        existingDrafts.push(draftData);
        alert('Draft saved successfully!');
      }

      localStorage.setItem('cmf_drafts', JSON.stringify(existingDrafts));
      setFormData(prev => ({ ...prev, draftId: draftData.draftId }));
      loadDrafts();
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft: ' + error.message);
    }
  };

  const loadDrafts = () => {
    try {
      const savedDrafts = JSON.parse(localStorage.getItem('cmf_drafts') || '[]');
      setDrafts(savedDrafts);
    } catch (error) {
      console.error('Error loading drafts:', error);
      setDrafts([]);
    }
  };

  const loadDraft = (draft) => {
    const { savedAt, ...draftData } = draft;
    setFormData(draftData);
    setShowForm(true);
    setShowDrafts(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    alert('Draft loaded successfully!');
  };

  const deleteDraft = (draftId) => {
    if (!window.confirm('Are you sure you want to delete this draft?')) return;
    
    try {
      const existingDrafts = JSON.parse(localStorage.getItem('cmf_drafts') || '[]');
      const updatedDrafts = existingDrafts.filter(d => d.draftId !== draftId);
      localStorage.setItem('cmf_drafts', JSON.stringify(updatedDrafts));
      loadDrafts();
      alert('Draft deleted successfully!');
    } catch (error) {
      console.error('Error deleting draft:', error);
      alert('Failed to delete draft: ' + error.message);
    }
  };

  // ==================== FETCH FUNCTIONS ====================
  const fetchCurrentUser = async () => {
    try {
      const savedUser = localStorage.getItem('cmf_user');
      
      if (!savedUser) {
        console.error('No logged in user');
        return;
      }

      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      
      const isAdminUser = user.role === 'Admin' || user.role === 'ADMIN';
      setIsAdmin(isAdminUser);
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const fetchActiveFields = async () => {
    try {
      const { data, error } = await supabase
        .from("ListViewConfiguration")
        .select("fieldName")
        .eq("isVisible", true)
        .order("columnOrder", { ascending: true });

      if (error) throw error;

      const fieldNames = data?.map((item) => item.fieldName) || [];
      setActiveFields(fieldNames);

      const activeFieldObjects = FIELD_DEFINITIONS.filter((f) =>
        fieldNames.includes(f.name)
      );
      setAllAvailableFields(activeFieldObjects);
    } catch (err) {
      console.error("Error fetching active fields:", err);
      setActiveFields([]);
    }
  };

  const fetchRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from("Details")
        .select("*")
        .order("id", { ascending: false });

      if (!isAdmin && currentUser?.username) {
        query = query.eq("CreatedBy", currentUser.username);
      } else if (!isAdmin) {
        setRecords([]);
        setLoading(false);
        return;
      }

      const { data, error: recordsError } = await query;
      if (recordsError) throw recordsError;

      const recordsWithStatus = await Promise.all(
        (data || []).map(async (record) => {
          const { data: approvalData, error: approvalError } = await supabase
            .from("ApprovedCMF")
            .select("Status")
            .eq("DetailsID", record.id);

          if (approvalError) {
            return { ...record, status: 'Unknown' };
          }

          if (!approvalData || approvalData.length === 0) {
            return { ...record, status: 'No Approvers' };
          }

          const statuses = approvalData.map(a => a.Status);
          
          if (statuses.some(s => s === 'Disapproved')) {
            return { ...record, status: 'Disapproved' };
          } else if (statuses.every(s => s === 'Approved')) {
            return { ...record, status: 'Approved' };
          } else if (statuses.some(s => s === 'Approved')) {
            return { ...record, status: 'Partially Approved' };
          } else {
            return { ...record, status: 'Pending' };
          }
        })
      );

      setRecords(recordsWithStatus);
    } catch (err) {
      console.error('❌ Error fetching records:', err);
      setError(err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // ==================== FORM HANDLERS ====================
  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    await handleAddressCascade(name, value, 'sb', setSbProvinces, setSbCities, setSbBarangays);
    await handleAddressCascade(name, value, 'sd', setSdProvinces, setSdCities, setSdBarangays);
  };

  const handleAddressCascade = async (name, value, prefix, setProvinces, setCities, setBarangays) => {
    const regionField = `${prefix}Region`;
    const provinceField = `${prefix}County`;
    const cityField = `${prefix}City`;
    const districtField = `${prefix}District`;
    const transportField = `${prefix}TransportZone`;

    if (name === regionField) {  
      const [regionCode, regionName] = value.split("|");
      const isNCR = regionName.includes("NCR") || regionName.includes("National Capital Region");

      if (isNCR) {
        const cities = await fetchCitiesFromRegion(regionCode);
        setCities(cities);
        setProvinces([]);
        setBarangays([]);
        setFormData((prev) => ({
          ...prev,
          [provinceField]: "NCR|Metro Manila",
          [cityField]: "",
          [districtField]: "",
          [transportField]: "",
        }));
      } else {
        const provinces = await fetchProvinces(regionCode);
        setProvinces(provinces);
        setCities([]);
        setBarangays([]);
        setFormData((prev) => ({
          ...prev,
          [provinceField]: "",
          [cityField]: "",
          [districtField]: "",
          [transportField]: "",
        }));
      }
    } else if (name === provinceField) {
      const provinceCode = value.split("|")[0];
      const cities = await fetchCities(provinceCode);
      setCities(cities);
      setFormData((prev) => ({
        ...prev,
        [cityField]: "",
        [districtField]: "",
        [transportField]: "",
      }));
    } else if (name === cityField) {
      const cityCode = value.split("|")[0];
      const barangays = await fetchBarangays(cityCode);
      setBarangays(barangays);

      const regionCode = formData[regionField]?.split("|")[0];
      const provinceCode = formData[provinceField]?.split("|")[0];

      if (regionCode && cityCode) {
        const transportZone = await fetchTransportZone(regionCode, provinceCode, cityCode, null);
        setFormData((prev) => ({
          ...prev,
          [districtField]: "",
          [transportField]: transportZone,
        }));
      }
    } else if (name === districtField) {
      const regionCode = formData[regionField]?.split("|")[0];
      const provinceCode = formData[provinceField]?.split("|")[0];
      const cityCode = formData[cityField]?.split("|")[0];
      const districtCode = value.split("|")[0];

      if (regionCode && cityCode && districtCode) {
        const transportZone = await fetchTransportZone(regionCode, provinceCode, cityCode, districtCode);
        if (transportZone) {
          setFormData((prev) => ({
            ...prev,
            [transportField]: transportZone,
          }));
        }
      }
    }
  };

  const handleSalesAreaChange = (rows) => {
    const pipeData = rowsToPipeStrings(rows, [
      'SalesOrg', 'DistributionChannel', 'SalesDivision',
      'PartnerFunction', 'Principal', 'Salesman'
    ]);
    setFormData((prev) => ({ ...prev, ...pipeData }));
  };

  const handleApproverChange = (rows) => {
    const pipeData = rowsToPipeStrings(rows, ['ApproverID', 'PositionID']);
    setFormData((prev) => ({ ...prev, ...pipeData }));
  };

  const saveCustomerData = async () => {
    try {
      setSaving(true);
      const isEditing = formData.id;
      let savedCustomerId = null;

      const { 
        ApproverID, 
        ApproverIDs, 
        PositionID, 
        PositionIDs,
        draftId,
        savedAt,
        ...detailsData 
      } = formData;

      if (isEditing) {
        const { id, created_at, CreatedBy, DateCreated, ...updateData } = detailsData;
        
        const { error } = await supabase
          .from("Details")
          .update(updateData)
          .eq('id', id)
          .select();

        if (error) throw error;
        savedCustomerId = id;
        alert("Customer updated successfully!");
      } else {
        const customerData = {
          ...detailsData,
          DateCreated: new Date().toISOString(),
          CreatedBy: currentUser?.username || 'Unknown',
        };

        const { data, error } = await supabase
          .from("Details")
          .insert([customerData])
          .select();

        if (error) throw error;
        
        savedCustomerId = data[0].id;

        const approverIDString = formData.ApproverID || '';
        const positionIDString = formData.PositionID || '';
        
        if (approverIDString && approverIDString.trim()) {
          const approverIds = approverIDString.split('|').filter(id => id && id.trim());
          const positionIds = positionIDString.split('|').filter(id => id && id.trim());
          
          if (approverIds.length > 0) {
            const approvalRecords = approverIds.map((approverId, index) => ({
              DetailsID: savedCustomerId,
              ApproverID: approverId.trim(),
              PositionID: positionIds[index]?.trim() || null,
              isApproved: false,
              Status: 'Pending',
              DateApproved: null
            }));

            const { data: insertedApprovals, error: approvalInsertError } = await supabase
              .from("ApprovedCMF")
              .insert(approvalRecords)
              .select();

            if (approvalInsertError) throw approvalInsertError;

            alert(`Customer saved successfully! ${insertedApprovals.length} approval request(s) created.`);
          }
        }
      }

      // Remove draft if it was loaded from drafts
      if (formData.draftId) {
        const existingDrafts = JSON.parse(localStorage.getItem('cmf_drafts') || '[]');
        const updatedDrafts = existingDrafts.filter(d => d.draftId !== formData.draftId);
        localStorage.setItem('cmf_drafts', JSON.stringify(updatedDrafts));
        loadDrafts();
      }

      setFormData({});
      setShowForm(false);
      fetchRecords();
    } catch (error) {
      console.error("❌ Error saving customer:", error);
      alert("Failed to save customer: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const clearForm = () => setFormData({});

  const handleEditRecord = async (record) => {
    try {
      setIsReadOnly(false);
      
      const { data: approvalData, error } = await supabase
        .from("ApprovedCMF")
        .select("ApproverID, PositionID")
        .eq("DetailsID", record.id);

      if (error) throw error;

      const approverIDs = approvalData?.map(a => String(a.ApproverID)).join("|") || "";
      const positionIDs = approvalData?.map(a => String(a.PositionID)).join("|") || "";

      setFormData({
        ...record,
        ApproverID: approverIDs,
        PositionID: positionIDs,
      });
      
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("❌ Error loading record for edit:", error);
      alert("Failed to load record for editing: " + error.message);
    }
  };

  const handleViewRecord = async (record) => {
    try {
      setIsReadOnly(true);
      
      const { data: approvalData, error } = await supabase
        .from("ApprovedCMF")
        .select("ApproverID, PositionID")
        .eq("DetailsID", record.id);

      if (error) throw error;

      const approverIDs = approvalData?.map(a => String(a.ApproverID)).join("|") || "";
      const positionIDs = approvalData?.map(a => String(a.PositionID)).join("|") || "";

      setFormData({
        ...record,
        ApproverID: approverIDs,
        PositionID: positionIDs,
      });
      
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("❌ Error viewing record:", error);
      alert("Failed to load record details: " + error.message);
    }
  };

  const handleDeleteRecord = async (record) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete this customer?\n\n` +
      `CMF Code: ${record.CMFCode || 'N/A'}\n` +
      `Company: ${record.sbCompanyName || record.sbBusinessName || 'N/A'}\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      const { error: approvalError } = await supabase
        .from("ApprovedCMF")
        .delete()
        .eq("DetailsID", record.id);

      if (approvalError) throw approvalError;

      const { error: detailsError } = await supabase
        .from("Details")
        .delete()
        .eq("id", record.id);

      if (detailsError) throw detailsError;

      alert("Customer deleted successfully!");
      fetchRecords();
    } catch (error) {
      console.error("Error deleting record:", error);
      alert("Failed to delete customer: " + error.message);
    }
  };

  // ==================== RENDER ====================
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-[1600px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Customer Master File
          </h1>
        </div>

        {/* Search Bar and Buttons */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Enter CMF Code"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
            
            {/* View Drafts Button */}
            <button
              onClick={() => {
                setShowDrafts(!showDrafts);
                setShowForm(false);
              }}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold whitespace-nowrap flex items-center gap-2"
            >
              <span>📝</span>
              {showDrafts ? '← Back to List' : `View Drafts (${drafts.length})`}
            </button>
            
            {/* New Customer Button */}
            <button
              onClick={() => {
                setShowForm(!showForm);
                setShowDrafts(false);
                setFormData({});
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold whitespace-nowrap"
            >
              {showForm ? '← Back to List' : 'New Customer Master File'}
            </button>
          </div>
        </div>

        {/* DRAFTS VIEW SECTION */}
        {showDrafts && !showForm && (
          <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
            <div className="bg-gray-600 text-white text-center py-4">
              <h2 className="text-xl font-bold">📝 SAVED DRAFTS</h2>
            </div>

            <div className="p-6">
              {drafts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-lg font-medium">No drafts saved yet.</p>
                  <p className="text-sm mt-2">Start filling out a customer form and click "Save as Draft" to save your progress.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {drafts.map((draft) => (
                    <div key={draft.draftId} className="border-2 border-gray-200 rounded-lg p-5 hover:border-gray-300 hover:bg-gray-50 transition">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 text-lg">
                            {draft.sbCompanyName || draft.sbBusinessName || '🏢 Unnamed Draft'}
                          </h3>
                          <div className="flex items-center gap-4 mt-2">
                            <p className="text-sm text-gray-600">
                              💾 Saved: {new Date(draft.savedAt).toLocaleString('en-GB', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                            {draft.AccountGroup && (
                              <p className="text-sm text-gray-600">
                                📋 Account Group: <span className="font-medium">{draft.AccountGroup}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => loadDraft(draft)}
                            className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-blue-700 transition  shadow-sm"
                          >
                            Draft
                          </button>
                          <button
                            onClick={() => deleteDraft(draft.draftId)}
                            className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition  shadow-sm"
                          >
                             Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Customer Records Table */}
        {!showForm && !showDrafts && (
          <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
            <div className="bg-blue-600 text-white text-center py-4">
              <h2 className="text-xl font-bold">CUSTOMER MASTER FILE LIST</h2>
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p className="mt-2 text-gray-600">Loading records...</p>
                </div>
              ) : error ? (
                <div className="text-center py-12 text-red-600">
                  <p>Error: {error}</p>
                </div>
              ) : records.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No customer records found.</p>
                  <button
                    onClick={() => {
                      setShowForm(true);
                      setFormData({});
                    }}
                    className="mt-4 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Create First Customer
                  </button>
                </div>
              ) : (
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
                        Created By
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {records.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {record.CMFCode || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {record.sbCompanyName || record.sbBusinessName || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {record.CreatedBy || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.DateCreated ? new Date(record.DateCreated).toLocaleDateString('en-GB') : '-'}
                        </td>
                        
                        {/* STATUS COLUMN */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {record.status === 'Approved' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                              Approved
                            </span>
                          )}
                          {record.status === 'Pending' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                              Pending
                            </span>
                          )}
                          {record.status === 'Disapproved' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                              Disapproved
                            </span>
                          )}
                          {record.status === 'Partially Approved' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                              Partially Approved
                            </span>
                          )}
                          {record.status === 'No Approvers' && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                              No Approvers
                            </span>
                          )}
                          {!record.status && (
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                              Unknown
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleViewRecord(record)}
                              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                            
                            <button
                              onClick={() => handleEditRecord(record)}
                              disabled={record.status === 'Approved' || record.status === 'Disapproved'}
                              className={`p-2 rounded-lg transition-colors ${
                                record.status === 'Approved' || record.status === 'Disapproved'
                                  ? 'text-gray-300 cursor-not-allowed'
                                  : 'text-gray-600 hover:text-blue-600 hover:bg-green-50'
                              }`}
                              title={
                                record.status === 'Approved' || record.status === 'Disapproved'
                                  ? 'Cannot edit approved/disapproved records'
                                  : 'Edit Customer'
                              }
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            
                            <button
                              onClick={() => handleDeleteRecord(record)}
                              disabled={record.status === 'Approved' || record.status === 'Disapproved'}
                              className={`p-2 rounded-lg transition-colors ${
                                record.status === 'Approved' || record.status === 'Disapproved'
                                  ? 'text-gray-300 cursor-not-allowed'
                                  : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                              }`}
                              title={
                                record.status === 'Approved' || record.status === 'Disapproved'
                                  ? 'Cannot delete approved/disapproved records'
                                  : 'Delete Customer'
                              }
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* Customer Form with Tabs */}
        {showForm && (
          <CustomerFormWithTabs
            allAvailableFields={allAvailableFields}
            formData={formData}
            onFormChange={handleChange}
            onSave={saveCustomerData}
            onSaveDraft={saveDraft}
            onClear={clearForm}
            onSalesAreaChange={handleSalesAreaChange}
            onApproverChange={handleApproverChange}
            saving={saving}
            readOnly={isReadOnly}
            phRegions={phRegions}
            sbProvinces={sbProvinces}
            sbCities={sbCities}
            sbBarangays={sbBarangays}
            sdProvinces={sdProvinces}
            sdCities={sdCities}
            sdBarangays={sdBarangays}
            {...dropdownData}
            title={
              isReadOnly 
                ? "View Customer (Read-Only)" 
                : formData.id 
                ? "Edit Customer" 
                : "Add New Customer"
            }
          />
        )}
      </div>
    </div>
  );
}