import React, { useState, useEffect } from "react";
import CustomerFormWithTabs from "../../components/Customer/CustomerFormWithTabs";
import { supabase } from "../../lib/supabaseClient";
import { FIELD_DEFINITIONS } from "../../components/Customer/FieldDefinitions";

export default function CustomerDetails() {
  // State Management
  const [formData, setFormData] = useState({});
  const [activeFields, setActiveFields] = useState([]);
  const [allAvailableFields, setAllAvailableFields] = useState([]);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("General Data");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [motherFieldConfig, setMotherFieldConfig] = useState([]);
  // PH Address API States - SEPARATE for sold-to and ship-to
  const [phRegions, setPhRegions] = useState([]);
  
  // SOLD-TO states (sb prefix)
  const [sbProvinces, setSbProvinces] = useState([]);
  const [sbCities, setSbCities] = useState([]);
  const [sbBarangays, setSbBarangays] = useState([]);
  
  // SHIP-TO states (sd prefix)
  const [sdProvinces, setSdProvinces] = useState([]);
  const [sdCities, setSdCities] = useState([]);
  const [sdBarangays, setSdBarangays] = useState([]);

  // Dropdown Options
  const [TAB_MAPPING, setTAB_MAPPING] = useState({});
  const [MAIN_TABS, setMAIN_TABS] = useState([]);

  // ==================== TAB MAPPING ====================

 const loadMotherFieldConfig = async () => {
  try {
    const { data, error } = await supabase
      .from('MotherFieldConfiguration')
      .select('*')
      .order('MotherFieldOrder', { ascending: true });

    if (error) throw error;
    
    setMotherFieldConfig(data || []);
    
    // Build MAIN_TABS from mother fields
    const tabs = data?.map(m => m.MotherFieldName) || [];
    setMAIN_TABS(tabs);
    
  } catch (error) {
    console.error('Error loading mother fields:', error);
    // Fallback to defaults
    setMAIN_TABS(["General Data", "Company Code Data", "Sales Area Data"]);
  }
 };

 const loadAllFieldsForAdmin = async () => {
  try {
    setLoading(true);
    
    // Load ALL fields (both visible and hidden) for admin configuration
    const { data, error } = await supabase
      .from("ListViewConfiguration")
      .select("fieldName, MotherFieldCode, isVisible, columnOrder")
      .order("columnOrder", { ascending: true, nullsFirst: false });

    if (error) throw error;

    // Build TAB_MAPPING with ALL fields (visible and hidden)
    const mapping = {};
    
    motherFieldConfig.forEach(mother => {
      const fieldsInMother = data?.filter(
        field => field.MotherFieldCode === mother.MotherFieldCode
      ).map(f => f.fieldName) || [];
      
      mapping[mother.MotherFieldName] = fieldsInMother;
    });
    
    setTAB_MAPPING(mapping);
    
    // Set activeFields to only the VISIBLE ones (for checkboxes)
    const visibleFieldNames = data?.filter(f => f.isVisible).map(f => f.fieldName) || [];
    setActiveFields(visibleFieldNames);
    
    // Create field objects WITH columnOrder and sort them
    const allFieldObjects = data
      .map(dbField => {
        // Find matching field definition
        const fieldDef = FIELD_DEFINITIONS.find(f => f.name === dbField.fieldName);
        if (fieldDef) {
          // Add columnOrder and isVisible to the field definition
          return {
            ...fieldDef,
            columnOrder: dbField.columnOrder,
            isVisible: dbField.isVisible
          };
        }
        return null;
      })
      .filter(f => f !== null) // Remove nulls
      .sort((a, b) => (a.columnOrder || 999) - (b.columnOrder || 999)); // Sort by columnOrder
    
    setAllAvailableFields(allFieldObjects);
    
  } catch (error) {
    console.error("Error loading fields for admin:", error);
  } finally {
    setLoading(false);
  }
 };

 const saveAdminConfig = async () => {
  try {
    setSaving(true);

    // Build a mapping of category to MotherFieldCode dynamically
    const categoryToMotherFieldCode = {};
    
    // For each mother field, map its categories to its code
    motherFieldConfig.forEach(mother => {
      const fieldsInMother = TAB_MAPPING[mother.MotherFieldName] || [];
      
      fieldsInMother.forEach(fieldName => {
        const fieldDef = FIELD_DEFINITIONS.find(f => f.name === fieldName);
        if (fieldDef) {
          // Map this field's category to this mother field code
          categoryToMotherFieldCode[fieldDef.category] = mother.MotherFieldCode;
        }
      });
    });

    console.log('Category Mapping:', categoryToMotherFieldCode); // Debug

    // Get ALL fields from FIELD_DEFINITIONS
    const allFieldNames = FIELD_DEFINITIONS.map(f => f.name);

    // Create updates for ALL fields
    const updates = allFieldNames.map((fieldName) => {
      const isVisible = activeFields.includes(fieldName);
      const fieldDef = FIELD_DEFINITIONS.find(f => f.name === fieldName);
      
      // Get MotherFieldCode from our dynamic mapping
      let motherFieldCode = categoryToMotherFieldCode[fieldDef?.category] || '';
      
      // If still not found, try to find a default
      if (!motherFieldCode && motherFieldConfig.length > 0) {
        motherFieldCode = motherFieldConfig[0].MotherFieldCode; // Use first mother field as fallback
      }

      return {
        fieldName: fieldName,
        MotherFieldCode: motherFieldCode,
        isVisible: isVisible,
        columnOrder: isVisible ? activeFields.indexOf(fieldName) + 1 : null,
        DateModified: new Date().toISOString(),
      };
    });

    console.log('Saving updates:', updates); // Debug log

    // Use upsert to insert or update
    const { data, error } = await supabase
      .from("ListViewConfiguration")
      .upsert(updates, {
        onConflict: "fieldName"
      })
      .select();

    if (error) throw error;

    console.log('Saved data:', data); // Debug log

    alert("✅ Field configuration saved successfully!");
    setIsAdminMode(false);
    await loadAllFieldsForAdmin ();
    
  } catch (error) {
    console.error("Error saving config:", error);
    alert("❌ Failed to save configuration: " + error.message);
  } finally {
    setSaving(false);
  }
 };
  // ==================== PH ADDRESS API ====================

  const fetchRegions = async () => {
    try {
      const response = await fetch("https://psgc.cloud/api/regions");
      const data = await response.json();
      setPhRegions(data);
    } catch (error) {
      console.error("Error fetching regions:", error);
    }
  };

  // SOLD-TO fetchers
  const fetchSbProvinces = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/provinces`
      );
      const data = await response.json();
      setSbProvinces(data);
    } catch (error) {
      console.error("Error fetching sold-to provinces:", error);
    }
  };

  const fetchSbCities = async (provinceCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/provinces/${provinceCode}/cities-municipalities`
      );
      const data = await response.json();
      setSbCities(data);
    } catch (error) {
      console.error("Error fetching sold-to cities:", error);
    }
  };

  const fetchSbCitiesFromRegion = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/cities-municipalities`
      );
      const data = await response.json();
      setSbCities(data);
    } catch (error) {
      console.error("Error fetching sold-to cities from region:", error);
    }
  };

  const fetchSbBarangays = async (cityCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/cities-municipalities/${cityCode}/barangays`
      );
      const data = await response.json();
      setSbBarangays(data);
    } catch (error) {
      console.error("Error fetching sold-to barangays:", error);
    }
  };

  // SHIP-TO fetchers
  const fetchSdProvinces = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/provinces`
      );
      const data = await response.json();
      setSdProvinces(data);
    } catch (error) {
      console.error("Error fetching ship-to provinces:", error);
    }
  };

  const fetchSdCities = async (provinceCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/provinces/${provinceCode}/cities-municipalities`
      );
      const data = await response.json();
      setSdCities(data);
    } catch (error) {
      console.error("Error fetching ship-to cities:", error);
    }
  };

  const fetchSdCitiesFromRegion = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/cities-municipalities`
      );
      const data = await response.json();
      setSdCities(data);
    } catch (error) {
      console.error("Error fetching ship-to cities from region:", error);
    }
  };

  const fetchSdBarangays = async (cityCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/cities-municipalities/${cityCode}/barangays`
      );
      const data = await response.json();
      setSdBarangays(data);
    } catch (error) {
      console.error("Error fetching ship-to barangays:", error);
    }
  };

  // ==================== FORM HANDLERS ====================

  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Handle SOLD-TO cascading
  // Handle SOLD-TO cascading
if (name === "sbRegion") {
  const [regionCode, regionName] = value.split("|");
  const isNCR =
    regionName.includes("NCR") ||
    regionName.includes("National Capital Region");

  if (isNCR) {
    await fetchSbCitiesFromRegion(regionCode);
    setSbProvinces([]);
    setFormData((prev) => ({
      ...prev,
      sbCounty: "NCR|Metro Manila", 
      sbCity: "",
      sbDistrict: "",
    }));
  } else {
    await fetchSbProvinces(regionCode);
    setSbCities([]); 
    setSbBarangays([]);
    setFormData((prev) => ({
      ...prev,
      sbCounty: "",
      sbCity: "",
      sbDistrict: "",
    }));
  }
} else if (name === "sbCounty") {
      const provinceCode = value.split("|")[0];
      await fetchSbCities(provinceCode);
      setFormData((prev) => ({ ...prev, sbCity: "", sbDistrict: "" }));
    } else if (name === "sbCity") {
      const cityCode = value.split("|")[0];
      await fetchSbBarangays(cityCode);
      setFormData((prev) => ({ ...prev, sbDistrict: "" }));
    }
    // Handle SHIP-TO cascading
    else if (name === "sdRegion") {
      const [regionCode, regionName] = value.split("|");
      const isNCR =
        regionName.includes("NCR") ||
        regionName.includes("National Capital Region");

      if (isNCR) {
        await fetchSdCitiesFromRegion(regionCode);
        setSdProvinces([]);
        setSdBarangays([]);
        setFormData((prev) => ({
          ...prev,
          sdCounty: "NCR|Metro Manila",
          sdCity: "",
          sdDistrict: "",
        }));
      } else {
        await fetchSdProvinces(regionCode);
        setSdCities([])
        setSdBarangays([]);
        setFormData((prev) => ({
          ...prev,
          sdCounty: "",
          sdCity: "",
          sdDistrict: "",
        }));
      }
    } else if (name === "sdCounty") {
      const provinceCode = value.split("|")[0];
      await fetchSdCities(provinceCode);
      setSdBarangays([]);
      setFormData((prev) => ({ ...prev, sdCity: "", sdDistrict: "" }));
    } else if (name === "sdCity") {
      const cityCode = value.split("|")[0];
      await fetchSdBarangays(cityCode);
      setFormData((prev) => ({ ...prev, sdDistrict: "" }));
    }
  };

  const saveCustomerData = async () => {
    try {
      setSaving(true);

      const customerData = {
        ...formData,
        DateCreated: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("Details")
        .insert([customerData])
        .select();

      if (error) throw error;

      alert("Customer saved successfully!");
      setFormData({});
    } catch (error) {
      console.error("Error saving customer:", error);
      alert("Failed to save customer: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const clearForm = () => {
    setFormData({});
  };

  // ==================== ADMIN HANDLERS ====================

  const toggleField = (fieldName) => {
    setActiveFields((prev) =>
      prev.includes(fieldName)
        ? prev.filter((f) => f !== fieldName)
        : [...prev, fieldName]
    );
  };

  const toggleAllInMainTab = (mainTab) => {
  const tabFields = TAB_MAPPING[mainTab] || [];

  const allSelected = tabFields.every((name) =>
    activeFields.includes(name)
  );

  if (allSelected) {
    // Uncheck all
    setActiveFields((prev) =>
      prev.filter((name) => !tabFields.includes(name))
    );
  } else {
    // Check all
    setActiveFields((prev) => [...new Set([...prev, ...tabFields])]);
  }
};

  // ==================== EFFECTS ====================

  useEffect(() => {
    fetchRegions();
  }, []);

  useEffect(() => {
  const initializeConfig = async () => {
    await loadMotherFieldConfig();
    // loadAdminConfig will be called automatically after motherFieldConfig loads
  };
  
  initializeConfig();
  fetchRegions();
  }, []);

  useEffect(() => {
  if (motherFieldConfig.length > 0) {
    loadAllFieldsForAdmin (); // Same function for both admin and form mode
  }
  }, );
  // ==================== RENDER ====================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-[1600px] mx-auto px-4">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">
              Customer Details
            </h1>
            <button
              onClick={() => setIsAdminMode(!isAdminMode)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              disabled={saving}
            >
              {isAdminMode ? "Exit Admin Mode" : "Configure Fields"}
            </button>
          </div>
        </div>

        {isAdminMode ? (
          /* Admin Configuration Panel - 4 Main Tabs */
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">
              Configure Visible Fields
            </h2>
            <p className="text-gray-600 mb-6">
              Select which fields should appear in the customer form.
              Configuration will be saved to Supabase.
            </p>

            {/* Main Tab Filter (4 tabs) */}
            <div className="mb-6 flex flex-wrap gap-2">
              {MAIN_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSelectedCategory(tab)}
                  className={`px-4 py-2 rounded transition ${
                    selectedCategory === tab
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

          {/* Toggle All / Uncheck All Buttons */}
{selectedCategory && (
  <div className="mb-4 flex gap-2">
    <button
      onClick={() => toggleAllInMainTab(selectedCategory)}
      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
    >
      Toggle All in {selectedCategory}
    </button>
    <button
      onClick={() => {
        const tabFields = TAB_MAPPING[selectedCategory] || [];
        setActiveFields((prev) =>
          prev.filter((name) => !tabFields.includes(name))
        );
      }}
      className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
    >
      Uncheck All in {selectedCategory}
    </button>
  </div>
)}

          {/* Field Checkboxes - Grouped by Mother Fields */}
<div className="max-h-[500px] overflow-y-auto border rounded p-4 space-y-6">
  {(() => {
    // Get all fields for the selected main tab
    const fieldsInTab = TAB_MAPPING[selectedCategory] || [];
    
    if (fieldsInTab.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No fields configured for this tab yet. 
          <br />
          Please add fields in the List View Configuration page.
        </div>
      );
    }

    // Get field definitions for these field names
    const fieldObjects = FIELD_DEFINITIONS.filter(f => 
      fieldsInTab.includes(f.name)
    );

    // Group by category (sub-sections)
    const groupedByCategory = {};
    fieldObjects.forEach(field => {
      if (!groupedByCategory[field.category]) {
        groupedByCategory[field.category] = [];
      }
      groupedByCategory[field.category].push(field);
    });

    return Object.entries(groupedByCategory).map(([category, fields]) => (
      <div key={category}>
        <h3 className="text-sm font-semibold text-gray-700 mb-2 pb-2 border-b">
          {category}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {fields.map((field) => (
            <label
              key={field.name}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
            >
              <input
                type="checkbox"
                checked={activeFields.includes(field.name)}
                onChange={() => toggleField(field.name)}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium">
                {field.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    ));
  })()}
</div>
            {/* Save Configuration Button */}
            <div className="mt-6 flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {activeFields.length} fields selected
              </span>
              <button
                onClick={saveAdminConfig}
                disabled={saving}
                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 transition"
              >
                {saving ? "Saving to Database..." : "Save Configuration"}
              </button>
            </div>
          </div>
        ) : (
          /* Customer Form with Tabs */
          <CustomerFormWithTabs
            allAvailableFields={allAvailableFields}
            formData={formData}
            onFormChange={handleChange}
            onSave={saveCustomerData}
            onClear={clearForm}
            saving={saving}
            phRegions={phRegions}
            sbProvinces={sbProvinces}
            sbCities={sbCities}
            sbBarangays={sbBarangays}
            sdProvinces={sdProvinces}
            sdCities={sdCities}
            sdBarangays={sdBarangays}
            title="Add New Customer"
          />
        )}
      </div>
    </div>
  );
}