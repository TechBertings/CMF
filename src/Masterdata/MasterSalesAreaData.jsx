import React, { useState, useEffect } from 'react';
import { Upload, Download, Plus, X, Edit2, Trash2, Search, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const MasterSalesAreaData = () => {
    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [notification, setNotification] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    // Master data states
    const [cg1List, setCg1List] = useState([]);
    const [cg2List, setCg2List] = useState([]);
    const [cg3List, setCg3List] = useState([]);
    const [cg4List, setCg4List] = useState([]);
    const [cg5List, setCg5List] = useState([]);
    const [distributionChannels, setDistributionChannels] = useState([]);
    const [incotermsList, setIncotermsList] = useState([]);
    const [partnerFunctions, setPartnerFunctions] = useState([]);
    const [principals, setPrincipals] = useState([]);
    const [salesDivisions, setSalesDivisions] = useState([]);
    const [salesmen, setSalesmen] = useState([]);
    const [salesOrgs, setSalesOrgs] = useState([]);

    // Import states
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [importData, setImportData] = useState([]);
    const [importAnalysis, setImportAnalysis] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [importOptions, setImportOptions] = useState({
        skipDuplicates: true,
        updateDuplicates: false,
        skipMissing: true,
        insertMissing: false
    });

    const [formData, setFormData] = useState({
        cg1: '',
        cg2: '',
        cg3: '',
        cg4: '',
        cg5: '',
        distribution_channel: '',
        incoterms: '',
        partner_function: '',
        principal: '',
        sales_division: '',
        salesman: '',
        sales_org: '',
    });

    // Fetch all master data
    useEffect(() => {
        fetchAllMasterData();
        loadData();
    }, []);

    const fetchAllMasterData = async () => {
        try {
            const [
                cg1Res, cg2Res, cg3Res, cg4Res, cg5Res,
                distChannelRes, incotermsRes, partnerFuncRes,
                principalRes, salesDivRes, salesmanRes, salesOrgRes
            ] = await Promise.all([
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

            setCg1List(cg1Res.data || []);
            setCg2List(cg2Res.data || []);
            setCg3List(cg3Res.data || []);
            setCg4List(cg4Res.data || []);
            setCg5List(cg5Res.data || []);
            setDistributionChannels(distChannelRes.data || []);
            setIncotermsList(incotermsRes.data || []);
            setPartnerFunctions(partnerFuncRes.data || []);
            setPrincipals(principalRes.data || []);
            setSalesDivisions(salesDivRes.data || []);
            setSalesmen(salesmanRes.data || []);
            setSalesOrgs(salesOrgRes.data || []);
        } catch (error) {
            console.error('Error fetching master data:', error);
            showNotification('Error loading master data: ' + error.message, 'error');
        }
    };

    useEffect(() => {
        const filtered = data.filter(item =>
            Object.values(item).some(val =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
        setFilteredData(filtered);
    }, [searchTerm, data]);

    const loadData = async () => {
        try {
            setPageLoading(true);
            const { data: result, error } = await supabase
                .from('SalesAreaData_MasterData')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            setData(result || []);
            setFilteredData(result || []);
        } catch (error) {
            console.error('Error loading data:', error);
            showNotification('Error loading data: ' + error.message, 'error');
        } finally {
            setPageLoading(false);
        }
    };
const getNameFromCode = (code, list, codeField, nameField) => {
    if (!code) return '-';
    const item = list.find(i => i[codeField] === code);
    return item ? item[nameField] : code;
};
    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

const handleOpenModal = (item = null) => {
    if (item) {
        setIsEditMode(true);
        setCurrentItem(item);
        // Convert codes to names for display in form
        setFormData({
            cg1: getNameFromCode(item.cg1, cg1List, 'CG1Code', 'CG1'),
            cg2: getNameFromCode(item.cg2, cg2List, 'CG2Code', 'CG2'),
            cg3: getNameFromCode(item.cg3, cg3List, 'CG3Code', 'CG3'),
            cg4: getNameFromCode(item.cg4, cg4List, 'CG4Code', 'CG4'),
            cg5: getNameFromCode(item.cg5, cg5List, 'CG5Code', 'CG5'),
            distribution_channel: getNameFromCode(item.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel'),
            incoterms: getNameFromCode(item.incoterms, incotermsList, 'IncotermsCode', 'Incoterms'),
            partner_function: getNameFromCode(item.partner_function, partnerFunctions, 'PartnerFunctionCode', 'PartnerFunction'),
            principal: getNameFromCode(item.principal, principals, 'PrincipalCode', 'Principal'),
            sales_division: getNameFromCode(item.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision'),
            salesman: getNameFromCode(item.salesman, salesmen, 'SalesmanCode', 'Salesman'),
            sales_org: getNameFromCode(item.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg'),
        });
    } else {
        setIsEditMode(false);
        setCurrentItem(null);
        setFormData({
            cg1: '',
            cg2: '',
            cg3: '',
            cg4: '',
            cg5: '',
            distribution_channel: '',
            incoterms: '',
            partner_function: '',
            principal: '',
            sales_division: '',
            salesman: '',
            sales_org: '',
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
    if (!formData.sales_org || !formData.distribution_channel || !formData.sales_division) {
        showNotification('Please fill in required fields (Sales Org, Distribution Channel, Sales Division)', 'error');
        return;
    }

    try {
        setLoading(true);

        if (!isEditMode) {
            const itemToProcess = { ...formData };
            await autoCreateMissingReferences(itemToProcess);
            
            const { error } = await supabase
                .from('SalesAreaData_MasterData')
                .insert([itemToProcess]);

            if (error) {
                if (error.code === '23505') {
                    showNotification('Duplicate entry detected! This combination already exists.', 'error');
                    return;
                }
                throw error;
            }
            showNotification('Record added successfully!');
        } else {
            // EDIT MODE - Update names in master data tables (keep same codes)
            const masterDataTables = [
                { table: 'CG1', codeField: 'CG1Code', nameField: 'CG1', valueField: 'cg1', name: 'CG1' },
                { table: 'CG2', codeField: 'CG2Code', nameField: 'CG2', valueField: 'cg2', name: 'CG2' },
                { table: 'CG3', codeField: 'CG3Code', nameField: 'CG3', valueField: 'cg3', name: 'CG3' },
                { table: 'CG4', codeField: 'CG4Code', nameField: 'CG4', valueField: 'cg4', name: 'CG4' },
                { table: 'CG5', codeField: 'CG5Code', nameField: 'CG5', valueField: 'cg5', name: 'CG5' },
                { table: 'DistributionChannel', codeField: 'DistributionChannelCode', nameField: 'DistributionChannel', valueField: 'distribution_channel', name: 'Distribution Channel' },
                { table: 'Incoterms', codeField: 'IncotermsCode', nameField: 'Incoterms', valueField: 'incoterms', name: 'Incoterms' },
                { table: 'PartnerFunction', codeField: 'PartnerFunctionCode', nameField: 'PartnerFunction', valueField: 'partner_function', name: 'Partner Function' },
                { table: 'Principal', codeField: 'PrincipalCode', nameField: 'Principal', valueField: 'principal', name: 'Principal' },
                { table: 'SalesDivision', codeField: 'SalesDivisionCode', nameField: 'SalesDivision', valueField: 'sales_division', name: 'Sales Division' },
                { table: 'Salesman', codeField: 'SalesmanCode', nameField: 'Salesman', valueField: 'salesman', name: 'Salesman' },
                { table: 'SalesOrg', codeField: 'SalesOrgCode', nameField: 'SalesOrg', valueField: 'sales_org', name: 'Sales Org' }
            ];

            let updatedCount = 0;

            // Update each master data table with new names (but keep same codes)
            for (const config of masterDataTables) {
                const code = currentItem[config.valueField]; // The code from database
                const newName = formData[config.valueField]; // The new name from form

                if (code && newName) {
                    try {
                        // Update the name in the master data table
                        const { error: updateError } = await supabase
                            .from(config.table)
                            .update({ [config.nameField]: newName })
                            .eq(config.codeField, code);

                        if (!updateError) {
                            updatedCount++;
                            console.log(`✓ Updated ${config.name}: ${code} → "${newName}"`);
                        } else {
                            console.warn(`Failed to update ${config.name}:`, updateError.message);
                        }
                    } catch (err) {
                        console.error(`Error updating ${config.name}:`, err);
                    }
                }
            }
            
            // Update the main record (codes stay the same)
            const { error } = await supabase
                .from('SalesAreaData_MasterData')
                .update(currentItem) // Use currentItem to keep same codes
                .eq('id', currentItem.id);

            if (error) throw error;
            
            const message = updatedCount > 0
                ? `Record updated successfully! Updated ${updatedCount} master data record(s).`
                : 'Record updated successfully!';
            
            showNotification(message);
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

        const confirmMessage = `⚠️ DOMINO DELETE WARNING ⚠️\n\nThis will delete:\n• Sales Org: ${getNameFromCode(recordToDelete.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg')}\n• Distribution Channel: ${getNameFromCode(recordToDelete.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel')}\n• Sales Division: ${getNameFromCode(recordToDelete.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision')}\n\nAND all related master data records:\n• CG1, CG2, CG3, CG4, CG5\n• Incoterms, Partner Function\n• Principal, Salesman\n\nThis action cannot be undone!\n\nAre you absolutely sure?`;
        
        if (!window.confirm(confirmMessage)) return;

        try {
            setLoading(true);
            let deletedCount = 0;
            const deletedItems = [];

            // Define all master data tables with their code fields
            const masterDataTables = [
                { table: 'CG1', codeField: 'CG1Code', valueField: 'cg1', name: 'CG1' },
                { table: 'CG2', codeField: 'CG2Code', valueField: 'cg2', name: 'CG2' },
                { table: 'CG3', codeField: 'CG3Code', valueField: 'cg3', name: 'CG3' },
                { table: 'CG4', codeField: 'CG4Code', valueField: 'cg4', name: 'CG4' },
                { table: 'CG5', codeField: 'CG5Code', valueField: 'cg5', name: 'CG5' },
                { table: 'DistributionChannel', codeField: 'DistributionChannelCode', valueField: 'distribution_channel', name: 'Distribution Channel' },
                { table: 'Incoterms', codeField: 'IncotermsCode', valueField: 'incoterms', name: 'Incoterms' },
                { table: 'PartnerFunction', codeField: 'PartnerFunctionCode', valueField: 'partner_function', name: 'Partner Function' },
                { table: 'Principal', codeField: 'PrincipalCode', valueField: 'principal', name: 'Principal' },
                { table: 'SalesDivision', codeField: 'SalesDivisionCode', valueField: 'sales_division', name: 'Sales Division' },
                { table: 'Salesman', codeField: 'SalesmanCode', valueField: 'salesman', name: 'Salesman' },
                { table: 'SalesOrg', codeField: 'SalesOrgCode', valueField: 'sales_org', name: 'Sales Org' }
            ];

            // Delete from master data tables
            for (const config of masterDataTables) {
                const codeValue = recordToDelete[config.valueField];
                
                if (codeValue) {
                    try {
                        // Check if this code is used by other records
                        const { data: otherRecords, error: checkError } = await supabase
                            .from('SalesAreaData_MasterData')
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
                .from('SalesAreaData_MasterData')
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

// 1. UPDATE handleExport - Remove id from export
const handleExport = () => {
    if (data.length === 0) {
        showNotification('No data to export', 'error');
        return;
    }

    // Helper function to get name from code
    const getNameFromCode = (code, list, codeField, nameField) => {
        if (!code) return '';
        const item = list.find(i => i[codeField] === code);
        return item ? item[nameField] : code;
    };

    // Map data to use names instead of codes (NO ID!)
    const exportData = data.map(row => ({
        cg1: getNameFromCode(row.cg1, cg1List, 'CG1Code', 'CG1'),
        cg2: getNameFromCode(row.cg2, cg2List, 'CG2Code', 'CG2'),
        cg3: getNameFromCode(row.cg3, cg3List, 'CG3Code', 'CG3'),
        cg4: getNameFromCode(row.cg4, cg4List, 'CG4Code', 'CG4'),
        cg5: getNameFromCode(row.cg5, cg5List, 'CG5Code', 'CG5'),
        distribution_channel: getNameFromCode(row.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel'),
        incoterms: getNameFromCode(row.incoterms, incotermsList, 'IncotermsCode', 'Incoterms'),
        partner_function: getNameFromCode(row.partner_function, partnerFunctions, 'PartnerFunctionCode', 'PartnerFunction'),
        principal: getNameFromCode(row.principal, principals, 'PrincipalCode', 'Principal'),
        sales_division: getNameFromCode(row.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision'),
        salesman: getNameFromCode(row.salesman, salesmen, 'SalesmanCode', 'Salesman'),
        sales_org: getNameFromCode(row.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg')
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
    a.download = `sales_area_data_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification('Data exported successfully!');
};
// REPLACE handleImport - Remove the conversion logic, let autoCreateMissingReferences handle it
const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const text = event.target.result;
            const rows = text.split('\n').filter(row => row.trim());
            const headers = rows[0].split(',').map(h => h.trim());

            const parsedData = [];
            for (let i = 1; i < rows.length; i++) {
                const values = rows[i].match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
                if (!values) continue;

                const item = {};
                headers.forEach((header, idx) => {
                    let value = values[idx] ? values[idx].replace(/^"|"$/g, '').trim() : '';

                    if (value === '' || value === 'null' || value === 'NULL') {
                        value = null;
                    }

                    item[header] = value;
                });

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
            showNotification('Error reading file: ' + error.message, 'error');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
};

// 3. UPDATE autoCreateMissingReferences - Generate proper codes when creating
const autoCreateMissingReferences = async (item) => {
  const created = [];

  try {
    const tables = [
      { field: 'cg1', table: 'CG1', codeField: 'CG1Code', nameField: 'CG1', prefix: 'CG1', list: cg1List, setList: setCg1List },
      { field: 'cg2', table: 'CG2', codeField: 'CG2Code', nameField: 'CG2', prefix: 'CG2', list: cg2List, setList: setCg2List },
      { field: 'cg3', table: 'CG3', codeField: 'CG3Code', nameField: 'CG3', prefix: 'CG3', list: cg3List, setList: setCg3List },
      { field: 'cg4', table: 'CG4', codeField: 'CG4Code', nameField: 'CG4', prefix: 'CG4', list: cg4List, setList: setCg4List },
      { field: 'cg5', table: 'CG5', codeField: 'CG5Code', nameField: 'CG5', prefix: 'CG5', list: cg5List, setList: setCg5List },
      { field: 'distribution_channel', table: 'DistributionChannel', codeField: 'DistributionChannelCode', nameField: 'DistributionChannel', prefix: 'DC', list: distributionChannels, setList: setDistributionChannels },
      { field: 'incoterms', table: 'Incoterms', codeField: 'IncotermsCode', nameField: 'Incoterms', prefix: 'INC', list: incotermsList, setList: setIncotermsList },
      { field: 'partner_function', table: 'PartnerFunction', codeField: 'PartnerFunctionCode', nameField: 'PartnerFunction', prefix: 'PF', list: partnerFunctions, setList: setPartnerFunctions },
      { field: 'principal', table: 'Principal', codeField: 'PrincipalCode', nameField: 'Principal', prefix: 'PRIN', list: principals, setList: setPrincipals },
      { field: 'sales_division', table: 'SalesDivision', codeField: 'SalesDivisionCode', nameField: 'SalesDivision', prefix: 'SD', list: salesDivisions, setList: setSalesDivisions },
      { field: 'salesman', table: 'Salesman', codeField: 'SalesmanCode', nameField: 'Salesman', prefix: 'SM', list: salesmen, setList: setSalesmen },
      { field: 'sales_org', table: 'SalesOrg', codeField: 'SalesOrgCode', nameField: 'SalesOrg', prefix: 'SO', list: salesOrgs, setList: setSalesOrgs }
    ];

    for (const config of tables) {
      if (item[config.field]) {
        const inputValue = item[config.field];

        // Check if it's already a code (e.g., "DC-00001")
        const existsByCode = config.list.find(i => i[config.codeField] === inputValue);
        if (existsByCode) {
          // Already a valid code, no need to do anything
          console.log(`✓ Code exists: ${config.field} = "${inputValue}"`);
          continue;
        }

        // Check if it exists by name (case insensitive) - EXACT MATCH
        const existsByName = config.list.find(i => 
          i[config.nameField]?.toString().trim().toLowerCase() === inputValue.toString().trim().toLowerCase()
        );

        if (existsByName) {
          // Found EXACT name match, use existing code
          item[config.field] = existsByName[config.codeField];
          console.log(`✓ Name exists: "${inputValue}" → Code: "${existsByName[config.codeField]}"`);
        } else {
          // Name doesn't exist - check database first (to avoid race conditions)
          const { data: dbCheck } = await supabase
            .from(config.table)
            .select('*')
            .ilike(config.nameField, inputValue)
            .maybeSingle();

          if (dbCheck) {
            // Already exists in DB, use its code
            item[config.field] = dbCheck[config.codeField];
            config.setList(prev => {
              const exists = prev.find(i => i[config.codeField] === dbCheck[config.codeField]);
              return exists ? prev : [...prev, dbCheck];
            });
            console.log(`✓ Found in DB: "${inputValue}" → Code: "${dbCheck[config.codeField]}"`);
          } else {
            // Doesn't exist anywhere - CREATE NEW with unique code
            
            // Get all existing codes from the database (not just from state)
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

            // Insert new record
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
              console.log(`✓ CREATED: "${inputValue}" → Code: "${newCode}"`);
            } else if (error) {
              console.error(`✗ Error creating ${config.table}:`, error);
            }
          }
        }
      }
    }

  } catch (error) {
    console.error('Error auto-creating references:', error);
  }

  return created;
};
const analyzeImportData = async () => {
    setIsAnalyzing(true);
    try {
        const analysis = {
            total: importData.length,
            new: 0,
            duplicates: 0,
            duplicateItems: [],
            missingReferences: [],
            valid: 0
        };

        for (const item of importData) {
            const missingRefs = [];

            // Helper to check if value exists (by code OR name)
            const existsInList = (value, list, codeField, nameField) => {
                if (!value) return true; // null/empty is ok
                return list.some(i => 
                    i[codeField] === value || 
                    i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase()
                );
            };

            // Check all foreign keys
            if (item.cg1 && !existsInList(item.cg1, cg1List, 'CG1Code', 'CG1')) {
                missingRefs.push(`CG1: ${item.cg1}`);
            }
            if (item.cg2 && !existsInList(item.cg2, cg2List, 'CG2Code', 'CG2')) {
                missingRefs.push(`CG2: ${item.cg2}`);
            }
            if (item.cg3 && !existsInList(item.cg3, cg3List, 'CG3Code', 'CG3')) {
                missingRefs.push(`CG3: ${item.cg3}`);
            }
            if (item.cg4 && !existsInList(item.cg4, cg4List, 'CG4Code', 'CG4')) {
                missingRefs.push(`CG4: ${item.cg4}`);
            }
            if (item.cg5 && !existsInList(item.cg5, cg5List, 'CG5Code', 'CG5')) {
                missingRefs.push(`CG5: ${item.cg5}`);
            }
            if (item.distribution_channel && !existsInList(item.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel')) {
                missingRefs.push(`Distribution Channel: ${item.distribution_channel}`);
            }
            if (item.incoterms && !existsInList(item.incoterms, incotermsList, 'IncotermsCode', 'Incoterms')) {
                missingRefs.push(`Incoterms: ${item.incoterms}`);
            }
            if (item.partner_function && !existsInList(item.partner_function, partnerFunctions, 'PartnerFunctionCode', 'PartnerFunction')) {
                missingRefs.push(`Partner Function: ${item.partner_function}`);
            }
            if (item.principal && !existsInList(item.principal, principals, 'PrincipalCode', 'Principal')) {
                missingRefs.push(`Principal: ${item.principal}`);
            }
            if (item.sales_division && !existsInList(item.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision')) {
                missingRefs.push(`Sales Division: ${item.sales_division}`);
            }
            if (item.salesman && !existsInList(item.salesman, salesmen, 'SalesmanCode', 'Salesman')) {
                missingRefs.push(`Salesman: ${item.salesman}`);
            }
            if (item.sales_org && !existsInList(item.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg')) {
                missingRefs.push(`Sales Org: ${item.sales_org}`);
            }

            if (missingRefs.length > 0) {
                analysis.missingReferences.push({
                    ...item,
                    missingFields: missingRefs
                });
            }

            // Convert to codes for duplicate checking
            const getCodeFromValue = (value, list, codeField, nameField) => {
                if (!value) return '';
                const byCode = list.find(i => i[codeField] === value);
                if (byCode) return value;
                const byName = list.find(i => i[nameField]?.toString().toLowerCase() === value.toString().toLowerCase());
                return byName ? byName[codeField] : value;
            };

            const salesOrgCode = getCodeFromValue(item.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg');
            const distChannelCode = getCodeFromValue(item.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel');
            const salesDivCode = getCodeFromValue(item.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision');

            // Check for duplicates in DATABASE
            const { data: existing, error: checkError } = await supabase
                .from('SalesAreaData_MasterData')
                .select('id')
                .eq('sales_org', salesOrgCode)
                .eq('distribution_channel', distChannelCode)
                .eq('sales_division', salesDivCode)
                .maybeSingle();

            if (!checkError && existing) {
                analysis.duplicates++;
                analysis.duplicateItems.push({ ...item, existingId: existing.id });
            } else if (!existing) {
                analysis.new++;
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
    const processImport = async () => {
    try {
        setLoading(true);
        let imported = 0;
        let skipped = 0;
        let updated = 0;
        let errors = 0;
        let autoCreated = 0;

        for (const item of importData) {
            try {
                // STEP 1: Convert names to codes FIRST (and create missing refs if enabled)
                let createdRefs = [];
                if (importOptions.insertMissing) {
                    createdRefs = await autoCreateMissingReferences(item);
                    if (createdRefs.length > 0) {
                        autoCreated += createdRefs.length;
                    }
                } else {
                    // Even if not creating missing, still convert existing names to codes
                    await autoCreateMissingReferences(item);
                }

                // STEP 2: Clean the item
                const cleanedItem = {};
                Object.keys(item).forEach(key => {
                    const value = item[key];
                    if (value !== '' && value !== null && value !== undefined && value !== 'null' && value !== 'NULL') {
                        cleanedItem[key] = value;
                    }
                });

                delete cleanedItem.id;
                delete cleanedItem.created_at;
                delete cleanedItem.updated_at;
                delete cleanedItem.created_by;
                delete cleanedItem.updated_by;
                delete cleanedItem.missingFields;
                delete cleanedItem.existingId;

                // STEP 3: Check for duplicates using the CODES (not names)
                const { data: existing, error: checkError } = await supabase
                    .from('SalesAreaData_MasterData')
                    .select('id')
                    .eq('sales_org', cleanedItem.sales_org || '')
                    .eq('distribution_channel', cleanedItem.distribution_channel || '')
                    .eq('sales_division', cleanedItem.sales_division || '')
                    .maybeSingle();

                if (checkError && checkError.code !== 'PGRST116') {
                    console.error('Error checking duplicate:', checkError);
                    errors++;
                    continue;
                }

                // STEP 4: Insert or Update
                if (existing) {
                    if (importOptions.updateDuplicates) {
                        const { error: updateError } = await supabase
                            .from('SalesAreaData_MasterData')
                            .update(cleanedItem)
                            .eq('id', existing.id);

                        if (updateError) {
                            console.error('Error updating:', updateError);
                            errors++;
                        } else {
                            updated++;
                        }
                    } else {
                        skipped++;
                    }
                } else {
                    const { error: insertError } = await supabase
                        .from('SalesAreaData_MasterData')
                        .insert([cleanedItem]);

                    if (insertError) {
                        console.error('Error inserting:', insertError);
                        errors++;
                    } else {
                        imported++;
                    }
                }
            } catch (err) {
                console.error('Error processing item:', err);
                errors++;
            }
        }

        const message = autoCreated > 0
            ? `Import complete! New: ${imported}, Updated: ${updated}, Skipped: ${skipped}, Auto-created refs: ${autoCreated}${errors > 0 ? `, Errors: ${errors}` : ''}`
            : `Import complete! New: ${imported}, Updated: ${updated}, Skipped: ${skipped}${errors > 0 ? `, Errors: ${errors}` : ''}`;

        showNotification(message, errors > 0 ? 'error' : 'success');
        setImportModalOpen(false);
        setImportAnalysis(null);
        setImportData([]);
        await fetchAllMasterData(); // Refresh master data
        loadData();
    } catch (error) {
        console.error('Error importing:', error);
        showNotification('Error importing: ' + error.message, 'error');
    } finally {
        setLoading(false);
    }
};

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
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
                        Sales Area Data - Master Data
                    </h1>
                    <p className="text-gray-600">Manage all 12 sales area components in one unified table</p>
                </div>

                {notification && (
                    <div className={`mb-4 p-4 rounded-lg flex items-center gap-2 ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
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

                            <label className={`flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition cursor-pointer ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                                <Upload size={20} />
                                Import CSV
                                <input type="file" accept=".csv" onChange={handleImport} className="hidden" disabled={loading} />
                            </label>

                            <button
                                onClick={handleExport}
                                disabled={data.length === 0 || loading}
                                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Download size={20} />
                                Export CSV
                            </button>
                        </div>

                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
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
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sales Org</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Distribution Channel</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">3PL Division</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Principal</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                         <tbody>
    {filteredData.length === 0 ? (
        <tr>
            <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                {searchTerm ? 'No records found matching your search.' : 'No records found. Click "Add New Record" to get started.'}
            </td>
        </tr>
    ) : (
        filteredData.map((item) => (
            <tr key={item.id} className="border-b hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-sm text-gray-800">
                    {getNameFromCode(item.sales_org, salesOrgs, 'SalesOrgCode', 'SalesOrg')}
                </td>
                <td className="px-4 py-3 text-sm text-gray-800">
                    {getNameFromCode(item.distribution_channel, distributionChannels, 'DistributionChannelCode', 'DistributionChannel')}
                </td>
                <td className="px-4 py-3 text-sm text-gray-800">
                    {getNameFromCode(item.sales_division, salesDivisions, 'SalesDivisionCode', 'SalesDivision')}
                </td>
                <td className="px-4 py-3 text-sm text-gray-800">
                    {getNameFromCode(item.principal, principals, 'PrincipalCode', 'Principal')}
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
                    {isEditMode ? 'Edit Record' : 'Add New Record'}
                </h2>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700" disabled={loading}>
                    <X size={24} />
                </button>
            </div>

            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Sales Org <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="sales_org"
                            value={formData.sales_org}
                            onChange={handleInputChange}
                            placeholder="e.g., Main Sales Org"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Distribution Channel
                              {/*<span className="text-red-500">*</span>*/} 
                        </label>
                        <input
                            type="text"
                            name="distribution_channel"
                            value={formData.distribution_channel}
                            onChange={handleInputChange}
                            placeholder="e.g., RETAIL"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            3PL Division 
                            {/*<span className="text-red-500">*</span>*/}
                        </label>
                        <input
                            type="text"
                            name="sales_division"
                            value={formData.sales_division}
                            onChange={handleInputChange}
                            placeholder="e.g., North Division"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Principal</label>
                        <input
                            type="text"
                            name="principal"
                            value={formData.principal}
                            onChange={handleInputChange}
                            placeholder="e.g., Main Office"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CG1</label>
                        <input
                            type="text"
                            name="cg1"
                            value={formData.cg1}
                            onChange={handleInputChange}
                            placeholder="e.g., Premium"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CG2</label>
                        <input
                            type="text"
                            name="cg2"
                            value={formData.cg2}
                            onChange={handleInputChange}
                            placeholder="e.g., Electronics"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CG3</label>
                        <input
                            type="text"
                            name="cg3"
                            value={formData.cg3}
                            onChange={handleInputChange}
                            placeholder="e.g., Smartphones"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CG4</label>
                        <input
                            type="text"
                            name="cg4"
                            value={formData.cg4}
                            onChange={handleInputChange}
                            placeholder="e.g., Android"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CG5</label>
                        <input
                            type="text"
                            name="cg5"
                            value={formData.cg5}
                            onChange={handleInputChange}
                            placeholder="e.g., Flagship"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Incoterms</label>
                        <input
                            type="text"
                            name="incoterms"
                            value={formData.incoterms}
                            onChange={handleInputChange}
                            placeholder="e.g., FOB"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Partner Function</label>
                        <input
                            type="text"
                            name="partner_function"
                            value={formData.partner_function}
                            onChange={handleInputChange}
                            placeholder="e.g., Distributor"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Salesman</label>
                        <input
                            type="text"
                            name="salesman"
                            value={formData.salesman}
                            onChange={handleInputChange}
                            placeholder="e.g., John Doe"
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
                        {isEditMode ? 'Update' : 'Add'} Record
                    </button>
                </div>
            </div>
        </div>
    </div>
)}

                {/* Import Modal - Same as GeneralData */}
               {/* Import Modal */}
{importModalOpen && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                <h2 className="text-2xl font-bold text-gray-800">Import CSV Data</h2>
                <button onClick={() => setImportModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                    <X size={24} />
                </button>
            </div>

            <div className="p-6">
                {!importAnalysis ? (
                    <div>
                        <div className="mb-6">
                            <p className="text-gray-600 mb-4">
                                <strong>{importData.length}</strong> records ready to import
                            </p>

                            <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-gray-800 mb-3">Import Options</h3>
                                
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={importOptions.updateDuplicates}
                                        onChange={(e) => setImportOptions(prev => ({
                                            ...prev,
                                            updateDuplicates: e.target.checked,
                                            skipDuplicates: !e.target.checked
                                        }))}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm text-gray-700">Update existing records (duplicates)</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={importOptions.insertMissing}
                                        onChange={(e) => setImportOptions(prev => ({
                                            ...prev,
                                            insertMissing: e.target.checked,
                                            skipMissing: !e.target.checked
                                        }))}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm text-gray-700">Auto-create missing master data references</span>
                                </label>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={analyzeImportData}
                                disabled={isAnalyzing}
                                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    'Analyze Data'
                                )}
                            </button>
                            <button
                                onClick={() => setImportModalOpen(false)}
                                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="mb-6 space-y-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-sm text-blue-600 font-medium">Total Records</p>
                                    <p className="text-2xl font-bold text-blue-700">{importAnalysis.total}</p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <p className="text-sm text-green-600 font-medium">New Records</p>
                                    <p className="text-2xl font-bold text-green-700">{importAnalysis.new}</p>
                                </div>
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <p className="text-sm text-yellow-600 font-medium">Duplicates</p>
                                    <p className="text-2xl font-bold text-yellow-700">{importAnalysis.duplicates}</p>
                                </div>
                                <div className="bg-red-50 p-4 rounded-lg">
                                    <p className="text-sm text-red-600 font-medium">Missing Refs</p>
                                    <p className="text-2xl font-bold text-red-700">{importAnalysis.missingReferences.length}</p>
                                </div>
                            </div>

                            {importAnalysis.missingReferences.length > 0 && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                                        <AlertCircle size={20} />
                                        Missing Master Data References
                                    </h4>
                                    <div className="max-h-60 overflow-y-auto space-y-2">
                                        {importAnalysis.missingReferences.slice(0, 10).map((item, idx) => (
                                            <div key={idx} className="text-sm bg-white p-2 rounded border border-red-100">
                                                <p className="font-medium text-gray-800">
                                                    {item.sales_org} / {item.distribution_channel} / {item.sales_division}
                                                </p>
                                                <p className="text-red-600 text-xs mt-1">
                                                    Missing: {item.missingFields.join(', ')}
                                                </p>
                                            </div>
                                        ))}
                                        {importAnalysis.missingReferences.length > 10 && (
                                            <p className="text-sm text-gray-600 italic">
                                                ... and {importAnalysis.missingReferences.length - 10} more
                                            </p>
                                        )}
                                    </div>
                                    {importOptions.insertMissing && (
                                        <p className="text-sm text-green-700 mt-3 font-medium">
                                            ✓ These will be automatically created during import
                                        </p>
                                    )}
                                </div>
                            )}

                            {importAnalysis.duplicates > 0 && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <p className="text-sm text-yellow-800">
                                        {importOptions.updateDuplicates 
                                            ? `${importAnalysis.duplicates} duplicate records will be updated` 
                                            : `${importAnalysis.duplicates} duplicate records will be skipped`}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={processImport}
                                disabled={loading}
                                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Importing...
                                    </>
                                ) : (
                                    <>
                                        <Upload size={20} />
                                        Proceed with Import
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    setImportAnalysis(null);
                                    setImportModalOpen(false);
                                }}
                                disabled={loading}
                                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        </div>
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

export default MasterSalesAreaData;