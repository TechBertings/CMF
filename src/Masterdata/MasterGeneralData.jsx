import React, { useState, useEffect } from "react";
import {Upload,Download,Plus,X,Edit2,Trash2,Search,AlertCircle,CheckCircle,Loader2,} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import Swal from 'sweetalert2';

const MasterGeneralData = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [showUnusedModal, setShowUnusedModal] = useState(false);
  const [unusedData, setUnusedData] = useState(null);
  const [accountGroups, setAccountGroups] = useState([]);
  
const findUnusedMasterData = async () => {
  setLoading(true);
  try {
    const unused = {
      accountGroups: [],
      tradeNames: [],
      deliveryAddresses: [],
      sbTitles: [],
      sdTitles: [],
      collectionProcedures: [],
      counteringPolicies: [],
      vatStatuses: [],
      ventilations: [],
      natureOfUpdates: []
    };

    // Get all codes currently used in MasterList
    const usedCodes = {
      accountGroups: new Set(data.map(d => d.AccountGroup).filter(Boolean)),
      tradeNames: new Set(data.map(d => d.SBTradeName).filter(Boolean)),
      deliveryAddresses: new Set(data.map(d => d.SDDeliveryAddress).filter(Boolean)),
      sbTitles: new Set(data.map(d => d.SBTitle).filter(Boolean)),
      sdTitles: new Set(data.map(d => d.SDTitle).filter(Boolean)),
      collectionProcedures: new Set(data.map(d => d.CollectionProcedure).filter(Boolean)),
      counteringPolicies: new Set(data.map(d => d.CounteringPolicy).filter(Boolean)),
      vatStatuses: new Set(data.map(d => d.VATStatus).filter(Boolean)),
      ventilations: new Set(data.map(d => d.Ventilation).filter(Boolean)),
      natureOfUpdates: new Set(data.map(d => d.NatureOfUpdate).filter(Boolean))
    };

    // Find unused items
    unused.accountGroups = accountGroups.filter(item => 
      !usedCodes.accountGroups.has(item.AccountGroupCode)
    );
    unused.tradeNames = sbTradeNames.filter(item => 
      !usedCodes.tradeNames.has(item.SBTradeNameCode)
    );
    unused.deliveryAddresses = sdDeliveryAddresses.filter(item => 
      !usedCodes.deliveryAddresses.has(item.SDDeliveryAddressCode)
    );
    unused.sbTitles = sbTitles.filter(item => 
      !usedCodes.sbTitles.has(item.SBTitleCode)
    );
    unused.sdTitles = sdTitles.filter(item => 
      !usedCodes.sdTitles.has(item.SDTitleCode)
    );
    unused.collectionProcedures = collectionProcedures.filter(item => 
      !usedCodes.collectionProcedures.has(item.CollectionProcedureCode)
    );
    unused.counteringPolicies = counteringPolicies.filter(item => 
      !usedCodes.counteringPolicies.has(item.CounteringPolicyCode)
    );
    unused.vatStatuses = vatStatuses.filter(item => 
      !usedCodes.vatStatuses.has(item.VATStatusCode)
    );
    unused.ventilations = ventilations.filter(item => 
      !usedCodes.ventilations.has(item.VentilationCode)
    );
    unused.natureOfUpdates = natureOfUpdates.filter(item => 
      !usedCodes.natureOfUpdates.has(item.NatureOfUpdateCode)
    );

    setUnusedData(unused);
    setShowUnusedModal(true);
  } catch (error) {
    console.error('Error finding unused data:', error);
    showNotification('Error finding unused data: ' + error.message, 'error');
  } finally {
    setLoading(false);
  }
};

// Calculate total unused count
const getTotalUnused = () => {
  if (!unusedData) return 0;
  return Object.values(unusedData).reduce((sum, arr) => sum + arr.length, 0);
};
  useEffect(() => {
    const fetchAccountGroups = async () => {
      const { data, error } = await supabase
        .from("AccountGroup")
        .select("id, AccountGroup, AccountGroupCode")
        .order("AccountGroup", { ascending: true });

      if (error) {
        console.error("Error fetching Account Groups:", error);
      } else {
        setAccountGroups(data || []);
      }
    };

    fetchAccountGroups();
  }, []);

  const [sbTradeNames, setSbTradeNames] = useState([]);

  useEffect(() => {
    const fetchSBTradeNames = async () => {
      const { data, error } = await supabase
        .from("SBTradeName")
        .select("id, SBTradeName, SBTradeNameCode")
        .order("SBTradeName", { ascending: true });

      if (error) {
        console.error("Error fetching SB Trade Names:", error);
      } else {
        setSbTradeNames(data || []);
      }
    };

    fetchSBTradeNames();
  }, []);

  const [sbTitles, setSbTitles] = useState([]);

  useEffect(() => {
    const fetchSBTitles = async () => {
      const { data, error } = await supabase
        .from("SBTitle")
        .select("id, SBTitle, SBTitleCode")
        .order("SBTitle", { ascending: true });

      if (error) {
        console.error("Error fetching SB Titles:", error);
      } else {
        setSbTitles(data || []);
      }
    };

    fetchSBTitles();
  }, []);

  const [sdTitles, setSdTitles] = useState([]);

  useEffect(() => {
    const fetchSDTitles = async () => {
      const { data, error } = await supabase
        .from("SDTitle")
        .select("id, SDTitle, SDTitleCode")
        .order("SDTitle", { ascending: true });

      if (error) {
        console.error("Error fetching SD Titles:", error);
      } else {
        setSdTitles(data || []);
      }
    };

    fetchSDTitles();
  }, []);
  const [sdDeliveryAddresses, setSdDeliveryAddresses] = useState([]);

  useEffect(() => {
    const fetchSDDeliveryAddresses = async () => {
      const { data, error } = await supabase
        .from("SDDeliveryAddress")
        .select("id, SDDeliveryAddress, SDDeliveryAddressCode")
        .order("SDDeliveryAddress", { ascending: true });

      if (error) {
        console.error("Error fetching SD Delivery Addresses:", error);
      } else {
        setSdDeliveryAddresses(data || []);
      }
    };

    fetchSDDeliveryAddresses();
  }, []);

  const [collectionProcedures, setCollectionProcedures] = useState([]);

  useEffect(() => {
    const fetchCollectionProcedures = async () => {
      const { data, error } = await supabase
        .from("CollectionProcedure")
        .select("id, CollectionProcedure, CollectionProcedureCode")
        .order("CollectionProcedure", { ascending: true });

      if (error) {
        console.error("Error fetching Collection Procedures:", error);
      } else {
        setCollectionProcedures(data || []);
      }
    };

    fetchCollectionProcedures();
  }, []);

  const [counteringPolicies, setCounteringPolicies] = useState([]);

  useEffect(() => {
    const fetchCounteringPolicies = async () => {
      const { data, error } = await supabase
        .from("CounteringPolicy")
        .select("id, CounteringPolicy, CounteringPolicyCode")
        .order("CounteringPolicy", { ascending: true });

      if (error) {
        console.error("Error fetching Countering Policies:", error);
      } else {
        setCounteringPolicies(data || []);
      }
    };

    fetchCounteringPolicies();
  }, []);

  const [vatStatuses, setVatStatuses] = useState([]);

  useEffect(() => {
    const fetchVATStatuses = async () => {
      const { data, error } = await supabase
        .from("VATStatus")
        .select("id, VATStatus, VATStatusCode")
        .order("VATStatus", { ascending: true });

      if (error) {
        console.error("Error fetching VAT Status:", error);
      } else {
        setVatStatuses(data || []);
      }
    };

    fetchVATStatuses();
  }, []);

  const [ventilations, setVentilations] = useState([]);

  useEffect(() => {
    const fetchVentilations = async () => {
      const { data, error } = await supabase
        .from("Ventilation")
        .select("id, Ventilation, VentilationCode")
        .order("Ventilation", { ascending: true });

      if (error) {
        console.error("Error fetching Ventilations:", error);
      } else {
        setVentilations(data || []);
      }
    };

    fetchVentilations();
  }, []);

  const [natureOfUpdates, setNatureOfUpdates] = useState([]);

  useEffect(() => {
    const fetchNatureOfUpdates = async () => {
      const { data, error } = await supabase
        .from("NatureOfUpdate")
        .select("id, NatureOfUpdate, NatureOfUpdateCode")
        .order("NatureOfUpdate", { ascending: true });

      if (error) {
        console.error("Error fetching Nature of Updates:", error);
      } else {
        setNatureOfUpdates(data || []);
      }
    };

    fetchNatureOfUpdates();
  }, []);

  // Add sa state declarations
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importData, setImportData] = useState([]);
  const [importAnalysis, setImportAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);



  // Add yung analyze function

  // Update yung state declarations, add new option for missing refs
 

  // Add helper function to auto-create missing master data
const autoCreateMissingReferences = async (item) => {
  const created = [];

  try {
    const tables = [
      { field: 'AccountGroup', table: 'AccountGroup', codeField: 'AccountGroupCode', nameField: 'AccountGroup', prefix: 'AG', list: accountGroups, setList: setAccountGroups },
      { field: 'SBTradeName', table: 'SBTradeName', codeField: 'SBTradeNameCode', nameField: 'SBTradeName', prefix: 'TN', list: sbTradeNames, setList: setSbTradeNames },
      { field: 'SBTitle', table: 'SBTitle', codeField: 'SBTitleCode', nameField: 'SBTitle', prefix: 'SBT', list: sbTitles, setList: setSbTitles },
      { field: 'SDTitle', table: 'SDTitle', codeField: 'SDTitleCode', nameField: 'SDTitle', prefix: 'SDT', list: sdTitles, setList: setSdTitles },
      { field: 'SDDeliveryAddress', table: 'SDDeliveryAddress', codeField: 'SDDeliveryAddressCode', nameField: 'SDDeliveryAddress', prefix: 'DA', list: sdDeliveryAddresses, setList: setSdDeliveryAddresses },
      { field: 'CollectionProcedure', table: 'CollectionProcedure', codeField: 'CollectionProcedureCode', nameField: 'CollectionProcedure', prefix: 'CP', list: collectionProcedures, setList: setCollectionProcedures },
      { field: 'CounteringPolicy', table: 'CounteringPolicy', codeField: 'CounteringPolicyCode', nameField: 'CounteringPolicy', prefix: 'CPO', list: counteringPolicies, setList: setCounteringPolicies },
      { field: 'VATStatus', table: 'VATStatus', codeField: 'VATStatusCode', nameField: 'VATStatus', prefix: 'VAT', list: vatStatuses, setList: setVatStatuses },
      { field: 'Ventilation', table: 'Ventilation', codeField: 'VentilationCode', nameField: 'Ventilation', prefix: 'VENT', list: ventilations, setList: setVentilations },
      { field: 'NatureOfUpdate', table: 'NatureOfUpdate', codeField: 'NatureOfUpdateCode', nameField: 'NatureOfUpdate', prefix: 'NOU', list: natureOfUpdates, setList: setNatureOfUpdates }
    ];

    for (const config of tables) {
      if (item[config.field]) {
        const inputValue = item[config.field];

        // 1. Check if already a code
        const existsByCode = config.list.find(i => i[config.codeField] === inputValue);
        if (existsByCode) {
          continue;
        }

        // 2. Check if exists by name in local list
        const existsByName = config.list.find(i => 
          i[config.nameField]?.toString().trim().toLowerCase() === inputValue.toString().trim().toLowerCase()
        );

        if (existsByName) {
          item[config.field] = existsByName[config.codeField];
          console.log(`✓ Name exists: "${inputValue}" → Code: "${existsByName[config.codeField]}"`);
          continue;
        }

        // 3. Check database for exact match
        const { data: dbCheck } = await supabase
          .from(config.table)
          .select('*')
          .ilike(config.nameField, inputValue)
          .maybeSingle();

        if (dbCheck) {
          item[config.field] = dbCheck[config.codeField];
          config.setList(prev => {
            const exists = prev.find(i => i[config.codeField] === dbCheck[config.codeField]);
            return exists ? prev : [...prev, dbCheck];
          });
          console.log(`✓ Found in DB: "${inputValue}" → Code: "${dbCheck[config.codeField]}"`);
          continue;
        }

        // 4. ONLY create NEW if NOT exists
        const { data: allRecords } = await supabase
          .from(config.table)
          .select(config.codeField)
          .like(config.codeField, `${config.prefix}-%`);

        const codes = (allRecords || [])
          .map(i => i[config.codeField])
          .filter(code => code && code.startsWith(`${config.prefix}-`))
          .map(code => parseInt(code.split('-')[1]))
          .filter(num => !isNaN(num));

        const maxNumber = codes.length > 0 ? Math.max(...codes) : 0;
        const nextNumber = maxNumber + 1;
        const newCode = `${config.prefix}-${String(nextNumber).padStart(5, '0')}`;

        const { data, error } = await supabase
          .from(config.table)
          .insert([{ 
            [config.codeField]: newCode, 
            [config.nameField]: inputValue 
          }])
          .select()
          .single();

        if (!error && data) {
          config.setList(prev => [...prev, data]);
          created.push(`${config.table}: "${inputValue}" → ${newCode}`);
          item[config.field] = newCode;
          console.log(`✓ CREATED NEW: "${inputValue}" → Code: "${newCode}"`);
        }
      }
    }

  } catch (error) {
    console.error('Error auto-creating references:', error);
  }

  return created;
};

  // Update processImport to use auto-create
 const processImport = async () => {
  try {
    setLoading(true);
    let imported = 0;
    let skipped = 0;
    let autoCreated = 0;

    for (const item of importData) {
      try {
        // Convert names to codes for checking duplicates
        const getCodeFromValue = (value, list, codeField, nameField) => {
          if (!value) return '';
          const byCode = list.find(i => i[codeField] === value);
          if (byCode) return value;
          const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
          return byName ? byName[codeField] : value;
        };

        const accountGroupCode = getCodeFromValue(item.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup');
        const tradeNameCode = getCodeFromValue(item.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName');
        const deliveryAddressCode = getCodeFromValue(item.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress');

        // Check if duplicate exists in database
      // NEW: Check if ANY field value is already used (not combination)
let isDuplicate = false;
let duplicateField = '';

// Check AccountGroup
if (accountGroupCode) {
  const { data: agCheck } = await supabase
    .from('GeneralData_MasterData')
    .select('id')
    .eq('AccountGroup', accountGroupCode)
    .maybeSingle();
  if (agCheck) {
    isDuplicate = true;
    duplicateField = 'AccountGroup';
  }
}

// Check TradeName
if (tradeNameCode && !isDuplicate) {
  const { data: tnCheck } = await supabase
    .from('GeneralData_MasterData')
    .select('id')
    .eq('SBTradeName', tradeNameCode)
    .maybeSingle();
  if (tnCheck) {
    isDuplicate = true;
    duplicateField = 'TradeName';
  }
}

// Check DeliveryAddress
if (deliveryAddressCode && !isDuplicate) {
  const { data: daCheck } = await supabase
    .from('GeneralData_MasterData')
    .select('id')
    .eq('SDDeliveryAddress', deliveryAddressCode)
    .maybeSingle();
  if (daCheck) {
    isDuplicate = true;
    duplicateField = 'DeliveryAddress';
  }
}

// AUTOMATIC: Skip if any duplicate exists
if (isDuplicate) {
  console.log(`⏭️ SKIPPED: ${duplicateField} value already exists`);
  skipped++;
  continue;
}

        // AUTOMATIC: Auto-create missing references
        const createdRefs = await autoCreateMissingReferences(item);
        if (createdRefs.length > 0) {
          autoCreated += createdRefs.length;
        }

        // Clean the data
        const cleanedItem = {};
        Object.keys(item).forEach((key) => {
          const value = item[key];
          if (
            value !== "" &&
            value !== null &&
            value !== undefined &&
            value !== "null" &&
            value !== "NULL"
          ) {
            cleanedItem[key] = value;
          }
        });

        // Remove system fields
        delete cleanedItem.id;
        delete cleanedItem.created_at;
        delete cleanedItem.updated_at;
        delete cleanedItem.created_by;
        delete cleanedItem.updated_by;
        delete cleanedItem.missingFields;
        delete cleanedItem.existingId;

        // Insert new record
        const { error: insertError } = await supabase
          .from("GeneralData_MasterData")
          .insert([cleanedItem]);

        if (insertError) {
          console.error("Error inserting:", insertError);
          console.log("Failed item:", cleanedItem);
          skipped++;
        } else {
          imported++;
        }
      } catch (err) {
        console.error("Error processing item:", err);
        skipped++;
      }
    }

    const message =
      autoCreated > 0
        ? `Import complete! ✅ New: ${imported}, ⏭️ Skipped: ${skipped}, 🆕 Auto-created: ${autoCreated}`
        : `Import complete! ✅ New: ${imported}, ⏭️ Skipped: ${skipped}`;

    showNotification(message, "success");
    setImportModalOpen(false);
    setImportAnalysis(null);
    setImportData([]);
    loadData();
    fetchAllMasterData();
  } catch (error) {
    console.error("Error importing:", error);
    showNotification("Error importing: " + error.message, "error");
  } finally {
    setLoading(false);
  }
};

  // Update yung handleImport to also clean data during parsing
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const rows = text.split("\n").filter((row) => row.trim());
        const headers = rows[0].split(",").map((h) => h.trim());

        const parsedData = [];
        for (let i = 1; i < rows.length; i++) {
          const values = rows[i].match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
          if (!values) continue;

          const item = {};
          headers.forEach((header, idx) => {
            let value = values[idx]
              ? values[idx].replace(/^"|"$/g, "").trim()
              : "";

            // Convert empty strings to null for optional fields
            if (value === "" || value === "null" || value === "NULL") {
              value = null;
            }

            // Handle vat_rate as number
            if (header === "vat_rate" && value) {
              value = parseFloat(value);
            }

            item[header] = value;
          });

          // Remove system fields
          delete item.id;
          delete item.created_at;
          delete item.updated_at;
          delete item.created_by;
          delete item.updated_by;

          parsedData.push(item);
        }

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

  // Update yung analyzeImportData - simpler version
const analyzeImportData = async () => {
  setIsAnalyzing(true);
  try {
    const analysis = {
      total: importData.length,
      new: 0,
      duplicates: 0,
      duplicateItems: [],
      internalDuplicates: [],
    };

    // Check for duplicates WITHIN the import file
    const seenCombinations = new Map();
    
    for (let i = 0; i < importData.length; i++) {
      const item = importData[i];
      const key = `${item.AccountGroup || ''}_${item.SBTradeName || ''}_${item.SDDeliveryAddress || ''}`;
      
      if (seenCombinations.has(key)) {
        analysis.internalDuplicates.push({
          ...item,
          rowNumber: i + 2,
          firstSeenAt: seenCombinations.get(key)
        });
      } else {
        seenCombinations.set(key, i + 2);
      }
    }

    // Check database duplicates only if no internal duplicates
   // Check database duplicates only if no internal duplicates
if (analysis.internalDuplicates.length === 0) {
  for (const item of importData) {
    const getCodeFromValue = (value, list, codeField, nameField) => {
      if (!value) return '';
      const byCode = list.find(i => i[codeField] === value);
      if (byCode) return value;
      const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
      return byName ? byName[codeField] : value;
    };

    const accountGroupCode = getCodeFromValue(item.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup');
    const tradeNameCode = getCodeFromValue(item.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName');
    const deliveryAddressCode = getCodeFromValue(item.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress');

    // NEW: Check if ANY of the values are already used (not combination)
    let isDuplicate = false;
    
    // Check AccountGroup
    if (accountGroupCode) {
      const { data: agCheck } = await supabase
        .from('GeneralData_MasterData')
        .select('id')
        .eq('AccountGroup', accountGroupCode)
        .maybeSingle();
      if (agCheck) isDuplicate = true;
    }

    // Check TradeName
    if (tradeNameCode && !isDuplicate) {
      const { data: tnCheck } = await supabase
        .from('GeneralData_MasterData')
        .select('id')
        .eq('SBTradeName', tradeNameCode)
        .maybeSingle();
      if (tnCheck) isDuplicate = true;
    }

    // Check DeliveryAddress
    if (deliveryAddressCode && !isDuplicate) {
      const { data: daCheck } = await supabase
        .from('GeneralData_MasterData')
        .select('id')
        .eq('SDDeliveryAddress', deliveryAddressCode)
        .maybeSingle();
      if (daCheck) isDuplicate = true;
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
    console.error('Error analyzing data:', error);
    showNotification('Error analyzing data: ' + error.message, 'error');
  } finally {
    setIsAnalyzing(false);
  }
};
const fetchAllMasterData = async () => {
  try {
    const [
      accountGroupsRes,
      sbTradeNamesRes,
      sbTitlesRes,
      sdTitlesRes,
      sdDeliveryAddressesRes,
      collectionProceduresRes,
      counteringPoliciesRes,
      vatStatusesRes,
      ventilationsRes,
      natureOfUpdatesRes
    ] = await Promise.all([
      supabase.from('AccountGroup').select('*').order('AccountGroup', { ascending: true }),
      supabase.from('SBTradeName').select('*').order('SBTradeName', { ascending: true }),
      supabase.from('SBTitle').select('*').order('SBTitle', { ascending: true }),
      supabase.from('SDTitle').select('*').order('SDTitle', { ascending: true }),
      supabase.from('SDDeliveryAddress').select('*').order('SDDeliveryAddress', { ascending: true }),
      supabase.from('CollectionProcedure').select('*').order('CollectionProcedure', { ascending: true }),
      supabase.from('CounteringPolicy').select('*').order('CounteringPolicy', { ascending: true }),
      supabase.from('VATStatus').select('*').order('VATStatus', { ascending: true }),
      supabase.from('Ventilation').select('*').order('Ventilation', { ascending: true }),
      supabase.from('NatureOfUpdate').select('*').order('NatureOfUpdate', { ascending: true })
    ]);

    setAccountGroups(accountGroupsRes.data || []);
    setSbTradeNames(sbTradeNamesRes.data || []);
    setSbTitles(sbTitlesRes.data || []);
    setSdTitles(sdTitlesRes.data || []);
    setSdDeliveryAddresses(sdDeliveryAddressesRes.data || []);
    setCollectionProcedures(collectionProceduresRes.data || []);
    setCounteringPolicies(counteringPoliciesRes.data || []);
    setVatStatuses(vatStatusesRes.data || []);
    setVentilations(ventilationsRes.data || []);
    setNatureOfUpdates(natureOfUpdatesRes.data || []);
  } catch (error) {
    console.error('Error fetching master data:', error);
    showNotification('Error loading master data: ' + error.message, 'error');
  }
};
  // Remove yung validateItemReferences function - hindi na kailangan

const [formData, setFormData] = useState({
  AccountGroup: "",
  SBTradeName: "",
  SBTitle: "",
  SDTitle: "",
  SDDeliveryAddress: "",
  CollectionProcedure: "",
  CounteringPolicy: "",
  VATStatus: "",
  Ventilation: "",
  NatureOfUpdate: "",
});

 useEffect(() => {
  fetchAllMasterData();
  loadData();
}, []);
  useEffect(() => {
    const filtered = data.filter((item) =>
      Object.values(item).some((val) =>
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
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

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };
const getNameFromCode = (code, list, codeField, nameField) => {
  if (!code) return '';
  const item = list.find(i => i[codeField] === code);
  return item ? item[nameField] : code;
};
const handleOpenModal = (item = null) => {
  if (item) {
    setIsEditMode(true);
    setCurrentItem(item);
    // Display names in form (for editing)
    setFormData({
      AccountGroup: getNameFromCode(item.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup'),
      SBTradeName: getNameFromCode(item.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName'),
      SBTitle: getNameFromCode(item.SBTitle, sbTitles, 'SBTitleCode', 'SBTitle'),
      SDTitle: getNameFromCode(item.SDTitle, sdTitles, 'SDTitleCode', 'SDTitle'),
      SDDeliveryAddress: getNameFromCode(item.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress'),
      CollectionProcedure: getNameFromCode(item.CollectionProcedure, collectionProcedures, 'CollectionProcedureCode', 'CollectionProcedure'),
      CounteringPolicy: getNameFromCode(item.CounteringPolicy, counteringPolicies, 'CounteringPolicyCode', 'CounteringPolicy'),
      VATStatus: getNameFromCode(item.VATStatus, vatStatuses, 'VATStatusCode', 'VATStatus'),
      Ventilation: getNameFromCode(item.Ventilation, ventilations, 'VentilationCode', 'Ventilation'),
      NatureOfUpdate: getNameFromCode(item.NatureOfUpdate, natureOfUpdates, 'NatureOfUpdateCode', 'NatureOfUpdate'),
    });
  } else {
    setIsEditMode(false);
    setCurrentItem(null);
    setFormData({
      AccountGroup: "",
      SBTradeName: "",
      SBTitle: "",
      SDTitle: "",
      SDDeliveryAddress: "",
      CollectionProcedure: "",
      CounteringPolicy: "",
      VATStatus: "",
      Ventilation: "",
      NatureOfUpdate: "",
    });
  }
  setIsModalOpen(true);
};

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setCurrentItem(null);
  };

const handleSave = async () => {
  if (!formData.AccountGroup || !formData.SBTradeName || !formData.SDDeliveryAddress) {
    showNotification('Please fill in required fields', 'error');
    return;
  }

  try {
    setLoading(true);

    if (!isEditMode) {
      // ADD MODE - Auto-create missing references
      const itemToProcess = { ...formData };
      await autoCreateMissingReferences(itemToProcess);
      
      const { error } = await supabase
        .from('GeneralData_MasterData')
        .insert([itemToProcess]);

      if (error) {
        if (error.code === '23505') {
          showNotification('Duplicate entry detected!', 'error');
          return;
        }
        throw error;
      }
      showNotification('Record added successfully!');
    } else {
      // EDIT MODE - Update names in master tables (keep codes)
      const masterDataTables = [
        { table: 'AccountGroup', codeField: 'AccountGroupCode', nameField: 'AccountGroup', valueField: 'AccountGroup', name: 'Account Group' },
        { table: 'SBTradeName', codeField: 'SBTradeNameCode', nameField: 'SBTradeName', valueField: 'SBTradename', name: 'Trade Name' },
        { table: 'SBTitle', codeField: 'SBTitleCode', nameField: 'SBTitle', valueField: 'SBTitle', name: 'SB Title' },
        { table: 'SDTitle', codeField: 'SDTitleCode', nameField: 'SDTitle', valueField: 'SDTitle', name: 'SD Title' },
        { table: 'SDDeliveryAddress', codeField: 'SDDeliveryAddressCode', nameField: 'SDDeliveryAddress', valueField: 'SDDeliveryAddress', name: 'Delivery Address' },
        { table: 'CollectionProcedure', codeField: 'CollectionProcedureCode', nameField: 'CollectionProcedure', valueField: 'CollectionProcedure', name: 'Collection Procedure' },
        { table: 'CounteringPolicy', codeField: 'CounteringPolicyCode', nameField: 'CounteringPolicy', valueField: 'CounteringPolicy', name: 'Countering Policy' },
        { table: 'VATStatus', codeField: 'VATStatusCode', nameField: 'VATStatus', valueField: 'VATStatus', name: 'VAT Status' },
        { table: 'Ventilation', codeField: 'VentilationCode', nameField: 'Ventilation', valueField: 'Ventilation', name: 'Ventilation' },
        { table: 'NatureOfUpdate', codeField: 'NatureOfUpdateCode', nameField: 'NatureOfUpdate', valueField: 'NatureOfUpdate', name: 'Nature of Update' }
      ];

      let updatedCount = 0;

      for (const config of masterDataTables) {
        const code = currentItem[config.valueField];
        const newName = formData[config.valueField];

        if (code && newName) {
          const { error: updateError } = await supabase
            .from(config.table)
            .update({ [config.nameField]: newName })
            .eq(config.codeField, code);

          if (!updateError) {
            updatedCount++;
            console.log(`✓ Updated ${config.name}: ${code} → "${newName}"`);
          }
        }
      }
      
      const { error } = await supabase
        .from('GeneralData_MasterData')
        .update(currentItem)
        .eq('id', currentItem.id);

      if (error) throw error;
      
      showNotification(
        updatedCount > 0 
          ? `Record updated! Updated ${updatedCount} master data record(s).`
          : 'Record updated successfully!'
      );
    }

    handleCloseModal();
    loadData();
    fetchAllMasterData();
  } catch (error) {
    console.error('Error saving data:', error);
    showNotification('Error saving data: ' + error.message, 'error');
  } finally {
    setLoading(false);
  }
};

 const handleDelete = async (id) => {
  const recordToDelete = data.find(item => item.id === id);
  if (!recordToDelete) return;

  const result = await Swal.fire({
    title: 'Are you sure you want to delete?',
    html: `
      <div class="text-left">
        <p class="font-semibold mb-3">This will delete:</p>
        <ul class="list-disc pl-5 mb-3 space-y-1">
          <li><strong>Account Group:</strong> ${getNameFromCode(recordToDelete.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup')}</li>
          <li><strong>Trade Name:</strong> ${getNameFromCode(recordToDelete.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName')}</li>
          <li><strong>Delivery Address:</strong> ${getNameFromCode(recordToDelete.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress')}</li>
        </ul>
        <p class="font-semibold mb-2">AND all related master data records:</p>
        <ul class="list-disc pl-5 space-y-1 text-sm text-gray-700">
          <li>SB Title, SD Title</li>
          <li>Collection Procedure, Countering Policy</li>
          <li>VAT Status, Ventilation</li>
          <li>Nature of Update</li>
        </ul>
        <p class="mt-4 text-red-600 font-bold">⚠️ This action cannot be undone!</p>
      </div>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, delete everything!',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    width: '600px'
  });
  
  if (!result.isConfirmed) return;

  try {
    setLoading(true);
    let deletedCount = 0;
    const deletedItems = [];

    // Define all master data tables with their code fields
    const masterDataTables = [
      { table: 'AccountGroup', codeField: 'AccountGroupCode', valueField: 'AccountGroup', name: 'Account Group' },
      { table: 'SBTradeName', codeField: 'SBTradeNameCode', valueField: 'SBTradeName', name: 'Trade Name' },
      { table: 'SBTitle', codeField: 'SBTitleCode', valueField: 'SBTitle', name: 'SB Title' },
      { table: 'SDTitle', codeField: 'SDTitleCode', valueField: 'SDTitle', name: 'SD Title' },
      { table: 'SDDeliveryAddress', codeField: 'SDDeliveryAddressCode', valueField: 'SDDeliveryAddress', name: 'Delivery Address' },
      { table: 'CollectionProcedure', codeField: 'CollectionProcedureCode', valueField: 'CollectionProcedure', name: 'Collection Procedure' },
      { table: 'CounteringPolicy', codeField: 'CounteringPolicyCode', valueField: 'CounteringPolicy', name: 'Countering Policy' },
      { table: 'VATStatus', codeField: 'VATStatusCode', valueField: 'VATStatus', name: 'VAT Status' },
      { table: 'Ventilation', codeField: 'VentilationCode', valueField: 'Ventilation', name: 'Ventilation' },
      { table: 'NatureOfUpdate', codeField: 'NatureOfUpdateCode', valueField: 'NatureOfUpdate', name: 'Nature of Update' }
    ];

    // Delete from master data tables
    for (const config of masterDataTables) {
      const codeValue = recordToDelete[config.valueField];
      
      if (codeValue) {
        try {
          // Check if this code is used by other records
          const { data: otherRecords, error: checkError } = await supabase
            .from('GeneralData_MasterData')
            .select('id')
            .eq(config.valueField, codeValue)
            .neq('id', id);

          if (checkError) {
            console.warn(`Error checking ${config.name}:`, checkError);
            continue;
          }

          // Only delete if no other records are using this code
          if (!otherRecords || otherRecords.length === 0) {
            const { error: deleteError } = await supabase
              .from(config.table)
              .delete()
              .eq(config.codeField, codeValue);

            if (!deleteError) {
              deletedCount++;
              deletedItems.push(config.name);
              console.log(`✓ Deleted ${config.name}: ${codeValue}`);
            } else {
              console.warn(`Failed to delete ${config.name}:`, deleteError.message);
            }
          } else {
            console.log(`⊗ Skipped ${config.name}: ${codeValue} (used by ${otherRecords.length} other record(s))`);
          }
        } catch (err) {
          console.error(`Error processing ${config.name}:`, err);
        }
      }
    }

    // Finally, delete the main record
    const { error: mainDeleteError } = await supabase
      .from('GeneralData_MasterData')
      .delete()
      .eq('id', id);

    if (mainDeleteError) throw mainDeleteError;

    const message = deletedCount > 0
      ? `Record deleted successfully! Also removed ${deletedCount} master data record(s): ${deletedItems.join(', ')}`
      : 'Record deleted successfully!';
    
    showNotification(message);
    loadData();
    fetchAllMasterData(); // Refresh master data lists
  } catch (error) {
    console.error('Error deleting data:', error);
    showNotification('Error deleting data: ' + error.message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleExport = () => {
  if (data.length === 0) {
    showNotification("No data to export", "error");
    return;
  }

  // Map data to use names instead of codes (NO ID or system fields!)
  const exportData = data.map(row => ({
    AccountGroup: getNameFromCode(row.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup'),
    SBTradeName: getNameFromCode(row.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName'),
    SBTitle: getNameFromCode(row.SBTitle, sbTitles, 'SBTitleCode', 'SBTitle'),
    SDTitle: getNameFromCode(row.SDTitle, sdTitles, 'SDTitleCode', 'SDTitle'),
    SDDeliveryAddress: getNameFromCode(row.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress'),
    CollectionProcedure: getNameFromCode(row.CollectionProcedure, collectionProcedures, 'CollectionProcedureCode', 'CollectionProcedure'),
    CounteringPolicy: getNameFromCode(row.CounteringPolicy, counteringPolicies, 'CounteringPolicyCode', 'CounteringPolicy'),
    VATStatus: getNameFromCode(row.VATStatus, vatStatuses, 'VATStatusCode', 'VATStatus'),
    Ventilation: getNameFromCode(row.Ventilation, ventilations, 'VentilationCode', 'Ventilation'),
    NatureOfUpdate: getNameFromCode(row.NatureOfUpdate, natureOfUpdates, 'NatureOfUpdateCode', 'NatureOfUpdate')
  }));

  const headers = Object.keys(exportData[0]).join(',');
  const rows = exportData.map(row =>
    Object.values(row).map(val => `"${val || ''}"`).join(',')
  );
  const csv = [headers, ...rows].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `general_data_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
  showNotification('Data exported successfully!');
};

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            General Data - Combined Master Data
          </h1>
          <p className="text-gray-600">
            Manage all 12 components in one unified table
          </p>
        </div>

        {notification && (
          <div
            className={`mb-4 p-4 rounded-lg flex items-center gap-2 ${
              notification.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            {notification.message}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => handleOpenModal()}
                disabled={loading}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                <Plus size={20} />
                Add New Record
              </button>

              <label
                className={`flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition cursor-pointer ${
                  loading ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <Upload size={20} />
                Import CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImport}
                  className="hidden"
                  disabled={loading}
                />
              </label>

              <button
                onClick={handleExport}
                disabled={data.length === 0 || loading}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={20} />
                Export CSV
              </button>
              <button
  onClick={findUnusedMasterData}
  disabled={loading}
  className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition disabled:opacity-50"
>
  <AlertCircle size={20} />
  Show Unused Master Data
</button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
 <thead className="bg-gray-100 border-b">
  <tr>
    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
      ID
    </th>
    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
      Account Group
    </th>
    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
      Trade Name
    </th>
    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
      Delivery Address
    </th>
    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
      VAT Status
    </th>
    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
      Actions
    </th>
  </tr>
</thead>
<tbody>
  {filteredData.length === 0 ? (
    <tr>
      <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
        {searchTerm
          ? "No records found matching your search."
          : 'No records found. Click "Add New Record" to get started.'}
      </td>
    </tr>
  ) : (
    filteredData.map((item) => (
      <tr key={item.id} className="border-b hover:bg-gray-50 transition">
        <td className="px-4 py-3 text-sm text-gray-600">
          #{item.id}
        </td>
        <td className="px-4 py-3 text-sm text-gray-800">
          {getNameFromCode(item.AccountGroup, accountGroups, 'AccountGroupCode', 'AccountGroup')}
        </td>
        <td className="px-4 py-3 text-sm text-gray-800">
          {getNameFromCode(item.SBTradeName, sbTradeNames, 'SBTradeNameCode', 'SBTradeName')}
        </td>
        <td className="px-4 py-3 text-sm text-gray-800">
          {getNameFromCode(item.SDDeliveryAddress, sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress')}
        </td>
        <td className="px-4 py-3 text-sm">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              getNameFromCode(item.VATStatus, vatStatuses, 'VATStatusCode', 'VATStatus') === "Active"
                ? "bg-green-100 text-green-800"
                : getNameFromCode(item.VATStatus, vatStatuses, 'VATStatusCode', 'VATStatus') === "Inactive"
                ? "bg-gray-100 text-gray-800"
                : ""
            }`}
          >
            {getNameFromCode(item.VATStatus, vatStatuses, 'VATStatusCode', 'VATStatus') || "N/A"}
          </span>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex justify-end gap-2">
            <button
              onClick={() => handleOpenModal(item)}
              disabled={loading}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded transition disabled:opacity-50"
              title="Edit"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              disabled={loading}
              className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
              title="Delete"
            >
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

{isModalOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEditMode ? "Edit Record" : "Add New Record"}
        </h2>
        <button
          onClick={handleCloseModal}
          className="text-gray-500 hover:text-gray-700"
          disabled={loading}
        >
          <X size={24} />
        </button>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Group <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="AccountGroup"
              value={formData.AccountGroup || ''}
              onChange={handleInputChange}
              placeholder="e.g., Corporate"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SB Trade Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="SBTradeName"
              value={formData.SBTradeName || ''}
              onChange={handleInputChange}
              placeholder="e.g., ABC Trading"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SB Title
            </label>
            <input
              type="text"
              name="SBTitle"
              value={formData.SBTitle || ''}
              onChange={handleInputChange}
              placeholder="e.g., Mr."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SD Title
            </label>
            <input
              type="text"
              name="SDTitle"
              value={formData.SDTitle || ''}
              onChange={handleInputChange}
              placeholder="e.g., Company"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* FIX: Delivery Address - single column, short input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Delivery Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="SDDeliveryAddress"
              value={formData.SDDeliveryAddress || ''}
              onChange={handleInputChange}
              placeholder="e.g., Manila Office"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nature of Update
            </label>
            <input
              type="text"
              name="NatureOfUpdate"
              value={formData.NatureOfUpdate || ''}
              onChange={handleInputChange}
              placeholder="e.g., New Entry"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Collection Procedure
            </label>
            <input
              type="text"
              name="CollectionProcedure"
              value={formData.CollectionProcedure || ''}
              onChange={handleInputChange}
              placeholder="e.g., Cash on Delivery"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Countering Policy
            </label>
            <input
              type="text"
              name="CounteringPolicy"
              value={formData.CounteringPolicy || ''}
              onChange={handleInputChange}
              placeholder="e.g., Standard Terms"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              VAT Status
            </label>
            <input
              type="text"
              name="VATStatus"
              value={formData.VATStatus || ''}
              onChange={handleInputChange}
              placeholder="e.g., VAT Registered"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ventilation
            </label>
            <input
              type="text"
              name="Ventilation"
              value={formData.Ventilation || ''}
              onChange={handleInputChange}
              placeholder="e.g., Natural"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <button
            onClick={handleCloseModal}
            disabled={loading}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEditMode ? "Update" : "Add"} Record
          </button>
        </div>
      </div>
    </div>
  </div>
)}  
        {importModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <h2 className="text-2xl font-bold text-gray-800">
                  Import Data
                </h2>
                <button
                  onClick={() => {
                    setImportModalOpen(false);
                    setImportAnalysis(null);
                    setImportData([]);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                  disabled={loading || isAnalyzing}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <p className="text-gray-600 mb-4">
                    Found <strong>{importData.length}</strong> records to import
                  </p>

                  {!importAnalysis ? (
                    <button
                      onClick={analyzeImportData}
                      disabled={isAnalyzing}
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Analyzing data...
                        </>
                      ) : (
                        <>
                          <Search size={20} />
                          Check for Duplicates & Validate Data
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3gap-4">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-green-600">
                            {importAnalysis.new}
                          </div>
                          <div className="text-sm text-green-700">
                            New Records
                          </div>
                        </div>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-yellow-600">
                            {importAnalysis.duplicates}
                          </div>
                          <div className="text-sm text-yellow-700">
                            Duplicates
                          </div>
                        </div>
                    
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-blue-600">
                            {importAnalysis.total}
                          </div>
                          <div className="text-sm text-blue-700">Total</div>
                        </div>
                      </div>
{importAnalysis.internalDuplicates.length > 0 && (
  <>
    <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4">
      <div className="flex items-start gap-2 mb-3">
        <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
        <div>
          <p className="font-bold text-red-800 text-lg">
            🚫 DUPLICATE ENTRIES IN CSV FILE - IMPORT BLOCKED!
          </p>
          <p className="text-sm text-red-700 mt-1">
            Your CSV file contains {importAnalysis.internalDuplicates.length} duplicate record(s). 
            Each combination of Account Group + Trade Name + Delivery Address must be unique.
          </p>
        </div>
      </div>

      <div className="mt-4 max-h-60 overflow-y-auto border-2 border-red-400 rounded">
        <table className="w-full text-sm">
          <thead className="bg-red-100 sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-red-800">Row #</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-red-800">Account Group</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-red-800">Trade Name</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-red-800">Delivery Address</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-red-800">First Seen</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-red-200">
            {importAnalysis.internalDuplicates.map((item, index) => (
              <tr key={index} className="hover:bg-red-50">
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

      <div className="mt-4 p-3 bg-white border border-red-300 rounded">
        <p className="text-sm font-semibold text-red-800 mb-2">⚠️ Action Required:</p>
        <p className="text-sm text-red-700">
          Please fix your CSV file by removing or modifying the duplicate entries listed above, 
          then re-upload the file.
        </p>
      </div>
    </div>
  </>
)}
                      {/* Missing References Section */}
                 

                      {/* Duplicates Section */}
                      {importAnalysis.duplicates > 0 && (
                        <>
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-start gap-2 mb-3">
                              <AlertCircle
                                className="text-yellow-600 flex-shrink-0 mt-0.5"
                                size={20}
                              />
                              <div>
                                <p className="font-medium text-yellow-800">
                                  Duplicate Records Found
                                </p>
                                <p className="text-sm text-yellow-700 mt-1">
                                  The following records already exist in the
                                  database:
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 max-h-60 overflow-y-auto border border-yellow-300 rounded">
                              <table className="w-full text-sm">
                                <thead className="bg-yellow-100 sticky top-0">
                                  <tr>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-yellow-800">
                                      Account Group
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-yellow-800">
                                      Trade Name
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-yellow-800">
                                      Delivery Address
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-yellow-200">
                                  {importAnalysis.duplicateItems.map(
                                    (item, index) => (
                                      <tr
                                        key={index}
                                        className="hover:bg-yellow-50"
                                      >
                                        <td className="px-3 py-2 text-gray-700">
                                          {item.AccountGroup}
                                        </td>
                                        <td className="px-3 py-2 text-gray-700">
                                          {item.SBTradeName}
                                        </td>
                                        <td className="px-3 py-2 text-gray-700">
                                          {item.SDDeliveryAddress}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>

                     
                        </>
                      )}

                      {/* Summary and Action Buttons */}
                 <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
  <p className="font-medium text-blue-800 mb-2">
    📋 Import Summary (Automatic):
  </p>
  <div className="text-sm text-blue-700 space-y-1">
    <p>
      ✅ <strong>{importAnalysis.new}</strong> new record(s) will be imported
    </p>
    <p>
      ⏭️ <strong>{importAnalysis.duplicates}</strong> duplicate(s) will be automatically skipped
    </p>
    <p>
      🆕 Missing master data will be automatically created
    </p>
  </div>
</div>

                      <div className="flex gap-3 pt-4 border-t">
                        <button
                          onClick={() => {
                            setImportAnalysis(null);
                            setImportData([]);
                            setImportModalOpen(false);
                          }}
                          disabled={loading}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                        >
                          Cancel
                        </button>
               <button
  onClick={processImport}
  disabled={loading || importAnalysis.internalDuplicates.length > 0}
  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
>
  {loading ? (
    <>
      <Loader2 className="w-4 h-4 animate-spin" />
      Importing...
    </>
  ) : importAnalysis.internalDuplicates.length > 0 ? (
    <>
      <X size={18} />
      Import Blocked - Fix Duplicates First
    </>
  ) : (
    <>
      <CheckCircle size={18} />
      Proceed with Import
    </>
  )}
</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {showUnusedModal && unusedData && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Unused Master Data
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Reference data that exists but is not used in any MasterList record
          </p>
        </div>
        <button
          onClick={() => setShowUnusedModal(false)}
          className="text-gray-500 hover:text-gray-700"
        >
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
              <p className="font-semibold text-orange-800">
                Found {getTotalUnused()} unused reference data entries
              </p>
              <p className="text-sm text-orange-700 mt-1">
                These exist in reference tables but are not used in any MasterList record.
              </p>
            </div>

            {unusedData.accountGroups.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                  Account Groups ({unusedData.accountGroups.length})
                </div>
                <div className="p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {unusedData.accountGroups.map(item => (
                      <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                        <span className="font-mono text-xs text-gray-500">{item.AccountGroupCode}</span>
                        <p className="font-medium">{item.AccountGroup}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {unusedData.tradeNames.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                  Trade Names ({unusedData.tradeNames.length})
                </div>
                <div className="p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {unusedData.tradeNames.map(item => (
                      <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                        <span className="font-mono text-xs text-gray-500">{item.SBTradeNameCode}</span>
                        <p className="font-medium">{item.SBTradeName}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {unusedData.deliveryAddresses.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                  Delivery Addresses ({unusedData.deliveryAddresses.length})
                </div>
                <div className="p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {unusedData.deliveryAddresses.map(item => (
                      <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                        <span className="font-mono text-xs text-gray-500">{item.SDDeliveryAddressCode}</span>
                        <p className="font-medium">{item.SDDeliveryAddress}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {unusedData.vatStatuses.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                  VAT Statuses ({unusedData.vatStatuses.length})
                </div>
                <div className="p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {unusedData.vatStatuses.map(item => (
                      <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                        <span className="font-mono text-xs text-gray-500">{item.VATStatusCode}</span>
                        <p className="font-medium">{item.VATStatus}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {unusedData.ventilations.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                  Ventilations ({unusedData.ventilations.length})
                </div>
                <div className="p-4 max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {unusedData.ventilations.map(item => (
                      <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                        <span className="font-mono text-xs text-gray-500">{item.VentilationCode}</span>
                        <p className="font-medium">{item.Ventilation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Add similar sections for other unused data categories */}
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
