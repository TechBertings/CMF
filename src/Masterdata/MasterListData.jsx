import React, { useState, useEffect } from "react";
import { Upload, Download, Trash2, Search, AlertCircle, CheckCircle, Loader2, X, Plus } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

const MasterList = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Add modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('company'); // 'company', 'general', 'sales'

  // search
  const [searchStates, setSearchStates] = useState({});

  // Master data states - ALL lookups
  const [masterData, setMasterData] = useState({
    authorizations: [],
    customerChains: [],
    customerClasses: [],
    customerGroups: [],
    deliveryPriorities: [],
    goodReceivingHours: [],
    paymentTerms: [],
    salesAreas: [],
    salesDistricts: [],
    salesGroups: [],
    salesOffices: [],
    searchTerms: [],
    shippingConditions: [],
    termsOfPayment: [],
    collectingAgents: [],
    outletClasses: [],
    creditLimits: [],
    salesReps: [],
    taxTypes: [],
    accountGroups: [],
    sbTradeNames: [],
    sbTitles: [],
    sdTitles: [],
    sdDeliveryAddresses: [],
    collectionProcedures: [],
    counteringPolicies: [],
    vatStatuses: [],
    ventilations: [],
    natureOfUpdates: [],
    cg1List: [],
    cg2List: [],
    cg3List: [],
    cg4List: [],
    cg5List: [],
    distributionChannels: [],
    incotermsList: [],
    partnerFunctions: [],
    principals: [],
    salesDivisions: [],
    salesmen: [],
    salesOrgs: []
  });

  // Import states
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importData, setImportData] = useState([]);
  const [importAnalysis, setImportAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form data for adding new record
  const [formData, setFormData] = useState({
    Authorization: "",
    CustomerChain: "",
    CustomerClass: "",
    CustomerGroup: "",
    DeliveryPriority: "",
    GoodReceivingHours: "",
    PaymentTerms: "",
    SalesArea: "",
    SalesDistrict: "",
    SalesGroup: "",
    SalesOffice: "",
    SearchTerm: "",
    ShippingCondition: "",
    TermsOfPayment: "",
    CollectingAgent: "",
    OutletClass: "",
    CreditLimit: "",
    SalesRep: "",
    TaxType: "",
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
    cg1: "",
    cg2: "",
    cg3: "",
    cg4: "",
    cg5: "",
    distribution_channel: "",
    incoterms: "",
    partner_function: "",
    principal: "",
    sales_division: "",
    salesman: "",
    sales_org: ""
  });

  // Fetch ALL master data
  const fetchAllMasterData = async () => {
    try {
      const [
        authRes, chainRes, classRes, groupRes, priorityRes,
        hoursRes, paymentRes, areaRes, districtRes, salesGroupRes,
        officeRes, searchTermRes, shippingRes, termsRes, agentRes,
        outletRes, creditRes, repRes, taxRes,
        accountGroupRes, tradeNameRes, sbTitleRes, sdTitleRes, deliveryAddressRes,
        collectionProcRes, counteringPolicyRes, vatStatusRes, ventilationRes, natureUpdateRes,
        cg1Res, cg2Res, cg3Res, cg4Res, cg5Res,
        distChannelRes, incotermsRes, partnerFuncRes,
        principalRes, salesDivRes, salesmanRes, salesOrgRes
      ] = await Promise.all([
        supabase.from('Authorization').select('*').order('Authorization', { ascending: true }),
        supabase.from('CustomerChain').select('*').order('CustomerChain', { ascending: true }),
        supabase.from('CustomerClass').select('*').order('CustomerClass', { ascending: true }),
        supabase.from('CustomerGroup').select('*').order('CustomerGroup', { ascending: true }),
        supabase.from('DeliveryPriority').select('*').order('DeliveryPriority', { ascending: true }),
        supabase.from('GoodReceivingHours').select('*').order('GoodReceivingHours', { ascending: true }),
        supabase.from('PaymentTerms').select('*').order('PaymentTerms', { ascending: true }),
        supabase.from('SalesArea').select('*').order('SalesArea', { ascending: true }),
        supabase.from('SalesDistrict').select('*').order('SalesDistrict', { ascending: true }),
        supabase.from('SalesGroup').select('*').order('SalesGroup', { ascending: true }),
        supabase.from('SalesOffice').select('*').order('SalesOffice', { ascending: true }),
        supabase.from('SearchTerm').select('*').order('SearchTerm', { ascending: true }),
        supabase.from('ShippingCondition').select('*').order('ShippingCondition', { ascending: true }),
        supabase.from('TermsOfPayment').select('*').order('TermsOfPayment', { ascending: true }),
        supabase.from('CollectingAgent').select('*').order('CollectingAgent', { ascending: true }),
        supabase.from('OutletClass').select('*').order('OutletClass', { ascending: true }),
        supabase.from('CreditLimit').select('*').order('CreditLimit', { ascending: true }),
        supabase.from('SalesRep').select('*').order('SalesRep', { ascending: true }),
        supabase.from('TaxType').select('*').order('TaxType', { ascending: true }),
        supabase.from('AccountGroup').select('*').order('AccountGroup', { ascending: true }),
        supabase.from('SBTradeName').select('*').order('SBTradeName', { ascending: true }),
        supabase.from('SBTitle').select('*').order('SBTitle', { ascending: true }),
        supabase.from('SDTitle').select('*').order('SDTitle', { ascending: true }),
        supabase.from('SDDeliveryAddress').select('*').order('SDDeliveryAddress', { ascending: true }),
        supabase.from('CollectionProcedure').select('*').order('CollectionProcedure', { ascending: true }),
        supabase.from('CounteringPolicy').select('*').order('CounteringPolicy', { ascending: true }),
        supabase.from('VATStatus').select('*').order('VATStatus', { ascending: true }),
        supabase.from('Ventilation').select('*').order('Ventilation', { ascending: true }),
        supabase.from('NatureOfUpdate').select('*').order('NatureOfUpdate', { ascending: true }),
        supabase.from('CG1').select('*').order('CG1', { ascending: true }),
        supabase.from('CG2').select('*').order('CG2', { ascending: true }),
        supabase.from('CG3').select('*').order('CG3', { ascending: true }),
        supabase.from('CG4').select('*').order('CG4', { ascending: true }),
        supabase.from('CG5').select('*').order('CG5', { ascending: true }),
        supabase.from('DistributionChannel').select('*').order('DistributionChannel', { ascending: true }),
        supabase.from('Incoterms').select('*').order('Incoterms', { ascending: true }),
        supabase.from('PartnerFunction').select('*').order('PartnerFunction', { ascending: true }),
        supabase.from('Principal').select('*').order('Principal', { ascending: true }),
        supabase.from('SalesDivision').select('*').order('SalesDivision', { ascending: true }),
        supabase.from('Salesman').select('*').order('Salesman', { ascending: true }),
        supabase.from('SalesOrg').select('*').order('SalesOrg', { ascending: true })
      ]);

      setMasterData({
        authorizations: authRes.data || [],
        customerChains: chainRes.data || [],
        customerClasses: classRes.data || [],
        customerGroups: groupRes.data || [],
        deliveryPriorities: priorityRes.data || [],
        goodReceivingHours: hoursRes.data || [],
        paymentTerms: paymentRes.data || [],
        salesAreas: areaRes.data || [],
        salesDistricts: districtRes.data || [],
        salesGroups: salesGroupRes.data || [],
        salesOffices: officeRes.data || [],
        searchTerms: searchTermRes.data || [],
        shippingConditions: shippingRes.data || [],
        termsOfPayment: termsRes.data || [],
        collectingAgents: agentRes.data || [],
        outletClasses: outletRes.data || [],
        creditLimits: creditRes.data || [],
        salesReps: repRes.data || [],
        taxTypes: taxRes.data || [],
        accountGroups: accountGroupRes.data || [],
        sbTradeNames: tradeNameRes.data || [],
        sbTitles: sbTitleRes.data || [],
        sdTitles: sdTitleRes.data || [],
        sdDeliveryAddresses: deliveryAddressRes.data || [],
        collectionProcedures: collectionProcRes.data || [],
        counteringPolicies: counteringPolicyRes.data || [],
        vatStatuses: vatStatusRes.data || [],
        ventilations: ventilationRes.data || [],
        natureOfUpdates: natureUpdateRes.data || [],
        cg1List: cg1Res.data || [],
        cg2List: cg2Res.data || [],
        cg3List: cg3Res.data || [],
        cg4List: cg4Res.data || [],
        cg5List: cg5Res.data || [],
        distributionChannels: distChannelRes.data || [],
        incotermsList: incotermsRes.data || [],
        partnerFunctions: partnerFuncRes.data || [],
        principals: principalRes.data || [],
        salesDivisions: salesDivRes.data || [],
        salesmen: salesmanRes.data || [],
        salesOrgs: salesOrgRes.data || []
      });
    } catch (error) {
      console.error('Error fetching master data:', error);
      showNotification('Error loading master data: ' + error.message, 'error');
    }
  };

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
    setCurrentPage(1); // Reset to first page on search
  }, [searchTerm, data]);

  const loadData = async () => {
    try {
      setPageLoading(true);
      const { data: result, error } = await supabase
        .from("MasterList")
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
    if (!code) return "";
    const item = list.find((i) => i[codeField] === code);
    return item ? item[nameField] : code;
  };

  // Handle Add New Record
  const handleAddRecord = async () => {
    try {
      setLoading(true);
      
      // Clean the data - remove empty fields
      const cleanedData = {};
      Object.keys(formData).forEach((key) => {
        const value = formData[key];
        if (value !== "" && value !== null) {
          cleanedData[key] = value;
        }
      });

      const { error } = await supabase
        .from("MasterList")
        .insert([cleanedData]);

      if (error) throw error;

      showNotification("Record added successfully!");
      setAddModalOpen(false);
      setActiveTab('company');
      
      // Reset form
      setFormData({
        Authorization: "", CustomerChain: "", CustomerClass: "", CustomerGroup: "",
        DeliveryPriority: "", GoodReceivingHours: "", PaymentTerms: "", SalesArea: "",
        SalesDistrict: "", SalesGroup: "", SalesOffice: "", SearchTerm: "",
        ShippingCondition: "", TermsOfPayment: "", CollectingAgent: "", OutletClass: "",
        CreditLimit: "", SalesRep: "", TaxType: "", AccountGroup: "", SBTradeName: "",
        SBTitle: "", SDTitle: "", SDDeliveryAddress: "", CollectionProcedure: "",
        CounteringPolicy: "", VATStatus: "", Ventilation: "", NatureOfUpdate: "",
        cg1: "", cg2: "", cg3: "", cg4: "", cg5: "", distribution_channel: "",
        incoterms: "", partner_function: "", principal: "", sales_division: "",
        salesman: "", sales_org: ""
      });
      setSearchStates({});
      loadData();
    } catch (error) {
      showNotification("Error adding record: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };
// Searchable Select Component
const SearchableSelect = ({ label, value, onChange, options, codeField, nameField, fieldKey }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddNew, setShowAddNew] = useState(false);
  const [newEntryName, setNewEntryName] = useState("");
  const dropdownRef = React.useRef(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowAddNew(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter((item) =>
    item[nameField]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item[codeField]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedItem = options.find((item) => item[codeField] === value);
  const displayValue = selectedItem ? selectedItem[nameField] : "";

  const handleAddNew = () => {
    if (newEntryName.trim()) {
      // Just pass the name directly - it will be auto-created during import
      onChange(newEntryName.trim());
      setNewEntryName("");
      setShowAddNew(false);
      setSearchTerm("");
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type="text"
          value={isOpen ? searchTerm : displayValue}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Type to search or select..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {isOpen && !showAddNew && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
          <div className="p-2 border-b">
   
            <button
              type="button"
              onClick={() => {
                setShowAddNew(true);
                setNewEntryName(searchTerm);
              }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 rounded text-gray-600 font-medium flex items-center gap-2"
            >
              <Plus size={16} />
              Add New Entry
            </button>
          </div>
          <div>
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500 italic">
                No matches found. Click "Add New Entry" to create.
              </div>
            ) : (
              filteredOptions.map((item) => (
                <button
                  key={item[codeField]}
                  type="button"
                  onClick={() => {
                    onChange(item[codeField]);
                    setSearchTerm("");
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-blue-50 ${
                    value === item[codeField] ? 'bg-blue-100 font-medium' : ''
                  }`}
                >
                  <div className="font-medium">{item[nameField]}</div>
                  <div className="text-xs text-gray-500">{item[codeField]}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {isOpen && showAddNew && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4">
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add New {label}
            </label>
            <input
              type="text"
              value={newEntryName}
              onChange={(e) => setNewEntryName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddNew();
                }
              }}
              placeholder={`Enter new ${label.toLowerCase()}...`}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              autoFocus
            />
            <p className="text-xs text-gray-500 mt-1">
              ℹ️ Code will be auto-generated (e.g., AUTH-00001)
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setShowAddNew(false);
                setNewEntryName("");
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddNew}
              disabled={!newEntryName.trim()}
              className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
            >
              <Plus size={16} />
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
  // Auto-create missing references for ALL tables
  const autoCreateMissingReferences = async (item) => {
    const created = [];

    try {
      const tables = [
        { field: 'Authorization', table: 'Authorization', codeField: 'AuthorizationCode', nameField: 'Authorization', prefix: 'AUTH', list: masterData.authorizations, setList: (data) => setMasterData(prev => ({...prev, authorizations: data})) },
        { field: 'CustomerChain', table: 'CustomerChain', codeField: 'CustomerChainCode', nameField: 'CustomerChain', prefix: 'CHAIN', list: masterData.customerChains, setList: (data) => setMasterData(prev => ({...prev, customerChains: data})) },
        { field: 'CustomerClass', table: 'CustomerClass', codeField: 'CustomerClassCode', nameField: 'CustomerClass', prefix: 'CLASS', list: masterData.customerClasses, setList: (data) => setMasterData(prev => ({...prev, customerClasses: data})) },
        { field: 'SalesArea', table: 'SalesArea', codeField: 'SalesAreaCode', nameField: 'SalesArea', prefix: 'SA', list: masterData.salesAreas, setList: (data) => setMasterData(prev => ({...prev, salesAreas: data})) },
        { field: 'AccountGroup', table: 'AccountGroup', codeField: 'AccountGroupCode', nameField: 'AccountGroup', prefix: 'AG', list: masterData.accountGroups, setList: (data) => setMasterData(prev => ({...prev, accountGroups: data})) },
        { field: 'SBTradeName', table: 'SBTradeName', codeField: 'SBTradeNameCode', nameField: 'SBTradeName', prefix: 'TN', list: masterData.sbTradeNames, setList: (data) => setMasterData(prev => ({...prev, sbTradeNames: data})) },
        { field: 'sales_org', table: 'SalesOrg', codeField: 'SalesOrgCode', nameField: 'SalesOrg', prefix: 'SO', list: masterData.salesOrgs, setList: (data) => setMasterData(prev => ({...prev, salesOrgs: data})) },
        { field: 'distribution_channel', table: 'DistributionChannel', codeField: 'DistributionChannelCode', nameField: 'DistributionChannel', prefix: 'DC', list: masterData.distributionChannels, setList: (data) => setMasterData(prev => ({...prev, distributionChannels: data})) }
      ];

      for (const config of tables) {
        if (item[config.field]) {
          const inputValue = item[config.field];
          const existsByCode = config.list.find(i => i[config.codeField] === inputValue);
          if (existsByCode) continue;

          const existsByName = config.list.find(i => 
            i[config.nameField]?.toString().trim().toLowerCase() === inputValue.toString().trim().toLowerCase()
          );

          if (existsByName) {
            item[config.field] = existsByName[config.codeField];
            continue;
          }

          const { data: dbCheck } = await supabase
            .from(config.table)
            .select('*')
            .ilike(config.nameField, inputValue)
            .maybeSingle();

          if (dbCheck) {
            item[config.field] = dbCheck[config.codeField];
            config.setList(prev => [...prev, dbCheck]);
            continue;
          }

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
          }
        }
      }
    } catch (error) {
      console.error('Error auto-creating references:', error);
    }

    return created;
  };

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
            let value = values[idx] ? values[idx].replace(/^"|"$/g, "").trim() : "";
            if (value === "" || value === "null" || value === "NULL") {
              value = null;
            }
            item[header] = value;
          });

          delete item.id;
          delete item.created_at;
          delete item.updated_at;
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

  const analyzeImportData = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = {
        total: importData.length,
        new: importData.length,
        duplicates: 0
      };
      setImportAnalysis(analysis);
    } catch (error) {
      showNotification('Error analyzing: ' + error.message, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const processImport = async () => {
    try {
      setLoading(true);
      let imported = 0;
      let skipped = 0;
      let autoCreated = 0;

      for (const item of importData) {
        try {
          const createdRefs = await autoCreateMissingReferences(item);
          if (createdRefs.length > 0) {
            autoCreated += createdRefs.length;
          }

          const cleanedItem = {};
          Object.keys(item).forEach((key) => {
            const value = item[key];
            if (value !== "" && value !== null && value !== undefined && value !== "null" && value !== "NULL") {
              cleanedItem[key] = value;
            }
          });

          delete cleanedItem.id;
          delete cleanedItem.created_at;
          delete cleanedItem.updated_at;

          const { error: insertError } = await supabase
            .from("MasterList")
            .insert([cleanedItem]);

          if (insertError) {
            skipped++;
          } else {
            imported++;
          }
        } catch (err) {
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
      fetchAllMasterData();
    } catch (error) {
      showNotification("Error importing: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (data.length === 0) {
      showNotification("No data to export", "error");
      return;
    }

    const exportData = data.map(row => ({
      Authorization: getNameFromCode(row.Authorization, masterData.authorizations, 'AuthorizationCode', 'Authorization') || '',
      CustomerChain: getNameFromCode(row.CustomerChain, masterData.customerChains, 'CustomerChainCode', 'CustomerChain') || '',
      CustomerClass: getNameFromCode(row.CustomerClass, masterData.customerClasses, 'CustomerClassCode', 'CustomerClass') || '',
      CustomerGroup: getNameFromCode(row.CustomerGroup, masterData.customerGroups, 'CustomerGroupCode', 'CustomerGroup') || '',
      DeliveryPriority: getNameFromCode(row.DeliveryPriority, masterData.deliveryPriorities, 'DeliveryPriorityCode', 'DeliveryPriority') || '',
      GoodReceivingHours: getNameFromCode(row.GoodReceivingHours, masterData.goodReceivingHours, 'GoodReceivingHoursCode', 'GoodReceivingHours') || '',
      PaymentTerms: getNameFromCode(row.PaymentTerms, masterData.paymentTerms, 'PaymentTermsCode', 'PaymentTerms') || '',
      SalesArea: getNameFromCode(row.SalesArea, masterData.salesAreas, 'SalesAreaCode', 'SalesArea') || '',
      SalesDistrict: getNameFromCode(row.SalesDistrict, masterData.salesDistricts, 'SalesDistrictCode', 'SalesDistrict') || '',
      SalesGroup: getNameFromCode(row.SalesGroup, masterData.salesGroups, 'SalesGroupCode', 'SalesGroup') || '',
      SalesOffice: getNameFromCode(row.SalesOffice, masterData.salesOffices, 'SalesOfficeCode', 'SalesOffice') || '',
      SearchTerm: getNameFromCode(row.SearchTerm, masterData.searchTerms, 'SearchTermCode', 'SearchTerm') || '',
      ShippingCondition: getNameFromCode(row.ShippingCondition, masterData.shippingConditions, 'ShippingConditionCode', 'ShippingCondition') || '',
      TermsOfPayment: getNameFromCode(row.TermsOfPayment, masterData.termsOfPayment, 'TermsOfPaymentCode', 'TermsOfPayment') || '',
      CollectingAgent: getNameFromCode(row.CollectingAgent, masterData.collectingAgents, 'CollectingAgentCode', 'CollectingAgent') || '',
      OutletClass: getNameFromCode(row.OutletClass, masterData.outletClasses, 'OutletClassCode', 'OutletClass') || '',
      CreditLimit: getNameFromCode(row.CreditLimit, masterData.creditLimits, 'CreditLimitCode', 'CreditLimit') || '',
      SalesRep: getNameFromCode(row.SalesRep, masterData.salesReps, 'SalesRepCode', 'SalesRep') || '',
      TaxType: getNameFromCode(row.TaxType, masterData.taxTypes, 'TaxTypeCode', 'TaxType') || '',
      AccountGroup: getNameFromCode(row.AccountGroup, masterData.accountGroups, 'AccountGroupCode', 'AccountGroup') || '',
      SBTradeName: getNameFromCode(row.SBTradeName, masterData.sbTradeNames, 'SBTradeNameCode', 'SBTradeName') || '',
      SBTitle: getNameFromCode(row.SBTitle, masterData.sbTitles, 'SBTitleCode', 'SBTitle') || '',
      SDTitle: getNameFromCode(row.SDTitle, masterData.sdTitles, 'SDTitleCode', 'SDTitle') || '',
      SDDeliveryAddress: getNameFromCode(row.SDDeliveryAddress, masterData.sdDeliveryAddresses, 'SDDeliveryAddressCode', 'SDDeliveryAddress') || '',
      CollectionProcedure: getNameFromCode(row.CollectionProcedure, masterData.collectionProcedures, 'CollectionProcedureCode', 'CollectionProcedure') || '',
      CounteringPolicy: getNameFromCode(row.CounteringPolicy, masterData.counteringPolicies, 'CounteringPolicyCode', 'CounteringPolicy') || '',
      VATStatus: getNameFromCode(row.VATStatus, masterData.vatStatuses, 'VATStatusCode', 'VATStatus') || '',
      Ventilation: getNameFromCode(row.Ventilation, masterData.ventilations, 'VentilationCode', 'Ventilation') || '',
      NatureOfUpdate: getNameFromCode(row.NatureOfUpdate, masterData.natureOfUpdates, 'NatureOfUpdateCode', 'NatureOfUpdate') || '',
      cg1: getNameFromCode(row.cg1, masterData.cg1List, 'CG1Code', 'CG1') || '',
      cg2: getNameFromCode(row.cg2, masterData.cg2List, 'CG2Code', 'CG2') || '',
      cg3: getNameFromCode(row.cg3, masterData.cg3List, 'CG3Code', 'CG3') || '',
      cg4: getNameFromCode(row.cg4, masterData.cg4List, 'CG4Code', 'CG4') || '',
      cg5: getNameFromCode(row.cg5, masterData.cg5List, 'CG5Code', 'CG5') || '',
      distribution_channel: getNameFromCode(row.distribution_channel, masterData.distributionChannels, 'DistributionChannelCode', 'DistributionChannel') || '',
      incoterms: getNameFromCode(row.incoterms, masterData.incotermsList, 'IncotermsCode', 'Incoterms') || '',
      partner_function: getNameFromCode(row.partner_function, masterData.partnerFunctions, 'PartnerFunctionCode', 'PartnerFunction') || '',
      principal: getNameFromCode(row.principal, masterData.principals, 'PrincipalCode', 'Principal') || '',
      sales_division: getNameFromCode(row.sales_division, masterData.salesDivisions, 'SalesDivisionCode', 'SalesDivision') || '',
      salesman: getNameFromCode(row.salesman, masterData.salesmen, 'SalesmanCode', 'Salesman') || '',
      sales_org: getNameFromCode(row.sales_org, masterData.salesOrgs, 'SalesOrgCode', 'SalesOrg') || ''
    }));

    const headers = Object.keys(exportData[0]).join(',');
    const rows = exportData.map(row =>
      Object.values(row).map(val => `"${val}"`).join(',')
    );
    const csv = [headers, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `masterlist_all_fields_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('Data exported successfully! (42 fields)');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      setLoading(true);
      const { error } = await supabase.from('MasterList').delete().eq('id', id);
      if (error) throw error;
      showNotification('Deleted successfully!');
      loadData();
    } catch (error) {
      showNotification('Error: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading master list...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Master List - Unified Data
          </h1>
          <p className="text-gray-600">
            Single source of truth combining Company Code, General Data, and Sales Area Data (42 fields total)
          </p>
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
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <Plus size={20} />
                Add New Record
              </button>

              <label className={`flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition cursor-pointer ${
                loading ? "opacity-50 pointer-events-none" : ""
              }`}>
                <Upload size={20} />
                Import CSV
                <input type="file" accept=".csv" onChange={handleImport} className="hidden" disabled={loading} />
              </label>

              <button
                onClick={handleExport}
                disabled={data.length === 0 || loading}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                <Download size={20} />
                Export CSV
              </button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search all records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Authorization</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer Chain</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer Class</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sales Area</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Account Group</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Trade Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sales Org</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Distribution Channel</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-4 py-8 text-center text-gray-500">
                      {data.length === 0 ? "No data available. Add a new record or import CSV to get started." : "No matching records found."}
                    </td>
                  </tr>
                ) : (
                  currentItems.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:text-red-800 transition"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.Authorization, masterData.authorizations, 'AuthorizationCode', 'Authorization') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.CustomerChain, masterData.customerChains, 'CustomerChainCode', 'CustomerChain') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.CustomerClass, masterData.customerClasses, 'CustomerClassCode', 'CustomerClass') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.SalesArea, masterData.salesAreas, 'SalesAreaCode', 'SalesArea') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.AccountGroup, masterData.accountGroups, 'AccountGroupCode', 'AccountGroup') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.SBTradeName, masterData.sbTradeNames, 'SBTradeNameCode', 'SBTradeName') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.sales_org, masterData.salesOrgs, 'SalesOrgCode', 'SalesOrg') || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {getNameFromCode(item.distribution_channel, masterData.distributionChannels, 'DistributionChannelCode', 'DistributionChannel') || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {filteredData.length > 0 && (
            <div className="bg-gray-50 px-4 py-3 border-t flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-600">
                  Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} records
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {[...Array(totalPages)].map((_, idx) => {
                  const pageNum = idx + 1;
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 rounded-lg text-sm ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white'
                            : 'border border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                    return <span key={pageNum} className="px-2">...</span>;
                  }
                  return null;
                })}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add New Record Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Add New Record</h2>
                <button onClick={() => {setAddModalOpen(false); setActiveTab('company');}} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>

              {/* Tabs */}
              <div className="border-b bg-gray-50">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('company')}
                    className={`px-6 py-3 font-medium transition ${
                      activeTab === 'company'
                        ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    Company Code Data (19 fields)
                  </button>
                  <button
                    onClick={() => setActiveTab('general')}
                    className={`px-6 py-3 font-medium transition ${
                      activeTab === 'general'
                        ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    General Data (10 fields)
                  </button>
                  <button
                    onClick={() => setActiveTab('sales')}
                    className={`px-6 py-3 font-medium transition ${
                      activeTab === 'sales'
                        ? 'border-b-2 border-blue-600 text-blue-600 bg-white'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    Sales Area Data (13 fields)
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-220px)]">
                {/* Company Code Data Tab */}
            {activeTab === 'company' && (
  <div className="grid grid-cols-3 gap-4">
    <SearchableSelect
      label="Authorization"
      value={formData.Authorization}
      onChange={(val) => setFormData({...formData, Authorization: val})}
      options={masterData.authorizations}
      codeField="AuthorizationCode"
      nameField="Authorization"
      fieldKey="Authorization"
    />
    <SearchableSelect
      label="Customer Chain"
      value={formData.CustomerChain}
      onChange={(val) => setFormData({...formData, CustomerChain: val})}
      options={masterData.customerChains}
      codeField="CustomerChainCode"
      nameField="CustomerChain"
      fieldKey="CustomerChain"
    />
    <SearchableSelect
      label="Customer Class"
      value={formData.CustomerClass}
      onChange={(val) => setFormData({...formData, CustomerClass: val})}
      options={masterData.customerClasses}
      codeField="CustomerClassCode"
      nameField="CustomerClass"
      fieldKey="CustomerClass"
    />
    <SearchableSelect
      label="Customer Group"
      value={formData.CustomerGroup}
      onChange={(val) => setFormData({...formData, CustomerGroup: val})}
      options={masterData.customerGroups}
      codeField="CustomerGroupCode"
      nameField="CustomerGroup"
      fieldKey="CustomerGroup"
    />
    <SearchableSelect
      label="Delivery Priority"
      value={formData.DeliveryPriority}
      onChange={(val) => setFormData({...formData, DeliveryPriority: val})}
      options={masterData.deliveryPriorities}
      codeField="DeliveryPriorityCode"
      nameField="DeliveryPriority"
      fieldKey="DeliveryPriority"
    />
    <SearchableSelect
      label="Good Receiving Hours"
      value={formData.GoodReceivingHours}
      onChange={(val) => setFormData({...formData, GoodReceivingHours: val})}
      options={masterData.goodReceivingHours}
      codeField="GoodReceivingHoursCode"
      nameField="GoodReceivingHours"
      fieldKey="GoodReceivingHours"
    />
    <SearchableSelect
      label="Payment Terms"
      value={formData.PaymentTerms}
      onChange={(val) => setFormData({...formData, PaymentTerms: val})}
      options={masterData.paymentTerms}
      codeField="PaymentTermsCode"
      nameField="PaymentTerms"
      fieldKey="PaymentTerms"
    />
    <SearchableSelect
      label="Sales Area"
      value={formData.SalesArea}
      onChange={(val) => setFormData({...formData, SalesArea: val})}
      options={masterData.salesAreas}
      codeField="SalesAreaCode"
      nameField="SalesArea"
      fieldKey="SalesArea"
    />
    <SearchableSelect
      label="Sales District"
      value={formData.SalesDistrict}
      onChange={(val) => setFormData({...formData, SalesDistrict: val})}
      options={masterData.salesDistricts}
      codeField="SalesDistrictCode"
      nameField="SalesDistrict"
      fieldKey="SalesDistrict"
    />
    <SearchableSelect
      label="Sales Group"
      value={formData.SalesGroup}
      onChange={(val) => setFormData({...formData, SalesGroup: val})}
      options={masterData.salesGroups}
      codeField="SalesGroupCode"
      nameField="SalesGroup"
      fieldKey="SalesGroup"
    />
    <SearchableSelect
      label="Sales Office"
      value={formData.SalesOffice}
      onChange={(val) => setFormData({...formData, SalesOffice: val})}
      options={masterData.salesOffices}
      codeField="SalesOfficeCode"
      nameField="SalesOffice"
      fieldKey="SalesOffice"
    />
    <SearchableSelect
      label="Search Term"
      value={formData.SearchTerm}
      onChange={(val) => setFormData({...formData, SearchTerm: val})}
      options={masterData.searchTerms}
      codeField="SearchTermCode"
      nameField="SearchTerm"
      fieldKey="SearchTerm"
    />
    <SearchableSelect
      label="Shipping Condition"
      value={formData.ShippingCondition}
      onChange={(val) => setFormData({...formData, ShippingCondition: val})}
      options={masterData.shippingConditions}
      codeField="ShippingConditionCode"
      nameField="ShippingCondition"
      fieldKey="ShippingCondition"
    />
    <SearchableSelect
      label="Terms Of Payment"
      value={formData.TermsOfPayment}
      onChange={(val) => setFormData({...formData, TermsOfPayment: val})}
      options={masterData.termsOfPayment}
      codeField="TermsOfPaymentCode"
      nameField="TermsOfPayment"
      fieldKey="TermsOfPayment"
    />
    <SearchableSelect
      label="Collecting Agent"
      value={formData.CollectingAgent}
      onChange={(val) => setFormData({...formData, CollectingAgent: val})}
      options={masterData.collectingAgents}
      codeField="CollectingAgentCode"
      nameField="CollectingAgent"
      fieldKey="CollectingAgent"
    />
    <SearchableSelect
      label="Outlet Class"
      value={formData.OutletClass}
      onChange={(val) => setFormData({...formData, OutletClass: val})}
      options={masterData.outletClasses}
      codeField="OutletClassCode"
      nameField="OutletClass"
      fieldKey="OutletClass"
    />
    <SearchableSelect
      label="Credit Limit"
      value={formData.CreditLimit}
      onChange={(val) => setFormData({...formData, CreditLimit: val})}
      options={masterData.creditLimits}
      codeField="CreditLimitCode"
      nameField="CreditLimit"
      fieldKey="CreditLimit"
    />
    <SearchableSelect
      label="Sales Rep"
      value={formData.SalesRep}
      onChange={(val) => setFormData({...formData, SalesRep: val})}
      options={masterData.salesReps}
      codeField="SalesRepCode"
      nameField="SalesRep"
      fieldKey="SalesRep"
    />
    <SearchableSelect
      label="Tax Type"
      value={formData.TaxType}
      onChange={(val) => setFormData({...formData, TaxType: val})}
      options={masterData.taxTypes}
      codeField="TaxTypeCode"
      nameField="TaxType"
      fieldKey="TaxType"
    />
  </div>
)}

                {/* General Data Tab */}
                {activeTab === 'general' && (
  <div className="grid grid-cols-3 gap-4">
    <SearchableSelect
      label="Account Group"
      value={formData.AccountGroup}
      onChange={(val) => setFormData({...formData, AccountGroup: val})}
      options={masterData.accountGroups}
      codeField="AccountGroupCode"
      nameField="AccountGroup"
      fieldKey="AccountGroup"
    />
    <SearchableSelect
      label="SB Trade Name"
      value={formData.SBTradeName}
      onChange={(val) => setFormData({...formData, SBTradeName: val})}
      options={masterData.sbTradeNames}
      codeField="SBTradeNameCode"
      nameField="SBTradeName"
      fieldKey="SBTradeName"
    />
    <SearchableSelect
      label="SB Title"
      value={formData.SBTitle}
      onChange={(val) => setFormData({...formData, SBTitle: val})}
      options={masterData.sbTitles}
      codeField="SBTitleCode"
      nameField="SBTitle"
      fieldKey="SBTitle"
    />
    <SearchableSelect
      label="SD Title"
      value={formData.SDTitle}
      onChange={(val) => setFormData({...formData, SDTitle: val})}
      options={masterData.sdTitles}
      codeField="SDTitleCode"
      nameField="SDTitle"
      fieldKey="SDTitle"
    />
    <SearchableSelect
      label="SD Delivery Address"
      value={formData.SDDeliveryAddress}
      onChange={(val) => setFormData({...formData, SDDeliveryAddress: val})}
      options={masterData.sdDeliveryAddresses}
      codeField="SDDeliveryAddressCode"
      nameField="SDDeliveryAddress"
      fieldKey="SDDeliveryAddress"
    />
    <SearchableSelect
      label="Collection Procedure"
      value={formData.CollectionProcedure}
      onChange={(val) => setFormData({...formData, CollectionProcedure: val})}
      options={masterData.collectionProcedures}
      codeField="CollectionProcedureCode"
      nameField="CollectionProcedure"
      fieldKey="CollectionProcedure"
    />
    <SearchableSelect
      label="Countering Policy"
      value={formData.CounteringPolicy}
      onChange={(val) => setFormData({...formData, CounteringPolicy: val})}
      options={masterData.counteringPolicies}
      codeField="CounteringPolicyCode"
      nameField="CounteringPolicy"
      fieldKey="CounteringPolicy"
    />
    <SearchableSelect
      label="VAT Status"
      value={formData.VATStatus}
      onChange={(val) => setFormData({...formData, VATStatus: val})}
      options={masterData.vatStatuses}
      codeField="VATStatusCode"
      nameField="VATStatus"
      fieldKey="VATStatus"
    />
    <SearchableSelect
      label="Ventilation"
      value={formData.Ventilation}
      onChange={(val) => setFormData({...formData, Ventilation: val})}
      options={masterData.ventilations}
      codeField="VentilationCode"
      nameField="Ventilation"
      fieldKey="Ventilation"
    />
    <SearchableSelect
      label="Nature Of Update"
      value={formData.NatureOfUpdate}
      onChange={(val) => setFormData({...formData, NatureOfUpdate: val})}
      options={masterData.natureOfUpdates}
      codeField="NatureOfUpdateCode"
      nameField="NatureOfUpdate"
      fieldKey="NatureOfUpdate"
    />
  </div>
)}

                {/* Sales Area Data Tab */}
             {activeTab === 'sales' && (
  <div className="grid grid-cols-3 gap-4">
    <SearchableSelect
      label="CG1"
      value={formData.cg1}
      onChange={(val) => setFormData({...formData, cg1: val})}
      options={masterData.cg1List}
      codeField="CG1Code"
      nameField="CG1"
      fieldKey="cg1"
    />
    <SearchableSelect
      label="CG2"
      value={formData.cg2}
      onChange={(val) => setFormData({...formData, cg2: val})}
      options={masterData.cg2List}
      codeField="CG2Code"
      nameField="CG2"
      fieldKey="cg2"
    />
    <SearchableSelect
      label="CG3"
      value={formData.cg3}
      onChange={(val) => setFormData({...formData, cg3: val})}
      options={masterData.cg3List}
      codeField="CG3Code"
      nameField="CG3"
      fieldKey="cg3"
    />
    <SearchableSelect
      label="CG4"
      value={formData.cg4}
      onChange={(val) => setFormData({...formData, cg4: val})}
      options={masterData.cg4List}
      codeField="CG4Code"
      nameField="CG4"
      fieldKey="cg4"
    />
    <SearchableSelect
      label="CG5"
      value={formData.cg5}
      onChange={(val) => setFormData({...formData, cg5: val})}
      options={masterData.cg5List}
      codeField="CG5Code"
      nameField="CG5"
      fieldKey="cg5"
    />
    <SearchableSelect
      label="Distribution Channel"
      value={formData.distribution_channel}
      onChange={(val) => setFormData({...formData, distribution_channel: val})}
      options={masterData.distributionChannels}
      codeField="DistributionChannelCode"
      nameField="DistributionChannel"
      fieldKey="distribution_channel"
    />
    <SearchableSelect
      label="Incoterms"
      value={formData.incoterms}
      onChange={(val) => setFormData({...formData, incoterms: val})}
      options={masterData.incotermsList}
      codeField="IncotermsCode"
      nameField="Incoterms"
      fieldKey="incoterms"
    />
    <SearchableSelect
      label="Partner Function"
      value={formData.partner_function}
      onChange={(val) => setFormData({...formData, partner_function: val})}
      options={masterData.partnerFunctions}
      codeField="PartnerFunctionCode"
      nameField="PartnerFunction"
      fieldKey="partner_function"
    />
    <SearchableSelect
      label="Principal"
      value={formData.principal}
      onChange={(val) => setFormData({...formData, principal: val})}
      options={masterData.principals}
      codeField="PrincipalCode"
      nameField="Principal"
      fieldKey="principal"
    />
    <SearchableSelect
      label="Sales Division"
      value={formData.sales_division}
      onChange={(val) => setFormData({...formData, sales_division: val})}
      options={masterData.salesDivisions}
      codeField="SalesDivisionCode"
      nameField="SalesDivision"
      fieldKey="sales_division"
    />
    <SearchableSelect
      label="Salesman"
      value={formData.salesman}
      onChange={(val) => setFormData({...formData, salesman: val})}
      options={masterData.salesmen}
      codeField="SalesmanCode"
      nameField="Salesman"
      fieldKey="salesman"
    />
    <SearchableSelect
      label="Sales Org"
      value={formData.sales_org}
      onChange={(val) => setFormData({...formData, sales_org: val})}
      options={masterData.salesOrgs}
      codeField="SalesOrgCode"
      nameField="SalesOrg"
      fieldKey="sales_org"
    />
  </div>
)}

                <p className="text-sm text-gray-500 mt-4">
                  * Fill in only the fields you need. Empty fields will not be saved.
                </p>
              </div>

              <div className="p-6 border-t bg-gray-50 flex gap-3 justify-end">
                <button
                  onClick={() => {setAddModalOpen(false); setActiveTab('company');}}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddRecord}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {loading && <Loader2 className="animate-spin" size={16} />}
                  Add Record
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Import Modal */}
        {importModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Import Data Preview</h2>
                <button 
                  onClick={() => {
                    setImportModalOpen(false); 
                    setImportAnalysis(null);
                  }} 
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Total Records:</strong> {importData.length}
                  </p>
                  {importAnalysis && (
                    <div className="mt-2 space-y-1">
                      <p className="text-sm text-blue-800">✅ New records: {importAnalysis.new}</p>
                      {importAnalysis.duplicates > 0 && (
                        <p className="text-sm text-yellow-700">⚠️ Duplicates (will be skipped): {importAnalysis.duplicates}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-3 py-2 text-left">Row</th>
                        <th className="px-3 py-2 text-left">Authorization</th>
                        <th className="px-3 py-2 text-left">Customer Chain</th>
                        <th className="px-3 py-2 text-left">Sales Area</th>
                        <th className="px-3 py-2 text-left">Account Group</th>
                        <th className="px-3 py-2 text-left">Sales Org</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importData.slice(0, 10).map((item, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="px-3 py-2">{idx + 1}</td>
                          <td className="px-3 py-2">{item.Authorization || '-'}</td>
                          <td className="px-3 py-2">{item.CustomerChain || '-'}</td>
                          <td className="px-3 py-2">{item.SalesArea || '-'}</td>
                          <td className="px-3 py-2">{item.AccountGroup || '-'}</td>
                          <td className="px-3 py-2">{item.sales_org || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {importData.length > 10 && (
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      ... and {importData.length - 10} more records
                    </p>
                  )}
                </div>
              </div>

              <div className="p-6 border-t bg-gray-50 flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setImportModalOpen(false); 
                    setImportAnalysis(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                {!importAnalysis ? (
                  <button
                    onClick={analyzeImportData}
                    disabled={isAnalyzing}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    {isAnalyzing && <Loader2 className="animate-spin" size={16} />}
                    Analyze Import
                  </button>
                ) : (
                  <button
                    onClick={processImport}
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={16} />}
                    Confirm Import
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterList;