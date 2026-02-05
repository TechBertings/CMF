import React, { useState, useEffect } from "react";
import {Upload,Download,Plus,X,Edit2,Trash2,Search,AlertCircle,CheckCircle,Loader2,} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import Swal from 'sweetalert2';
import Papa from 'papaparse';

const MasterCompanyData = () => {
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
  
  // Master data states
  const [authorizations, setAuthorizations] = useState([]);
  const [customerChains, setCustomerChains] = useState([]);
  const [customerClasses, setCustomerClasses] = useState([]);
  const [customerGroups, setCustomerGroups] = useState([]);
  const [deliveryPriorities, setDeliveryPriorities] = useState([]);
  const [goodReceivingHours, setGoodReceivingHours] = useState([]);
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [salesAreas, setSalesAreas] = useState([]);
  const [salesDistricts, setSalesDistricts] = useState([]);
  const [salesGroups, setSalesGroups] = useState([]);
  const [salesOffices, setSalesOffices] = useState([]);
  const [searchTerms, setSearchTerms] = useState([]);
  const [shippingConditions, setShippingConditions] = useState([]);
  const [termsOfPayment, setTermsOfPayment] = useState([]);
  const [collectingAgents, setCollectingAgents] = useState([]);
  const [outletClasses, setOutletClasses] = useState([]);
  const [creditLimits, setCreditLimits] = useState([]);
  const [salesReps, setSalesReps] = useState([]);
  const [taxTypes, setTaxTypes] = useState([]);

  // Import states
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importData, setImportData] = useState([]);
  const [importAnalysis, setImportAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Form data state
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
  });

  // Fetch all master data
  const fetchAllMasterData = async () => {
    try {
      const [
        authRes, chainRes, classRes, groupRes, priorityRes,
        hoursRes, paymentRes, areaRes, districtRes, salesGroupRes,
        officeRes, searchTermRes, shippingRes, termsRes, agentRes,
        outletRes, creditRes, repRes, taxRes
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
        supabase.from('TaxType').select('*').order('TaxType', { ascending: true })
      ]);

      setAuthorizations(authRes.data || []);
      setCustomerChains(chainRes.data || []);
      setCustomerClasses(classRes.data || []);
      setCustomerGroups(groupRes.data || []);
      setDeliveryPriorities(priorityRes.data || []);
      setGoodReceivingHours(hoursRes.data || []);
      setPaymentTerms(paymentRes.data || []);
      setSalesAreas(areaRes.data || []);
      setSalesDistricts(districtRes.data || []);
      setSalesGroups(salesGroupRes.data || []);
      setSalesOffices(officeRes.data || []);
      setSearchTerms(searchTermRes.data || []);
      setShippingConditions(shippingRes.data || []);
      setTermsOfPayment(termsRes.data || []);
      setCollectingAgents(agentRes.data || []);
      setOutletClasses(outletRes.data || []);
      setCreditLimits(creditRes.data || []);
      setSalesReps(repRes.data || []);
      setTaxTypes(taxRes.data || []);
    } catch (error) {
      console.error('Error fetching master data:', error);
      showNotification('Error loading master data: ' + error.message, 'error');
    }
  };

  // Find unused master data
  const findUnusedMasterData = async () => {
    setLoading(true);
    try {
      const unused = {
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
        taxTypes: []
      };

      const usedCodes = {
        authorizations: new Set(data.map(d => d.Authorization).filter(Boolean)),
        customerChains: new Set(data.map(d => d.CustomerChain).filter(Boolean)),
        customerClasses: new Set(data.map(d => d.CustomerClass).filter(Boolean)),
        customerGroups: new Set(data.map(d => d.CustomerGroup).filter(Boolean)),
        deliveryPriorities: new Set(data.map(d => d.DeliveryPriority).filter(Boolean)),
        goodReceivingHours: new Set(data.map(d => d.GoodReceivingHours).filter(Boolean)),
        paymentTerms: new Set(data.map(d => d.PaymentTerms).filter(Boolean)),
        salesAreas: new Set(data.map(d => d.SalesArea).filter(Boolean)),
        salesDistricts: new Set(data.map(d => d.SalesDistrict).filter(Boolean)),
        salesGroups: new Set(data.map(d => d.SalesGroup).filter(Boolean)),
        salesOffices: new Set(data.map(d => d.SalesOffice).filter(Boolean)),
        searchTerms: new Set(data.map(d => d.SearchTerm).filter(Boolean)),
        shippingConditions: new Set(data.map(d => d.ShippingCondition).filter(Boolean)),
        termsOfPayment: new Set(data.map(d => d.TermsOfPayment).filter(Boolean)),
        collectingAgents: new Set(data.map(d => d.CollectingAgent).filter(Boolean)),
        outletClasses: new Set(data.map(d => d.OutletClass).filter(Boolean)),
        creditLimits: new Set(data.map(d => d.CreditLimit).filter(Boolean)),
        salesReps: new Set(data.map(d => d.SalesRep).filter(Boolean)),
        taxTypes: new Set(data.map(d => d.TaxType).filter(Boolean))
      };

      unused.authorizations = authorizations.filter(item => !usedCodes.authorizations.has(item.AuthorizationCode));
      unused.customerChains = customerChains.filter(item => !usedCodes.customerChains.has(item.CustomerChainCode));
      unused.customerClasses = customerClasses.filter(item => !usedCodes.customerClasses.has(item.CustomerClassCode));
      unused.customerGroups = customerGroups.filter(item => !usedCodes.customerGroups.has(item.CustomerGroupCode));
      unused.deliveryPriorities = deliveryPriorities.filter(item => !usedCodes.deliveryPriorities.has(item.DeliveryPriorityCode));
      unused.goodReceivingHours = goodReceivingHours.filter(item => !usedCodes.goodReceivingHours.has(item.GoodReceivingHoursCode));
      unused.paymentTerms = paymentTerms.filter(item => !usedCodes.paymentTerms.has(item.PaymentTermsCode));
      unused.salesAreas = salesAreas.filter(item => !usedCodes.salesAreas.has(item.SalesAreaCode));
      unused.salesDistricts = salesDistricts.filter(item => !usedCodes.salesDistricts.has(item.SalesDistrictCode));
      unused.salesGroups = salesGroups.filter(item => !usedCodes.salesGroups.has(item.SalesGroupCode));
      unused.salesOffices = salesOffices.filter(item => !usedCodes.salesOffices.has(item.SalesOfficeCode));
      unused.searchTerms = searchTerms.filter(item => !usedCodes.searchTerms.has(item.SearchTermCode));
      unused.shippingConditions = shippingConditions.filter(item => !usedCodes.shippingConditions.has(item.ShippingConditionCode));
      unused.termsOfPayment = termsOfPayment.filter(item => !usedCodes.termsOfPayment.has(item.TermsOfPaymentCode));
      unused.collectingAgents = collectingAgents.filter(item => !usedCodes.collectingAgents.has(item.CollectingAgentCode));
      unused.outletClasses = outletClasses.filter(item => !usedCodes.outletClasses.has(item.OutletClassCode));
      unused.creditLimits = creditLimits.filter(item => !usedCodes.creditLimits.has(item.CreditLimitCode));
      unused.salesReps = salesReps.filter(item => !usedCodes.salesReps.has(item.SalesRepCode));
      unused.taxTypes = taxTypes.filter(item => !usedCodes.taxTypes.has(item.TaxTypeCode));

      setUnusedData(unused);
      setShowUnusedModal(true);
    } catch (error) {
      console.error('Error finding unused data:', error);
      showNotification('Error finding unused data: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getTotalUnused = () => {
    if (!unusedData) return 0;
    return Object.values(unusedData).reduce((sum, arr) => sum + arr.length, 0);
  };

  // Auto-create missing references
  const autoCreateMissingReferences = async (item) => {
    const created = [];
 
    try {
      const tables = [
        { field: 'Authorization', table: 'Authorization', codeField: 'AuthorizationCode', nameField: 'Authorization', prefix: 'AUTH', list: authorizations, setList: setAuthorizations },
        { field: 'CustomerChain', table: 'CustomerChain', codeField: 'CustomerChainCode', nameField: 'CustomerChain', prefix: 'CHAIN', list: customerChains, setList: setCustomerChains },
        { field: 'CustomerClass', table: 'CustomerClass', codeField: 'CustomerClassCode', nameField: 'CustomerClass', prefix: 'CLASS', list: customerClasses, setList: setCustomerClasses },
        { field: 'CustomerGroup', table: 'CustomerGroup', codeField: 'CustomerGroupCode', nameField: 'CustomerGroup', prefix: 'CGRP', list: customerGroups, setList: setCustomerGroups },
        { field: 'DeliveryPriority', table: 'DeliveryPriority', codeField: 'DeliveryPriorityCode', nameField: 'DeliveryPriority', prefix: 'DPRI', list: deliveryPriorities, setList: setDeliveryPriorities },
        { field: 'GoodReceivingHours', table: 'GoodReceivingHours', codeField: 'GoodReceivingHoursCode', nameField: 'GoodReceivingHours', prefix: 'GRH', list: goodReceivingHours, setList: setGoodReceivingHours },
        { field: 'PaymentTerms', table: 'PaymentTerms', codeField: 'PaymentTermsCode', nameField: 'PaymentTerms', prefix: 'PYMT', list: paymentTerms, setList: setPaymentTerms },
        { field: 'SalesArea', table: 'SalesArea', codeField: 'SalesAreaCode', nameField: 'SalesArea', prefix: 'SAREA', list: salesAreas, setList: setSalesAreas },
        { field: 'SalesDistrict', table: 'SalesDistrict', codeField: 'SalesDistrictCode', nameField: 'SalesDistrict', prefix: 'SDIST', list: salesDistricts, setList: setSalesDistricts },
        { field: 'SalesGroup', table: 'SalesGroup', codeField: 'SalesGroupCode', nameField: 'SalesGroup', prefix: 'SGRP', list: salesGroups, setList: setSalesGroups },
        { field: 'SalesOffice', table: 'SalesOffice', codeField: 'SalesOfficeCode', nameField: 'SalesOffice', prefix: 'SOFF', list: salesOffices, setList: setSalesOffices },
        { field: 'SearchTerm', table: 'SearchTerm', codeField: 'SearchTermCode', nameField: 'SearchTerm', prefix: 'SRCH', list: searchTerms, setList: setSearchTerms },
        { field: 'ShippingCondition', table: 'ShippingCondition', codeField: 'ShippingConditionCode', nameField: 'ShippingCondition', prefix: 'SHIP', list: shippingConditions, setList: setShippingConditions },
        { field: 'TermsOfPayment', table: 'TermsOfPayment', codeField: 'TermsOfPaymentCode', nameField: 'TermsOfPayment', prefix: 'TERN', list: termsOfPayment, setList: setTermsOfPayment },
        { field: 'CollectingAgent', table: 'CollectingAgent', codeField: 'CollectingAgentCode', nameField: 'CollectingAgent', prefix: 'CAGT', list: collectingAgents, setList: setCollectingAgents },
        { field: 'OutletClass', table: 'OutletClass', codeField: 'OutletClassCode', nameField: 'OutletClass', prefix: 'OUTCL', list: outletClasses, setList: setOutletClasses },
        { field: 'CreditLimit', table: 'CreditLimit', codeField: 'CreditLimitCode', nameField: 'CreditLimit', prefix: 'CRED', list: creditLimits, setList: setCreditLimits },
        { field: 'SalesRep', table: 'SalesRep', codeField: 'SalesRepCode', nameField: 'SalesRep', prefix: 'SREP', list: salesReps, setList: setSalesReps },
        { field: 'TaxType', table: 'TaxType', codeField: 'TaxTypeCode', nameField: 'TaxType', prefix: 'TAX', list: taxTypes, setList: setTaxTypes }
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
            console.log(`✓ Name exists: "${inputValue}" → Code: "${existsByName[config.codeField]}"`);
            continue;
          }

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

  // Process import
  const processImport = async () => {
    try {
      setLoading(true);
      let imported = 0;
      let skipped = 0;
      let autoCreated = 0;

      for (const item of importData) {
        try {
          const getCodeFromValue = (value, list, codeField, nameField) => {
            if (!value) return '';
            const byCode = list.find(i => i[codeField] === value);
            if (byCode) return value;
            const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
            return byName ? byName[codeField] : value;
          };

          // Check for duplicates (you can customize this logic based on your unique constraints)
          const authCode = getCodeFromValue(item.Authorization, authorizations, 'AuthorizationCode', 'Authorization');
          
          let isDuplicate = false;
          if (authCode) {
            const { data: dupCheck } = await supabase
              .from('CompanyCodeData_MasterData')
              .select('id')
              .eq('Authorization', authCode)
              .maybeSingle();
            if (dupCheck) {
              isDuplicate = true;
            }
          }

          if (isDuplicate) {
            console.log(`⏭️ SKIPPED: Duplicate entry`);
            skipped++;
            continue;
          }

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

          const { error: insertError } = await supabase
            .from("CompanyCodeData_MasterData")
            .insert([cleanedItem]);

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
      fetchAllMasterData();
    } catch (error) {
      console.error("Error importing:", error);
      showNotification("Error importing: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

 // Handle import file using Papa Parse
  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        
        // Use Papa Parse for robust CSV parsing
        const result = Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim(),
          transform: (value) => {
            value = value.trim();
            return (value === "" || value === "null" || value === "NULL") ? null : value;
          }
        });

        if (result.errors.length > 0) {
          console.warn("CSV parsing warnings:", result.errors);
        }

        const parsedData = result.data.map(item => {
          const cleaned = { ...item };
          delete cleaned.id;
          delete cleaned.created_at;
          return cleaned;
        });

        console.log("✅ Parsed CSV data:", parsedData);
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


  // Analyze import data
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

    const seenCombinations = new Map();
    
    for (let i = 0; i < importData.length; i++) {
      const item = importData[i];
      
      // Create unique key from multiple fields (not just Authorization)
      const key = `${item.Authorization || ''}-${item.CustomerChain || ''}-${item.CustomerGroup || ''}-${item.SalesArea || ''}-${item.SalesRep || ''}`;
      
      // Skip empty rows (all fields empty)
      const hasData = Object.values(item).some(val => val !== null && val !== '');
      if (!hasData) continue;
      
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

    if (analysis.internalDuplicates.length === 0) {
      for (const item of importData) {
        const getCodeFromValue = (value, list, codeField, nameField) => {
          if (!value) return '';
          const byCode = list.find(i => i[codeField] === value);
          if (byCode) return value;
          const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
          return byName ? byName[codeField] : value;
        };

        const authCode = getCodeFromValue(item.Authorization, authorizations, 'AuthorizationCode', 'Authorization');

        let isDuplicate = false;
        
        if (authCode) {
          const { data: dupCheck } = await supabase
            .from('CompanyCodeData_MasterData')
            .select('id')
            .eq('Authorization', authCode)
            .maybeSingle();
          if (dupCheck) isDuplicate = true;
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
        .from("CompanyCodeData_MasterData")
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
      setFormData({
        Authorization: getNameFromCode(item.Authorization, authorizations, 'AuthorizationCode', 'Authorization'),
        CustomerChain: getNameFromCode(item.CustomerChain, customerChains, 'CustomerChainCode', 'CustomerChain'),
        CustomerClass: getNameFromCode(item.CustomerClass, customerClasses, 'CustomerClassCode', 'CustomerClass'),
        CustomerGroup: getNameFromCode(item.CustomerGroup, customerGroups, 'CustomerGroupCode', 'CustomerGroup'),
        DeliveryPriority: getNameFromCode(item.DeliveryPriority, deliveryPriorities, 'DeliveryPriorityCode', 'DeliveryPriority'),
        GoodReceivingHours: getNameFromCode(item.GoodReceivingHours, goodReceivingHours, 'GoodReceivingHoursCode', 'GoodReceivingHours'),
        PaymentTerms: getNameFromCode(item.PaymentTerms, paymentTerms, 'PaymentTermsCode', 'PaymentTerms'),
        SalesArea: getNameFromCode(item.SalesArea, salesAreas, 'SalesAreaCode', 'SalesArea'),
        SalesDistrict: getNameFromCode(item.SalesDistrict, salesDistricts, 'SalesDistrictCode', 'SalesDistrict'),
        SalesGroup: getNameFromCode(item.SalesGroup, salesGroups, 'SalesGroupCode', 'SalesGroup'),
        SalesOffice: getNameFromCode(item.SalesOffice, salesOffices, 'SalesOfficeCode', 'SalesOffice'),
        SearchTerm: getNameFromCode(item.SearchTerm, searchTerms, 'SearchTermCode', 'SearchTerm'),
        ShippingCondition: getNameFromCode(item.ShippingCondition, shippingConditions, 'ShippingConditionCode', 'ShippingCondition'),
        TermsOfPayment: getNameFromCode(item.TermsOfPayment, termsOfPayment, 'TermsOfPaymentCode', 'TermsOfPayment'),
        CollectingAgent: getNameFromCode(item.CollectingAgent, collectingAgents, 'CollectingAgentCode', 'CollectingAgent'),
        OutletClass: getNameFromCode(item.OutletClass, outletClasses, 'OutletClassCode', 'OutletClass'),
        CreditLimit: getNameFromCode(item.CreditLimit, creditLimits, 'CreditLimitCode', 'CreditLimit'),
        SalesRep: getNameFromCode(item.SalesRep, salesReps, 'SalesRepCode', 'SalesRep'),
        TaxType: getNameFromCode(item.TaxType, taxTypes, 'TaxTypeCode', 'TaxType'),
      });
    } else {
      setIsEditMode(false);
      setCurrentItem(null);
      setFormData({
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
    if (!formData.Authorization) {
      showNotification('Please fill in Authorization field', 'error');
      return;
    }

    try {
      setLoading(true);

      if (!isEditMode) {
        const itemToProcess = { ...formData };
        await autoCreateMissingReferences(itemToProcess);
        
        const { error } = await supabase
          .from('CompanyCodeData_MasterData')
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
        const masterDataTables = [
          { table: 'Authorization', codeField: 'AuthorizationCode', nameField: 'Authorization', valueField: 'Authorization', name: 'Authorization' },
          { table: 'CustomerChain', codeField: 'CustomerChainCode', nameField: 'CustomerChain', valueField: 'CustomerChain', name: 'Customer Chain' },
          { table: 'CustomerClass', codeField: 'CustomerClassCode', nameField: 'CustomerClass', valueField: 'CustomerClass', name: 'Customer Class' },
          { table: 'CustomerGroup', codeField: 'CustomerGroupCode', nameField: 'CustomerGroup', valueField: 'CustomerGroup', name: 'Customer Group' },
          { table: 'SalesArea', codeField: 'SalesAreaCode', nameField: 'SalesArea', valueField: 'SalesArea', name: 'Sales Area' }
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
          .from('CompanyCodeData_MasterData')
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

  // COUNT affected records
  let affectedRecordsCount = 0;
  const masterDataTables = [
    { table: 'Authorization', codeField: 'AuthorizationCode', valueField: 'Authorization', name: 'Authorization' },
    { table: 'CustomerChain', codeField: 'CustomerChainCode', valueField: 'CustomerChain', name: 'Customer Chain' },
    { table: 'CustomerClass', codeField: 'CustomerClassCode', valueField: 'CustomerClass', name: 'Customer Class' },
    { table: 'CustomerGroup', codeField: 'CustomerGroupCode', valueField: 'CustomerGroup', name: 'Customer Group' },
    { table: 'DeliverPriority', codeField: 'DeliverPriorityCode', valueField: 'DeliverPriority', name: 'Deliver Priority' },
    { table: 'GoodReceivingHours', codeField: 'GoodReceivingHoursCode', valueField: 'GoodReceivingHours', name: 'Good Receiving Hours' },
    { table: 'PaymentTerms', codeField: 'PaymentTermsCode', valueField: 'PaymentTerms', name: 'Payment Terms' },
    { table: 'SalesArea', codeField: 'SalesAreaCode', valueField: 'SalesArea', name: 'Sales Area' },
    { table: 'SalesDistrict', codeField: 'SalesDistrictCode', valueField: 'SalesDistrict', name: 'Sales District' },
    { table: 'SalesGroup', codeField: 'SalesGroupCode', valueField: 'SalesGroup', name: 'Sales Group' },
    { table: 'SalesOffice', codeField: 'SalesOfficeCode', valueField: 'SalesOffice', name: 'Sales Office' },
    { table: 'SearchTerm', codeField: 'SearchTermCode', valueField: 'SearchTerm', name: 'Search Term' },
    { table: 'ShippingCondition', codeField: 'ShippingConditionCode', valueField: 'ShippingCondition', name: 'Shipping Condition' },
    { table: 'TermsOfPayment', codeField: 'TermsOfPaymentCode', valueField: 'TermsOfPayment', name: 'Terms of Payment' },
    { table: 'CollectingAgent', codeField: 'CollectingAgentCode', valueField: 'CollectingAgent', name: 'Collecting Agent' },
    { table: 'OutletClass', codeField: 'OutletClassCode', valueField: 'OutletClass', name: 'Outlet Class' },
    { table: 'CreditLimit', codeField: 'CreditLimitCode', valueField: 'CreditLimit', name: 'Credit Limit' },
    { table: 'SalesRep', codeField: 'SalesRepCode', valueField: 'SalesRep', name: 'Sales Rep' },
    { table: 'TaxType', codeField: 'TaxTypeCode', valueField: 'TaxType', name: 'Tax Type' }
  ];

  for (const config of masterDataTables) {
    const codeValue = recordToDelete[config.valueField];
    if (codeValue) {
      const { data: otherRecords } = await supabase
        .from('CompanyCodeData_MasterData')
        .select('id')
        .eq(config.valueField, codeValue)
        .neq('id', id);
      
      if (otherRecords) {
        affectedRecordsCount += otherRecords.length;
      }
    }
  }

  const result = await Swal.fire({
    title: '🔥 CASCADE DELETE WARNING!',
    html: `
      <div class="text-left">
        <p class="font-semibold mb-3 text-red-600">⚠️ THIS WILL DELETE:</p>
        <p class="text-lg font-bold text-gray-800 mb-3">
          Authorization: ${getNameFromCode(recordToDelete.Authorization, authorizations, 'AuthorizationCode', 'Authorization')}
        </p>
        
        ${affectedRecordsCount > 0 ? `
          <div class="bg-red-50 border-2 border-red-500 rounded p-3 mb-3">
            <p class="font-bold text-red-800 text-lg">💥 CASCADE EFFECT!</p>
            <p class="text-red-700 mt-1">
              This will also delete <strong>${affectedRecordsCount}</strong> other record(s) 
              that are using the same master data codes!
            </p>
          </div>
        ` : ''}
        
        <p class="font-semibold mb-2 text-red-600">AND delete from ALL master data tables:</p>
        <ul class="list-disc pl-5 space-y-1 text-sm text-gray-700">
          <li>Customer Chain, Class, Group</li>
          <li>Sales Area, District, Group, Office</li>
          <li>Payment Terms, Shipping Conditions</li>
          <li>And 10+ more tables...</li>
        </ul>
        <p class="mt-4 text-red-600 font-bold text-xl">⚠️ THIS ACTION CANNOT BE UNDONE!</p>
      </div>
    `,
    icon: 'error',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: `Yes, DELETE EVERYTHING! (${1 + affectedRecordsCount} total)`,
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    width: '650px'
  });
  
  if (!result.isConfirmed) return;

  try {
    setLoading(true);
    let deletedMasterDataCount = 0;
    let deletedRelatedRecordsCount = 0;
    const deletedItems = [];

    // STEP 1: CASCADE DELETE - Delete ALL related records
    for (const config of masterDataTables) {
      const codeValue = recordToDelete[config.valueField];
      
      if (codeValue) {
        try {
          // Find ALL records using this code
          const { data: relatedRecords } = await supabase
            .from('CompanyCodeData_MasterData')
            .select('id')
            .eq(config.valueField, codeValue);

          if (relatedRecords && relatedRecords.length > 0) {
            // DELETE ALL
            const { error: deleteRelatedError } = await supabase
              .from('CompanyCodeData_MasterData')
              .delete()
              .eq(config.valueField, codeValue);

            if (!deleteRelatedError) {
              deletedRelatedRecordsCount += relatedRecords.length;
              console.log(`💥 CASCADE: Deleted ${relatedRecords.length} record(s) using ${config.name}: ${codeValue}`);
            }
          }

          // STEP 2: Delete from master data table
          const { error: deleteMasterError } = await supabase
            .from(config.table)
            .delete()
            .eq(config.codeField, codeValue);

          if (!deleteMasterError) {
            deletedMasterDataCount++;
            deletedItems.push(config.name);
            console.log(`✓ Deleted ${config.name}: ${codeValue}`);
          }
        } catch (err) {
          console.error(`Error processing ${config.name}:`, err);
        }
      }
    }

    const message = `🔥 CASCADE DELETE COMPLETE!
      • Deleted ${deletedRelatedRecordsCount} CompanyCodeData record(s)
      • Deleted ${deletedMasterDataCount} master data record(s): ${deletedItems.join(', ')}`;
    
    showNotification(message, 'success');
    loadData();
    fetchAllMasterData();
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

    const exportData = data.map(row => ({
      Authorization: getNameFromCode(row.Authorization, authorizations, 'AuthorizationCode', 'Authorization'),
      CustomerChain: getNameFromCode(row.CustomerChain, customerChains, 'CustomerChainCode', 'CustomerChain'),
      CustomerClass: getNameFromCode(row.CustomerClass, customerClasses, 'CustomerClassCode', 'CustomerClass'),
      CustomerGroup: getNameFromCode(row.CustomerGroup, customerGroups, 'CustomerGroupCode', 'CustomerGroup'),
      DeliveryPriority: getNameFromCode(row.DeliveryPriority, deliveryPriorities, 'DeliveyPriorityCode', 'DeliveryPriority'),
      GoodReceivingHours: getNameFromCode(row.GoodReceivingHours, goodReceivingHours, 'GoodReceivingHoursCode', 'GoodReceivingHours'),
      PaymentTerms: getNameFromCode(row.PaymentTerms, paymentTerms, 'PaymentTermsCode', 'PaymentTerms'),
      SalesArea: getNameFromCode(row.SalesArea, salesAreas, 'SalesAreaCode', 'SalesArea'),
      SalesDistrict: getNameFromCode(row.SalesDistrict, salesDistricts, 'SalesDistrictCode', 'SalesDistrict'),
      SalesGroup: getNameFromCode(row.SalesGroup, salesGroups, 'SalesGroupCode', 'SalesGroup'),
      SalesOffice: getNameFromCode(row.SalesOffice, salesOffices, 'SalesOfficeCode', 'SalesOffice'),
     // SearchTerm: getNameFromCode(row.SearchTerm, searchTerms, 'SearchTermCode', 'SearchTerm'),
      ShippingCondition: getNameFromCode(row.ShippingCondition, shippingConditions, 'ShippingConditionCode', 'ShippingCondition'),
      TermsOfPayment: getNameFromCode(row.TermsOfPayment, termsOfPayment, 'TermsOfPaymentCode', 'TermsOfPayment'),
      CollectingAgent: getNameFromCode(row.CollectingAgent, collectingAgents, 'CollectingAgentCode', 'CollectingAgent'),
      OutletClass: getNameFromCode(row.OutletClass, outletClasses, 'OutletClassCode', 'OutletClass'),
      CreditLimit: getNameFromCode(row.CreditLimit, creditLimits, 'CreditLimitCode', 'CreditLimit'),
      SalesRep: getNameFromCode(row.SalesRep, salesReps, 'SalesRepCode', 'SalesRep'),
      TaxType: getNameFromCode(row.TaxType, taxTypes, 'TaxTypeCode', 'TaxType')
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
    a.download = `company_code_data_${new Date().toISOString().split('T')[0]}.csv`;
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
            Company Code Data - Master Data
          </h1>
          <p className="text-gray-600">
            Manage company code components and their reference data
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
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Authorization</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Customer Chain</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sales Area</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Payment Terms</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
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
                      <td className="px-4 py-3 text-sm text-gray-600">#{item.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {getNameFromCode(item.Authorization, authorizations, 'AuthorizationCode', 'Authorization')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {getNameFromCode(item.CustomerChain, customerChains, 'CustomerChainCode', 'CustomerChain')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {getNameFromCode(item.SalesArea, salesAreas, 'SalesAreaCode', 'SalesArea')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {getNameFromCode(item.PaymentTerms, paymentTerms, 'PaymentTermsCode', 'PaymentTerms')}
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

        {/* Add/Edit Modal */}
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
        Authorization
        {/*<span className="text-red-500">*</span>*/}
      </label>
      <input
        type="text"
        name="Authorization"
        value={formData.Authorization || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Customer Chain
      </label>
      <input
        type="text"
        name="CustomerChain"
        value={formData.CustomerChain || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Customer Class
      </label>
      <input
        type="text"
        name="CustomerClass"
        value={formData.CustomerClass || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Customer Group
      </label>
      <input
        type="text"
        name="CustomerGroup"
        value={formData.CustomerGroup || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Deliver Priority
      </label>
      <input
        type="text"
        name="DeliveryPriority"
        value={formData.DeliveryPriority || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Good Receiving Hours
      </label>
      <input
        type="text"
        name="GoodReceivingHours"
        value={formData.GoodReceivingHours || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Payment Terms
      </label>
      <input
        type="text"
        name="PaymentTerms"
        value={formData.PaymentTerms || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sales Area
      </label>
      <input
        type="text"
        name="SalesArea"
        value={formData.SalesArea || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sales District
      </label>
      <input
        type="text"
        name="SalesDistrict"
        value={formData.SalesDistrict || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sales Group
      </label>
      <input
        type="text"
        name="SalesGroup"
        value={formData.SalesGroup || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sales Office
      </label>
      <input
        type="text"
        name="SalesOffice"
        value={formData.SalesOffice || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>
{/* 
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Search Term
      </label>
      <input
        type="text"
        name="SearchTerm"
        value={formData.SearchTerm || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>
*/}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Shipping Condition
      </label>
      <input
        type="text"
        name="ShippingCondition"
        value={formData.ShippingCondition || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Terms Of Payment
      </label>
      <input
        type="text"
        name="TermsOfPayment"
        value={formData.TernsOfPayment || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Collecting Agent
      </label>
      <input
        type="text"
        name="CollectingAgent"
        value={formData.CollectingAgent || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Outlet Class
      </label>
      <input
        type="text"
        name="OutletClass"
        value={formData.OutletClass || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Credit Limit
      </label>
      <input
        type="text"
        name="CreditLimit"
        value={formData.CreditLimit || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Sales Rep
      </label>
      <input
        type="text"
        name="SalesRep"
        value={formData.SalesRep || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Tax Type
      </label>
      <input
        type="text"
        name="TaxType"
        value={formData.TaxType || ''}
        onChange={handleInputChange}
        placeholder=""
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>
  </div>

  {/* BUTTONS */}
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

        {/* Import Modal */}
        {importModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <h2 className="text-2xl font-bold text-gray-800">Import Data</h2>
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
                              <p className="font-bold text-red-800 text-lg">
                                🚫 DUPLICATE ENTRIES IN CSV FILE - IMPORT BLOCKED!
                              </p>
                              <p className="text-sm text-red-700 mt-1">
                                Your CSV file contains {importAnalysis.internalDuplicates.length} duplicate record(s).
                              </p>
                            </div>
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

        {/* Unused Master Data Modal */}
        {showUnusedModal && unusedData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Unused Master Data</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Reference data that exists but is not used in any CompanyCodeData record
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
                    <p className="text-gray-600 mt-2">Every reference data entry has at least one CompanyCodeData record.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <p className="font-semibold text-orange-800">
                        Found {getTotalUnused()} unused reference data entries
                      </p>
                      <p className="text-sm text-orange-700 mt-1">
                        These exist in reference tables but are not used in any CompanyCodeData record.
                      </p>
                    </div>

                    {Object.entries(unusedData).map(([key, items]) => {
                      if (items.length === 0) return null;
                      const titles = {
                        authorizations: 'Authorizations',
                        customerChains: 'Customer Chains',
                        customerClasses: 'Customer Classes',
                        customerGroups: 'Customer Groups',
                        deliveryPriorities: 'Deliver Priorities',
                        goodReceivingHours: 'Good Receiving Hours',
                        paymentTerms: 'Payment Terms',
                        salesAreas: 'Sales Areas',
                        salesDistricts: 'Sales Districts',
                        salesGroups: 'Sales Groups',
                        salesOffices: 'Sales Offices',
                        searchTerms: 'Search Terms',
                        shippingConditions: 'Shipping Conditions',
                        termsOfPayment: 'Terms of Payment',
                        collectingAgents: 'Collecting Agents',
                        outletClasses: 'Outlet Classes',
                        creditLimits: 'Credit Limits',
                        salesReps: 'Sales Reps',
                        taxTypes: 'Tax Types'
                      };

                      return (
                        <div key={key} className="border rounded-lg overflow-hidden">
                          <div className="bg-gray-100 px-4 py-2 font-semibold text-gray-800">
                            {titles[key]} ({items.length})
                          </div>
                          <div className="p-4 max-h-60 overflow-y-auto">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {items.map(item => {
                                const codeField = Object.keys(item).find(k => k.endsWith('Code'));
                                const nameField = Object.keys(item).find(k => !k.endsWith('Code') && k !== 'id');
                                return (
                                  <div key={item.id} className="text-sm bg-gray-50 px-3 py-2 rounded border">
                                    <span className="font-mono text-xs text-gray-500">{item[codeField]}</span>
                                    <p className="font-medium">{item[nameField]}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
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

export default MasterCompanyData; 