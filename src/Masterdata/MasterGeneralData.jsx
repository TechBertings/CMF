import React, { useState, useEffect } from "react";
import { Upload, Download, Plus, X, Edit2, Trash2, Search, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import Swal from "sweetalert2";

// ============= CUSTOM HOOKS =============
const useMasterData = () => {
  const [state, setState] = useState({
    accountGroups: [], sbTitles: [], sdTitles: [], sdDeliveryAddresses: [],
    collectionProcedures: [], counteringPolicies: [], vatStatuses: [],
    ventilations: [], natureOfUpdates: []
  });

  const masterDataConfig = [
    { key: 'accountGroups', table: 'AccountGroup', orderBy: 'AccountGroup' },
    { key: 'sbTitles', table: 'SBTitle', orderBy: 'SBTitle' },
    { key: 'sdTitles', table: 'SDTitle', orderBy: 'SDTitle' },
    { key: 'sdDeliveryAddresses', table: 'SDDeliveryAddress', orderBy: 'SDDeliveryAddress' },
    { key: 'collectionProcedures', table: 'CollectionProcedure', orderBy: 'CollectionProcedure' },
    { key: 'counteringPolicies', table: 'CounteringPolicy', orderBy: 'CounteringPolicy' },
    { key: 'vatStatuses', table: 'VATStatus', orderBy: 'VATStatus' },
    { key: 'ventilations', table: 'Ventilation', orderBy: 'Ventilation' },
    { key: 'natureOfUpdates', table: 'NatureOfUpdate', orderBy: 'NatureOfUpdate' }
  ];

  const fetchAll = async () => {
    try {
      const results = await Promise.all(
        masterDataConfig.map(({ table, orderBy }) =>
          supabase.from(table).select("*").order(orderBy, { ascending: true })
        )
      );
      
      const newState = {};
      masterDataConfig.forEach(({ key }, idx) => {
        newState[key] = results[idx].data || [];
      });
      setState(newState);
    } catch (error) {
      console.error("Error fetching master data:", error);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  return { ...state, refresh: fetchAll };
};

const useNotification = () => {
  const [notification, setNotification] = useState(null);
  
  const show = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  return { notification, showNotification: show };
};

// ============= UTILITIES =============
const getCodeFromValue = (value, list, codeField, nameField) => {
  if (!value) return "";
  const byCode = list.find(i => i[codeField] === value);
  if (byCode) return value;
  const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
  return byName ? byName[codeField] : value;
};

const getNameFromCode = (code, list, codeField, nameField) => {
  if (!code) return "";
  const item = list.find(i => i[codeField] === code);
  return item ? item[nameField] : code;
};

const masterTableConfigs = [
  { field: 'AccountGroup', table: 'AccountGroup', codeField: 'AccountGroupCode', nameField: 'AccountGroup', prefix: 'AG', listKey: 'accountGroups' },
  { field: 'SBTitle', table: 'SBTitle', codeField: 'SBTitleCode', nameField: 'SBTitle', prefix: 'SBT', listKey: 'sbTitles' },
  { field: 'SDTitle', table: 'SDTitle', codeField: 'SDTitleCode', nameField: 'SDTitle', prefix: 'SDT', listKey: 'sdTitles' },
  { field: 'CollectionProcedure', table: 'CollectionProcedure', codeField: 'CollectionProcedureCode', nameField: 'CollectionProcedure', prefix: 'CP', listKey: 'collectionProcedures' },
  { field: 'CounteringPolicy', table: 'CounteringPolicy', codeField: 'CounteringPolicyCode', nameField: 'CounteringPolicy', prefix: 'CPO', listKey: 'counteringPolicies' },
  { field: 'VATStatus', table: 'VATStatus', codeField: 'VATStatusCode', nameField: 'VATStatus', prefix: 'VAT', listKey: 'vatStatuses' },
  { field: 'Ventilation', table: 'Ventilation', codeField: 'VentilationCode', nameField: 'Ventilation', prefix: 'VENT', listKey: 'ventilations' },
  { field: 'NatureOfUpdate', table: 'NatureOfUpdate', codeField: 'NatureOfUpdateCode', nameField: 'NatureOfUpdate', prefix: 'NOU', listKey: 'natureOfUpdates' }
];

// ============= MAIN COMPONENT =============
const MasterGeneralData = () => {
  const masterData = useMasterData();
  const { notification, showNotification } = useNotification();
  
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [showUnusedModal, setShowUnusedModal] = useState(false);
  const [unusedData, setUnusedData] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importData, setImportData] = useState([]);
  const [importAnalysis, setImportAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formData, setFormData] = useState({
    AccountGroup: "", SBTradeName: "", SBTitle: "", SDTitle: "", SDDeliveryAddress: "",
    CollectionProcedure: "", CounteringPolicy: "", VATStatus: "", Ventilation: "", NatureOfUpdate: ""
  });

  useEffect(() => {
    const filtered = data.filter(item =>
      Object.values(item).some(val => String(val).toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  const loadData = async () => {
    try {
      setPageLoading(true);
      const { data: result, error } = await supabase
        .from("GeneralData_MasterData")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setData(result || []);
      setFilteredData(result || []);
    } catch (error) {
      console.error("Error loading data:", error);
      showNotification("Error loading data: " + error.message, "error");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // ============= AUTO-CREATE MISSING REFERENCES =============
  const autoCreateMissingReferences = async (item) => {
    const created = [];
    try {
      for (const config of masterTableConfigs) {
        if (!item[config.field]) continue;
        
        const inputValue = item[config.field];
        const list = masterData[config.listKey];

        // Check if already a code
        if (list.find(i => i[config.codeField] === inputValue)) continue;

        // Check if exists by name
        const existsByName = list.find(i =>
          i[config.nameField]?.toString().trim().toLowerCase() === inputValue.toString().trim().toLowerCase()
        );
        if (existsByName) {
          item[config.field] = existsByName[config.codeField];
          continue;
        }

        // Check database
        const { data: dbCheck } = await supabase.from(config.table).select("*").ilike(config.nameField, inputValue).maybeSingle();
        if (dbCheck) {
          item[config.field] = dbCheck[config.codeField];
          continue;
        }

        // Create new
        const { data: allRecords } = await supabase.from(config.table).select(config.codeField).like(config.codeField, `${config.prefix}-%`);
        const codes = (allRecords || []).map(i => i[config.codeField]).filter(code => code?.startsWith(`${config.prefix}-`))
          .map(code => parseInt(code.split("-")[1])).filter(num => !isNaN(num));
        const nextNumber = (codes.length > 0 ? Math.max(...codes) : 0) + 1;
        const newCode = `${config.prefix}-${String(nextNumber).padStart(5, "0")}`;

        const { data, error } = await supabase.from(config.table).insert([{ [config.codeField]: newCode, [config.nameField]: inputValue }]).select().single();
        if (!error && data) {
          created.push(`${config.table}: "${inputValue}" → ${newCode}`);
          item[config.field] = newCode;
        }
      }
    } catch (error) {
      console.error("Error auto-creating references:", error);
    }
    return created;
  };

  // ============= IMPORT HANDLING =============
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const rows = text.split("\n").filter(row => row.trim());
        const headers = rows[0].split(",").map(h => h.trim());

        const parsedData = rows.slice(1).map(row => {
          const values = row.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
          if (!values) return null;
          
          const item = {};
          headers.forEach((header, idx) => {
            let value = values[idx]?.replace(/^"|"$/g, "").trim() || "";
            if (["", "null", "NULL"].includes(value)) value = null;
            if (header === "vat_rate" && value) value = parseFloat(value);
            item[header] = value;
          });
          
          ['id', 'created_at', 'updated_at', 'created_by', 'updated_by'].forEach(f => delete item[f]);
          return item;
        }).filter(Boolean);

        setImportData(parsedData);
        setImportModalOpen(true);
        setImportAnalysis(null);
      } catch (error) {
        showNotification("Error reading file: " + error.message, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const analyzeImportData = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = { total: importData.length, new: 0, duplicates: 0, duplicateItems: [], internalDuplicates: [] };
      const seenCombinations = new Map();

      for (let i = 0; i < importData.length; i++) {
        const item = importData[i];
        const key = `${item.AccountGroup || ""}_${item.SBTradeName || ""}_${item.SDDeliveryAddress || ""}`;
        
        if (seenCombinations.has(key)) {
          analysis.internalDuplicates.push({ ...item, rowNumber: i + 2, firstSeenAt: seenCombinations.get(key) });
        } else {
          seenCombinations.set(key, i + 2);
        }
      }

      if (analysis.internalDuplicates.length === 0) {
        for (const item of importData) {
          const accountGroupCode = getCodeFromValue(item.AccountGroup, masterData.accountGroups, "AccountGroupCode", "AccountGroup");
          let isDuplicate = false;

          if (accountGroupCode) {
            const { data: agCheck } = await supabase.from("GeneralData_MasterData").select("id").eq("AccountGroup", accountGroupCode).maybeSingle();
            if (agCheck) isDuplicate = true;
          }

          if (isDuplicate) {
            analysis.duplicates++;
            analysis.duplicateItems.push({ ...item });
          } else {
            analysis.new++;
          }
        }
      }
      setImportAnalysis(analysis);
    } catch (error) {
      console.error("Error analyzing data:", error);
      showNotification("Error analyzing data: " + error.message, "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const processImport = async () => {
    try {
      setLoading(true);
      let imported = 0, skipped = 0, autoCreated = 0;

      for (const item of importData) {
        try {
          const accountGroupCode = getCodeFromValue(item.AccountGroup, masterData.accountGroups, "AccountGroupCode", "AccountGroup");
          
          if (accountGroupCode) {
            const { data: agCheck } = await supabase.from("GeneralData_MasterData").select("id").eq("AccountGroup", accountGroupCode).maybeSingle();
            if (agCheck) {
              skipped++;
              continue;
            }
          }

          const createdRefs = await autoCreateMissingReferences(item);
          if (createdRefs.length > 0) autoCreated += createdRefs.length;

          const cleanedItem = {};
          Object.keys(item).forEach(key => {
            const value = item[key];
            if (value !== "" && value !== null && value !== undefined && value !== "null" && value !== "NULL") {
              cleanedItem[key] = value;
            }
          });

          ['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'missingFields', 'existingId'].forEach(f => delete cleanedItem[f]);

          const { error: insertError } = await supabase.from("GeneralData_MasterData").insert([cleanedItem]);
          if (insertError) {
            console.error("Error inserting:", insertError);
            skipped++;
          } else {
            imported++;
          }
        } catch (err) {
          console.error("Error processing item:", err);
          skipped++;
        }
      }

      const message = autoCreated > 0
        ? `Import complete! ✅ New: ${imported}, ⏭️ Skipped: ${skipped}, 🆕 Auto-created: ${autoCreated}`
        : `Import complete! ✅ New: ${imported}, ⏭️ Skipped: ${skipped}`;

      showNotification(message, "success");
      setImportModalOpen(false);
      setImportAnalysis(null);
      setImportData([]);
      loadData();
      masterData.refresh();
    } catch (error) {
      console.error("Error importing:", error);
      showNotification("Error importing: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // ============= CRUD OPERATIONS =============
  const handleOpenModal = (item = null) => {
    if (item) {
      setIsEditMode(true);
      setCurrentItem(item);
      setFormData(masterTableConfigs.reduce((acc, { field, listKey, codeField, nameField }) => ({
        ...acc,
        [field]: getNameFromCode(item[field], masterData[listKey], codeField, nameField)
      }), { SBTradeName: item.SBTradeName || "", SDDeliveryAddress: item.SDDeliveryAddress || "" }));
    } else {
      setIsEditMode(false);
      setCurrentItem(null);
      setFormData({ AccountGroup: "", SBTradeName: "", SBTitle: "", SDTitle: "", SDDeliveryAddress: "",
        CollectionProcedure: "", CounteringPolicy: "", VATStatus: "", Ventilation: "", NatureOfUpdate: "" });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.AccountGroup || !formData.SBTradeName || !formData.SDDeliveryAddress) {
      showNotification("Please fill in required fields", "error");
      return;
    }

    try {
      setLoading(true);

      if (!isEditMode) {
        const itemToProcess = { ...formData };
        await autoCreateMissingReferences(itemToProcess);
        const { error } = await supabase.from("GeneralData_MasterData").insert([itemToProcess]);
        if (error) {
          if (error.code === "23505") {
            showNotification("Duplicate entry detected!", "error");
            return;
          }
          throw error;
        }
        showNotification("Record added successfully!");
      } else {
        let updatedCount = 0;
        for (const config of masterTableConfigs) {
          const code = currentItem[config.field];
          const newName = formData[config.field];
          if (code && newName) {
            const { error: updateError } = await supabase.from(config.table).update({ [config.nameField]: newName }).eq(config.codeField, code);
            if (!updateError) updatedCount++;
          }
        }

        const { error } = await supabase.from("GeneralData_MasterData").update(currentItem).eq("id", currentItem.id);
        if (error) throw error;

        showNotification(updatedCount > 0 ? `Record updated! Updated ${updatedCount} master data record(s).` : "Record updated successfully!");
      }

      setIsModalOpen(false);
      setIsEditMode(false);
      setCurrentItem(null);
      loadData();
      masterData.refresh();
    } catch (error) {
      console.error("Error saving data:", error);
      showNotification("Error saving data: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const recordToDelete = data.find(item => item.id === id);
    if (!recordToDelete) return;

    const result = await Swal.fire({
      title: "Are you sure you want to delete?",
      html: `<div class="text-left"><p class="font-semibold mb-3">This will delete:</p>
        <ul class="list-disc pl-5 mb-3 space-y-1">
          <li><strong>Account Group:</strong> ${getNameFromCode(recordToDelete.AccountGroup, masterData.accountGroups, "AccountGroupCode", "AccountGroup")}</li>
        </ul><p class="font-semibold mb-2">AND all related master data records:</p>
        <ul class="list-disc pl-5 space-y-1 text-sm text-gray-700">
          <li>SB Title, SD Title</li><li>Collection Procedure, Countering Policy</li>
          <li>VAT Status, Ventilation</li><li>Nature of Update</li>
        </ul><p class="mt-4 text-red-600 font-bold">⚠️ This action cannot be undone!</p></div>`,
      icon: "warning", showCancelButton: true, confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280", confirmButtonText: "Yes, delete everything!",
      cancelButtonText: "Cancel", reverseButtons: true, width: "600px"
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);
      let deletedCount = 0;
      const deletedItems = [];

      for (const config of masterTableConfigs.filter(c => c.field !== 'SBTradeName')) {
        const codeValue = recordToDelete[config.field];
        if (codeValue) {
          const { data: otherRecords } = await supabase.from("GeneralData_MasterData").select("id").eq(config.field, codeValue).neq("id", id);
          if (!otherRecords || otherRecords.length === 0) {
            const { error } = await supabase.from(config.table).delete().eq(config.codeField, codeValue);
            if (!error) {
              deletedCount++;
              deletedItems.push(config.nameField);
            }
          }
        }
      }

      const { error: mainDeleteError } = await supabase.from("GeneralData_MasterData").delete().eq("id", id);
      if (mainDeleteError) throw mainDeleteError;

      showNotification(deletedCount > 0 
        ? `Record deleted successfully! Also removed ${deletedCount} master data record(s): ${deletedItems.join(", ")}`
        : "Record deleted successfully!");
      loadData();
      masterData.refresh();
    } catch (error) {
      console.error("Error deleting data:", error);
      showNotification("Error deleting data: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (data.length === 0) {
      showNotification("No data to export", "error");
      return;
    }

    const exportData = data.map(row => masterTableConfigs.reduce((acc, { field, listKey, codeField, nameField }) => ({
      ...acc,
      [field]: getNameFromCode(row[field], masterData[listKey], codeField, nameField)
    }), {}));

    const headers = Object.keys(exportData[0]).join(",");
    const rows = exportData.map(row => Object.values(row).map(val => `"${val || ""}"`).join(","));
    const csv = [headers, ...rows].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `general_data_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification("Data exported successfully!");
  };

  const findUnusedMasterData = async () => {
    setLoading(true);
    try {
      const unused = { accountGroups: [], sbTitles: [], sdTitles: [], collectionProcedures: [],
        counteringPolicies: [], vatStatuses: [], ventilations: [], natureOfUpdates: [] };

      const usedCodes = masterTableConfigs.reduce((acc, { field }) => ({
        ...acc,
        [field]: new Set(data.map(d => d[field]).filter(Boolean))
      }), {});

      masterTableConfigs.forEach(({ field, listKey, codeField }) => {
        const key = field.charAt(0).toLowerCase() + field.slice(1) + 's';
        if (key in unused) {
          unused[key] = masterData[listKey].filter(item => !usedCodes[field].has(item[codeField]));
        }
      });

      setUnusedData(unused);
      setShowUnusedModal(true);
    } catch (error) {
      console.error("Error finding unused data:", error);
      showNotification("Error finding unused data: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const getTotalUnused = () => unusedData ? Object.values(unusedData).reduce((sum, arr) => sum + arr.length, 0) : 0;

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  // ============= RENDER =============
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">General Data - Combined Master Data</h1>
          <p className="text-gray-600">Manage components in one unified table</p>
        </div>

        {notification && (
          <div className={`mb-4 p-4 rounded-lg flex items-center gap-2 ${
            notification.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}>
            {notification.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            {notification.message}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => handleOpenModal()} disabled={loading}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                <Plus size={20} /> Add New Record
              </button>

              <label className={`flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition cursor-pointer ${loading ? "opacity-50 pointer-events-none" : ""}`}>
                <Upload size={20} /> Import CSV
                <input type="file" accept=".csv" onChange={handleImport} className="hidden" disabled={loading} />
              </label>

              <button onClick={handleExport} disabled={data.length === 0 || loading}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                <Download size={20} /> Export CSV
              </button>

              <button onClick={findUnusedMasterData} disabled={loading}
                className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition disabled:opacity-50">
                <AlertCircle size={20} /> Show Unused Master Data
              </button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input type="text" placeholder="Search records..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Account Group</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">VAT Status</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                      {searchTerm ? "No records found matching your search." : 'No records found. Click "Add New Record" to get started.'}
                    </td>
                  </tr>
                ) : (
                  filteredData.map(item => (
                    <tr key={item.id} className="border-b hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-sm text-gray-600">#{item.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {getNameFromCode(item.AccountGroup, masterData.accountGroups, "AccountGroupCode", "AccountGroup")}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getNameFromCode(item.VATStatus, masterData.vatStatuses, "VATStatusCode", "VATStatus") === "Active"
                            ? "bg-green-100 text-green-800"
                            : getNameFromCode(item.VATStatus, masterData.vatStatuses, "VATStatusCode", "VATStatus") === "Inactive"
                              ? "bg-gray-100 text-gray-800" : ""
                        }`}>
                          {getNameFromCode(item.VATStatus, masterData.vatStatuses, "VATStatusCode", "VATStatus") || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleOpenModal(item)} disabled={loading}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded transition disabled:opacity-50" title="Edit">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => handleDelete(item.id)} disabled={loading}
                            className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50" title="Delete">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredData.length > 0 && (
            <div className="px-4 py-3 bg-gray-50 border-t text-sm text-gray-600">
              Showing {filteredData.length} of {data.length} records
            </div>
          )}
        </div>

        {/* MODAL - Add/Edit */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <h2 className="text-2xl font-bold text-gray-800">{isEditMode ? "Edit Record" : "Add New Record"}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700" disabled={loading}>
                  <X size={24} />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: "AccountGroup", label: "Account Group", required: true, placeholder: "e.g., Corporate" },
                    { name: "SBTradeName", label: "SB Trade Name", required: true, placeholder: "e.g., ABC Trading" },
                    { name: "SBTitle", label: "SB Title", placeholder: "e.g., Mr." },
                    { name: "SDTitle", label: "SD Title", placeholder: "e.g., Company" },
                    { name: "SDDeliveryAddress", label: "Delivery Address", required: true, placeholder: "e.g., Manila Office" },
                    { name: "NatureOfUpdate", label: "Nature of Update", placeholder: "e.g., New Entry" },
                    { name: "CollectionProcedure", label: "Collection Procedure", placeholder: "e.g., Cash on Delivery" },
                    { name: "CounteringPolicy", label: "Countering Policy", placeholder: "e.g., Standard Terms" },
                    { name: "VATStatus", label: "VAT Status", placeholder: "e.g., VAT Registered" },
                    { name: "Ventilation", label: "Ventilation", placeholder: "e.g., Natural" }
                  ].map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      <input type="text" name={field.name} value={formData[field.name] || ""}
                        onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                  <button onClick={() => setIsModalOpen(false)} disabled={loading}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50">
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isEditMode ? "Update" : "Add"} Record
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL - Import */}
        {importModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <h2 className="text-2xl font-bold text-gray-800">Import Data</h2>
                <button onClick={() => { setImportModalOpen(false); setImportAnalysis(null); setImportData([]); }}
                  className="text-gray-500 hover:text-gray-700" disabled={loading || isAnalyzing}>
                  <X size={24} />
                </button>
              </div>

              <div className="p-6">
                <p className="text-gray-600 mb-4">Found <strong>{importData.length}</strong> records to import</p>

                {!importAnalysis ? (
                  <button onClick={analyzeImportData} disabled={isAnalyzing}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                    {isAnalyzing ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing data...</> : <><Search size={20} /> Check for Duplicates & Validate Data</>}
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-green-600">{importAnalysis.new}</div>
                        <div className="text-sm text-green-700">New Records</div>
                      </div>
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-yellow-600">{importAnalysis.duplicates}</div>
                        <div className="text-sm text-yellow-700">Duplicates</div>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                        <div className="text-3xl font-bold text-blue-600">{importAnalysis.total}</div>
                        <div className="text-sm text-blue-700">Total</div>
                      </div>
                    </div>

                    {importAnalysis.internalDuplicates.length > 0 && (
                      <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4">
                        <div className="flex items-start gap-2 mb-3">
                          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
                          <div>
                            <p className="font-bold text-red-800 text-lg">🚫 DUPLICATE ENTRIES IN CSV FILE - IMPORT BLOCKED!</p>
                            <p className="text-sm text-red-700 mt-1">
                              Your CSV file contains {importAnalysis.internalDuplicates.length} duplicate record(s).
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 max-h-60 overflow-y-auto border-2 border-red-400 rounded">
                          <table className="w-full text-sm">
                            <thead className="bg-red-100 sticky top-0">
                              <tr>
                                {["Row #", "Account Group", "Trade Name", "Delivery Address", "First Seen"].map(h => (
                                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-red-800">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-red-200">
                              {importAnalysis.internalDuplicates.map((item, i) => (
                                <tr key={i} className="hover:bg-red-50">
                                  <td className="px-3 py-2 font-bold text-red-700">Row {item.rowNumber}</td>
                                  <td className="px-3 py-2 text-gray-700">{item.AccountGroup}</td>
                                  <td className="px-3 py-2 text-gray-700">{item.SBTradeName}</td>
                                  <td className="px-3 py-2 text-gray-700">{item.SDDeliveryAddress}</td>
                                  <td className="px-3 py-2 text-gray-600">Row {item.firstSeenAt}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {importAnalysis.duplicates > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start gap-2 mb-3">
                          <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
                          <div>
                            <p className="font-medium text-yellow-800">Duplicate Records Found</p>
                            <p className="text-sm text-yellow-700 mt-1">The following records already exist in the database:</p>
                          </div>
                        </div>
                        <div className="mt-4 max-h-60 overflow-y-auto border border-yellow-300 rounded">
                          <table className="w-full text-sm">
                            <thead className="bg-yellow-100 sticky top-0">
                              <tr>
                                {["Account Group", "Trade Name", "Delivery Address"].map(h => (
                                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-yellow-800">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-yellow-200">
                              {importAnalysis.duplicateItems.map((item, i) => (
                                <tr key={i} className="hover:bg-yellow-50">
                                  <td className="px-3 py-2 text-gray-700">{item.AccountGroup}</td>
                                  <td className="px-3 py-2 text-gray-700">{item.SBTradeName}</td>
                                  <td className="px-3 py-2 text-gray-700">{item.SDDeliveryAddress}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="font-medium text-blue-800 mb-2">📋 Import Summary (Automatic):</p>
                      <div className="text-sm text-blue-700 space-y-1">
                        <p>✅ <strong>{importAnalysis.new}</strong> new record(s) will be imported</p>
                        <p>⏭️ <strong>{importAnalysis.duplicates}</strong> duplicate(s) will be automatically skipped</p>
                        <p>🆕 Missing master data will be automatically created</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t">
                      <button onClick={() => { setImportAnalysis(null); setImportData([]); setImportModalOpen(false); }} disabled={loading}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50">
                        Cancel
                      </button>
                      <button onClick={processImport} disabled={loading || importAnalysis.internalDuplicates.length > 0}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                        {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> :
                          importAnalysis.internalDuplicates.length > 0 ? <><X size={18} /> Import Blocked - Fix Duplicates First</> :
                          <><CheckCircle size={18} /> Proceed with Import</>}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODAL - Unused Data */}
        {showUnusedModal && unusedData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Unused Master Data</h2>
                  <p className="text-sm text-gray-600 mt-1">Reference data that exists but is not used in any MasterList record</p>
                </div>
                <button onClick={() => setShowUnusedModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>

              <div className="p-6">
                {getTotalUnused() === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-xl font-semibold text-gray-800">All Master Data is Being Used!</p>
                    <p className="text-gray-600 mt-2">Every reference data entry has at least one MasterList record.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <p className="font-semibold text-orange-800">Found {getTotalUnused()} unused reference data entries</p>
                      <p className="text-sm text-orange-700 mt-1">These exist in reference tables but are not used in any MasterList record.</p>
                    </div>

                    {[
                      { key: 'accountGroups', title: 'Account Groups', codeField: 'AccountGroupCode', nameField: 'AccountGroup' },
                      { key: 'vatStatuses', title: 'VAT Statuses', codeField: 'VATStatusCode', nameField: 'VATStatus' },
                      { key: 'ventilations', title: 'Ventilations', codeField: 'VentilationCode', nameField: 'Ventilation' }
                    ].map(({ key, title, codeField, nameField }) => (
                      unusedData[key].length > 0 && (
                        <div key={key} className="border rounded-lg overflow-hidden">
                          <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">{title} ({unusedData[key].length})</div>
                          <div className="p-4 max-h-60 overflow-y-auto">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {unusedData[key].map(item => (
                                <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                                  <span className="font-mono text-xs text-gray-500">{item[codeField]}</span>
                                  <p className="font-medium">{item[nameField]}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterGeneralData;