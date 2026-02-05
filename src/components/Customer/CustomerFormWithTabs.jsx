import { useState, useEffect } from "react";
import FormField from "./FormField";
import { supabase } from "../../lib/supabaseClient";
import { FIELD_DEFINITIONS } from "./FieldDefinitions";

export default function CustomerFormWithTabs({
  allAvailableFields,
  formData,
  onFormChange,
  onSave,
  onSaveDraft,
  readOnly = false,
  onClear,
  saving = false,
  onSalesAreaChange,
  onApproverChange,
  phRegions = [],
  sbProvinces = [],
  sbCities = [],
  sbBarangays = [],
  SBTitle = [],
  SBTradeName = [],
  sdProvinces = [],
  sdCities = [],
  sdBarangays = [],
  VATStatus = [],
  PaymentTerms = [],
  SDTitle = [],
  SDDeliveryAddress = [],
  CollectionProcedure = [],
  Ventilation = [],
  NatureOfUpdate = [],
  AccountGroup = [],
  CounteringPolicy = [],
  CustomerClass = [],
  CustomerGroup = [],
  CustomerChain = [],
  SalesArea = [],
  Authorization = [],
  SalesDistrict = [],
  SalesOffice = [],
  SalesGroup = [],
  GoodReceivingHours = [],
  SearchTerm = [],
  DeliveryPriority = [],
  ShippingCondition = [],
  TermsOfPayment = [],
  CG1 = [],
  CG2 = [],
  CG3 = [],
  CG4 = [],
  CG5 = [],
  Principal = [],
  SalesDivision = [],
  Salesman = [],
  SalesOrg = [],
  DistributionChannel = [],
  Incoterms = [],
  PartnerFunction = [],
  CollectingAgent = [],
  OutletClass = [],
  CreditLimit = [],
  SalesRep = [],
  TaxType = [],
  DeliveringPlant = [],
  ChannelType = [],
  Currency = [],
  SubType = [],
  showNavigationButtons = true,
  approvers = [],
  positions = [],
  approverPositionTagging = [], 
  title = "Add New Customer",
}) {
  const [activeTab, setActiveTab] = useState("General Data");
  const [attachmentList, setAttachmentList] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(true);
  const [salesAreaRows, setSalesAreaRows] = useState([
    {
      id: Date.now(),
      SalesOrg: "",
      DistributionChannel: "",
      SalesDivision: "",
      PartnerFunction: "",
      Principal: "",
      Salesman: "",
      selected: false,
    },
  ]);

  useEffect(() => {
    if (!formData.EncodeOnWhatField) {
      onFormChange({
        target: {
          name: "EncodeOnWhatField",
          value: "SOLD TO",
        },
      });
    }
  }, []);

  useEffect(() => {
    // Parse pipe-separated values back into rows
    if (
      formData.SalesOrg ||
      formData.DistributionChannel ||
      formData.SalesDivision
    ) {
      const salesOrgs = formData.SalesOrg ? formData.SalesOrg.split("|") : [""];
      const distChannels = formData.DistributionChannel
        ? formData.DistributionChannel.split("|")
        : [""];
      const salesDivs = formData.SalesDivision
        ? formData.SalesDivision.split("|")
        : [""];
      const partnerFuncs = formData.PartnerFunction
        ? formData.PartnerFunction.split("|")
        : [""];
      const principals = formData.Principal
        ? formData.Principal.split("|")
        : [""];
      const salesmen = formData.Salesman ? formData.Salesman.split("|") : [""];

      // Get the maximum length
      const maxLength = Math.max(
        salesOrgs.length,
        distChannels.length,
        salesDivs.length,
        partnerFuncs.length,
        principals.length,
        salesmen.length,
      );

      // Create rows from the data
      const rows = [];
      for (let i = 0; i < maxLength; i++) {
        rows.push({
          id: Date.now() + i,
          SalesOrg: salesOrgs[i] || "",
          DistributionChannel: distChannels[i] || "",
          SalesDivision: salesDivs[i] || "",
          PartnerFunction: partnerFuncs[i] || "",
          Principal: principals[i] || "",
          Salesman: salesmen[i] || "",
          selected: false,
        });
      }

      setSalesAreaRows(
        rows.length > 0
          ? rows
          : [
              {
                id: Date.now(),
                SalesOrg: "",
                DistributionChannel: "",
                SalesDivision: "",
                PartnerFunction: "",
                Principal: "",
                Salesman: "",
                selected: false,
              },
            ],
      );
    }
  }, [
    formData.SalesOrg,
    formData.DistributionChannel,
    formData.SalesDivision,
    formData.PartnerFunction,
    formData.Principal,
    formData.Salesman,
  ]);

useEffect(() => {
  console.log('🔄 ========== APPROVER USEEFFECT START ==========');
  console.log('📋 formData.ApproverID:', formData.ApproverID);
  console.log('📋 formData.PositionID:', formData.PositionID);
  console.log('👥 Available approvers:', approvers);
  console.log('📍 Available positions:', positions);

  const approverData = formData.ApproverID || "";
  const positionData = formData.PositionID || "";

  // ✅ Only initialize if we have actual data
  if (approverData && approverData.trim() !== "") {
    const approverIDs = approverData
      .split("|")
      .filter((id) => id && id.trim());
    const positionIDs = positionData
      .split("|")
      .filter((id) => id && id.trim());

    console.log('✅ Parsed approver IDs:', approverIDs);
    console.log('✅ Parsed position IDs:', positionIDs);

    // Create rows based on the data
    const rows = approverIDs.map((approverId, index) => ({
      id: Date.now() + index,
      ApproverID: approverId.trim(),
      PositionID: positionIDs[index]?.trim() || "",
      selected: false,
    }));

    console.log('🎯 Setting approver rows:', rows);
    setApproverRows(rows);
  } else {
    console.log('⚠️ No approver data, keeping default empty row');
    setApproverRows([
      {
        id: Date.now(),
        ApproverID: "",
        PositionID: "",
        selected: false,
      },
    ]);
  }
  
  console.log('🔄 ========== APPROVER USEEFFECT END ==========');
}, [formData.ApproverID, formData.PositionID]);
  // ==================== Approvers====================

  const [approverRows, setApproverRows] = useState([
    {
      id: Date.now(),
      ApproverID: "",
      PositionID: "",
      selected: false,
    },
  ]);

  // ==================== SALES AREA ROW MANAGEMENT ====================
  const addSalesAreaRow = () => {
    const newRows = [
      ...salesAreaRows,
      {
        id: Date.now(),
        SalesOrg: "",
        DistributionChannel: "",
        SalesDivision: "",
        PartnerFunction: "",
        Principal: "",
        Salesman: "",
        selected: false,
      },
    ];
    setSalesAreaRows(newRows);

    // ✅ ADD THIS - Notify parent
    if (onSalesAreaChange) {
      onSalesAreaChange(newRows);
    }
  };

  const deleteSalesAreaRow = (id) => {
    if (salesAreaRows.length > 1) {
      const newRows = salesAreaRows.filter((row) => row.id !== id);
      setSalesAreaRows(newRows);

      // ✅ ADD THIS - Notify parent
      if (onSalesAreaChange) {
        onSalesAreaChange(newRows);
      }
    }
  };

  const handleSalesAreaRowChange = (id, fieldName, value) => {
    const updatedRows = salesAreaRows.map((row) =>
      row.id === id ? { ...row, [fieldName]: value } : row,
    );
    setSalesAreaRows(updatedRows);

    // ✅ ADD THIS - Notify parent component
    if (onSalesAreaChange) {
      onSalesAreaChange(updatedRows);
    }
  };

  useEffect(() => {
    fetchAttachments();
  }, []);

  const fetchAttachments = async () => {
    try {
      setLoadingAttachments(true);
      const { data, error } = await supabase
        .from("AttachmentInfo")
        .select("*")
        .order("Order", { ascending: true, nullsFirst: false })
        .order("id", { ascending: true });

      if (error) throw error;

      setAttachmentList(data || []);
    } catch (error) {
      console.error("Error fetching attachments:", error);
      setAttachmentList([]);
    } finally {
      setLoadingAttachments(false);
    }
  };

  // ==================== TAB MAPPING ====================
  const TAB_MAPPING = {
    "General Data": [
      "GENERAL DATA",
      "SOLD/BILL TO",
      "SHIP/DELIVER TO",
      "Contact",
      "CONTACT PERSON 1",
      "CONTACT PERSON 2",
      "Additional",
      "BRAND FLAGS",
    ],
    "Company Code Data": ["Classification"],
    "Sales Area Data": ["Sales"],
    Approval: ["APPROVERS"],
  };

  const MAIN_TABS = [
    "General Data",
    "Company Code Data",
    "Sales Area Data",
    "Approval",
  ];

  // ==================== UTILITIES ====================
  const groupedFields = allAvailableFields.reduce((acc, field) => {
    if (!acc[field.category]) acc[field.category] = [];
    acc[field.category].push(field);
    return acc;
  }, {});

  const getFieldsForTab = (tabName) => {
    const categories = TAB_MAPPING[tabName] || [];
    return categories.flatMap((cat) => groupedFields[cat] || []);
  };

  const handleTabNavigation = (direction) => {
    const currentIndex = MAIN_TABS.indexOf(activeTab);

    if (direction === "prev" && currentIndex > 0) {
      setActiveTab(MAIN_TABS[currentIndex - 1]);
    } else if (direction === "next" && currentIndex < MAIN_TABS.length - 1) {
      setActiveTab(MAIN_TABS[currentIndex + 1]);
    }
  };

  const isFirstTab = () => MAIN_TABS.indexOf(activeTab) === 0;
  const isLastTab = () => MAIN_TABS.indexOf(activeTab) === MAIN_TABS.length - 1;

 const isFieldDisabled = (field) => {
  const encodeValue = formData.EncodeOnWhatField;
  if (!encodeValue) return false;

  if (field.category === "SOLD/BILL TO") {
    // ✅ Disabled when SHIP TO/DELIVER TO is selected
    return encodeValue === "SHIP TO/DELIVER TO";
  }

  if (field.category === "SHIP/DELIVER TO") {
    // ✅ Disabled when SOLD TO/BILL TO is selected
    return encodeValue === "SOLD TO/BILL TO";
  }

  return false;
};

  // ==================== FIELD ENRICHMENT MAPPINGS ====================
  const FIELD_OPTION_MAPPINGS = {
    // General Data
    NatureOfUpdate: {
      data: NatureOfUpdate,
      code: "NatureOfUpdateCode",
      label: "NatureOfUpdate",
    },
    AccountGroup: {
      data: AccountGroup,
      code: "AccountGroupCode",
      label: "AccountGroup",
    },

    SBTitle: {
      data: SBTitle,
      code: "SBTitleCode",
      label: "SBTitle",
      withPipe: true,
    },
    SBTradeName: {
      data: SBTradeName,
      code: "SBTradeNameCode",
      label: "SBTradeName",
      withPipe: true,
    },

    // ✅ FIX: Change 'sdTitle' to match field name
    sdTitle: {
      data: SDTitle,
      code: "SDTitleCode",
      label: "SDTitle",
      withPipe: true,
    },
    sdDeliveryAddress: {
      data: SDDeliveryAddress,
      code: "SDDeliveryAddressCode",
      label: "SDDeliveryAddress",
      withPipe: true,
    },

    // Contact
    VATStatus: { data: VATStatus, code: "VATStatusCode", label: "VATStatus" },
    CollectionProcedure: {
      data: CollectionProcedure,
      code: "CollectionProcedureCode",
      label: "CollectionProcedure",
    },
    Ventilation: {
      data: Ventilation,
      code: "VentilationCode",
      label: "Ventilation",
    },

    // Additional
    CounteringPolicy: {
      data: CounteringPolicy,
      code: "CounteringPolicyCode",
      label: "CounteringPolicy",
    },

    // Company Code Data
    GoodReceivingHours: {
      data: GoodReceivingHours,
      code: "GoodReceivingHoursCode",
      label: "GoodReceivingHours",
    },
    SearchTerm: {
      data: SearchTerm,
      code: "SearchTermCode",
      label: "SearchTerm",
    },
    PaymentTerms: {
      data: PaymentTerms,
      code: "PaymentTermsCode",
      label: "PaymentTerms",
    },
    Authorization: {
      data: Authorization,
      code: "AuthorizationCode",
      label: "Authorization",
    },
    CollectingAgent: {
      data: CollectingAgent,
      code: "CollectingAgentCode",
      label: "CollectingAgent",
    },
    TermsOfPayment: {
      data: TermsOfPayment,
      code: "TermsOfPaymentCode",
      label: "TermsOfPayment",
    },
    ShippingCondition: {
      data: ShippingCondition,
      code: "ShippingConditionCode",
      label: "ShippingCondition",
    },
    DeliveryPriority: {
      data: DeliveryPriority,
      code: "DeliveryPriorityCode",
      label: "DeliveryPriority",
    },
    SalesGroup: {
      data: SalesGroup,
      code: "SalesGroupCode",
      label: "SalesGroup",
    },
    SalesOffice: {
      data: SalesOffice,
      code: "SalesOfficeCode",
      label: "SalesOffice",
    },
    SalesDistrict: {
      data: SalesDistrict,
      code: "SalesDistrictCode",
      label: "SalesDistrict",
    },
    CustomerClass: {
      data: CustomerClass,
      code: "CustomerClassCode",
      label: "CustomerClass",
    },
    CustomerGroup: {
      data: CustomerGroup,
      code: "CustomerGroupCode",
      label: "CustomerGroup",
    },
    CustomerChain: {
      data: CustomerChain,
      code: "CustomerChainCode",
      label: "CustomerChain",
    },
    SalesArea: { data: SalesArea, code: "SalesAreaCode", label: "SalesArea" },

    // ✅ NEW FIELDS
    OutletClass: {
      data: OutletClass,
      code: "OutletClassCode",
      label: "OutletClass",
    },
    CreditLimit: {
      data: CreditLimit,
      code: "CreditLimitCode",
      label: "CreditLimit",
    },
    SalesRep: { data: SalesRep, code: "SalesRepCode", label: "SalesRep" },
    TaxType: { data: TaxType, code: "TaxTypeCode", label: "TaxType" },
    DeliveringPlant: {
      data: DeliveringPlant,
      code: "DeliveringPlantCode",
      label: "DeliveringPlant",
    },
    ChannelType: {
      data: ChannelType,
      code: "ChannelTypeCode",
      label: "ChannelType",
    },
    Currency: { data: Currency, code: "CurrencyCode", label: "Currency" },
    SubType: { data: SubType, code: "SubTypeCode", label: "SubType" },
  };
  // ==================== HELPER FUNCTIONS ====================
  const enrichFieldWithOptions = (field) => {
    const mapping = FIELD_OPTION_MAPPINGS[field.name];
    if (!mapping) return field;

    // ✅ FIX: Filter out invalid data items before mapping
    const validData = (mapping.data || []).filter((item) => {
      // Check if item exists and has both code and label properties
      if (!item) return false;

      const hasCode =
        item[mapping.code] !== undefined && item[mapping.code] !== null;
      const hasLabel =
        item[mapping.label] !== undefined && item[mapping.label] !== null;

      return hasCode && hasLabel;
    });

    return {
      ...field,
      options: validData.map((item) => ({
        value: mapping.withPipe
          ? `${item[mapping.code]}|${item[mapping.label]}`
          : item[mapping.code],
        label: String(item[mapping.label]), // ✅ Convert to string to ensure it's always a string
      })),
    };
  };

  const renderFieldGrid = (fields, columns = 3, addressProps = {}) => {
    // Map column numbers to actual Tailwind classes
    const gridColsClass =
      {
        2: "md:grid-cols-2",
        3: "md:grid-cols-3",
        4: "md:grid-cols-4",
        5: "md:grid-cols-5",
      }[columns] || "md:grid-cols-3";

    return (
      <div className={`grid grid-cols-1 ${gridColsClass} gap-4`}>
        {fields.map((field) => (
          <FormField
            key={field.name}
            field={enrichFieldWithOptions(field)}
            value={formData[field.name] || ""}
            onChange={onFormChange}
            disabled={readOnly}
            {...addressProps}
          />
        ))}
      </div>
    );
  };

  const renderSalesAreaDropdown = (
    row,
    fieldName,
    label,
    dataSource,
    codeKey,
    labelKey,
  ) => {
    // ✅ FIX: Filter out invalid items from dataSource
    const validOptions = (dataSource || [])
      .filter((item) => item && item[codeKey] && item[labelKey])
      .map((item) => ({
        value: item[codeKey],
        label: String(item[labelKey]), // ✅ Convert to string
      }));

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
        <FormField
          field={{
            type: "dropdown",
            name: `${fieldName}_${row.id}`,
            options: validOptions,
          }}
          value={row[fieldName] || ""}
          onChange={(e) =>
            handleSalesAreaRowChange(row.id, fieldName, e.target.value)
          }
          disabled={readOnly}
        />
      </div>
    );
  };

  // ==================== RENDER SECTIONS ====================
  const renderGeneralDataTab = () => {
    const generalFields = groupedFields["GENERAL DATA"] || [];
    const contactFields = groupedFields["Contact"] || [];
    const contact1Fields = groupedFields["CONTACT PERSON 1"] || [];
    const contact2Fields = groupedFields["CONTACT PERSON 2"] || [];
    const additionalFields = groupedFields["Additional"] || [];
    const brandFields = groupedFields["BRAND FLAGS"] || [];
    const soldToFields = groupedFields["SOLD/BILL TO"] || [];
    const shipToFields = groupedFields["SHIP/DELIVER TO"] || [];

    const soldToDisabled =
      soldToFields.length > 0 && isFieldDisabled(soldToFields[0]);
    const shipToDisabled =
      shipToFields.length > 0 && isFieldDisabled(shipToFields[0]);

    return (
      // ==================== SECTION A ====================

      <div className="space-y-8">
        {/* Section A - General Info */}
        <div className="bg-blue-600 text-white text-center py-3 mb-6 font-semibold uppercase rounded">
          SECTION A
        </div>

        {/* Date and Effectivity Date - 2 columns, compact */}
        <div className="grid grid-cols-2 gap-6 mb-4">
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Date
            </label>
            <input
              type="date"
              name="Date"
              value={formData.Date || ""}
              onChange={onFormChange}
              disabled={readOnly}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium text-gray-700">
              Effectivity Date
            </label>
            <input
              type="date"
              name="EffectivityDate"
              value={formData.EffectivityDate || ""}
              onChange={onFormChange}
              disabled={readOnly}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Nature of Update and Account Group - 2 columns */}
        <div className="grid grid-cols-2 gap-6 mb-4">
          <FormField
            field={enrichFieldWithOptions(
              FIELD_DEFINITIONS.find((f) => f.name === "NatureOfUpdate"),
            )}
            value={formData.NatureOfUpdate || ""}
            onChange={onFormChange}
            disabled={readOnly}
          />
          <FormField
            field={enrichFieldWithOptions(
              FIELD_DEFINITIONS.find((f) => f.name === "AccountGroup"),
            )}
            value={formData.AccountGroup || ""}
            onChange={onFormChange}
            disabled={readOnly}
          />
        </div>
        {/* Encode on What Field - Radio Buttons */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Encode on What Field
          </label>
          <div className="flex gap-4">
            <label className="flex items-center space-x-2 p-3 border rounded hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="EncodeOnWhatField"
                value="SOLD TO/BILL TO"
                checked={formData.EncodeOnWhatField === "SOLD TO/BILL TO"}
                onChange={onFormChange}
                disabled={readOnly}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">SOLD/BILL TO</span>
            </label>
            <label className="flex items-center space-x-2 p-3 border rounded hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="EncodeOnWhatField"
                value="SHIP TO/DELIVER TO"
                checked={formData.EncodeOnWhatField === "SHIP TO/DELIVER TO"}
                onChange={onFormChange}
                disabled={readOnly}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">SHIP/DELIVER TO</span>
            </label>
          </div>
        </div>

        {/* Address Section - Side by Side */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* SOLD/BILL TO */}
          <div
            className={`border rounded-lg p-4 ${soldToDisabled ? "opacity-50" : ""}`}
          >
            <div className="bg-blue-600 text-white text-center font-semibold py-2.5 -mx-4 -mt-4 mb-4 rounded-t-lg text-sm">
              SOLD/BILL TO{" "}
              {soldToDisabled && <span className="text-xs">(Disabled)</span>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {soldToFields.map((field) => (
                <FormField
                  key={field.name}
                  field={enrichFieldWithOptions(field)}
                  value={formData[field.name] || ""}
                  onChange={onFormChange}
                  phRegions={phRegions}
                  phProvinces={sbProvinces}
                  phCities={sbCities}
                  phBarangays={sbBarangays}
                  disabled={soldToDisabled || readOnly}
                />
              ))}
            </div>
          </div>

          {/* SHIP/DELIVER TO */}
          <div
            className={`border rounded-lg p-4 ${shipToDisabled ? "opacity-50" : ""}`}
          >
            <div className="bg-blue-600 text-white text-center font-semibold py-3 -mx-4 -mt-4 mb-4 rounded-t-lg">
              SHIP/DELIVER TO{" "}
              {shipToDisabled && <span className="text-xs">(Disabled)</span>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {shipToFields.map((field) => (
                <FormField
                  key={field.name}
                  field={enrichFieldWithOptions(field)}
                  value={formData[field.name] || ""}
                  onChange={onFormChange}
                  phRegions={phRegions}
                  phProvinces={sdProvinces}
                  phCities={sdCities}
                  phBarangays={sdBarangays}
                  disabled={shipToDisabled || readOnly}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Contact Info Section */}
        {contactFields.length > 0 && renderFieldGrid(contactFields, 4)}
        {/* Additional Fields */}
        {additionalFields.length > 0 && renderFieldGrid(additionalFields, 4)}

        {/* Contact Persons - Side by Side */}
        {(contact1Fields.length > 0 || contact2Fields.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contact Person 1 */}
            <div className="border rounded-lg p-4">
              <div className="bg-blue-600 text-white text-center font-semibold py-3 -mx-4 -mt-4 mb-4 rounded-t-lg">
                CONTACT PERSON 1
              </div>
              <div className="grid grid-cols-2 gap-3">
                {contact1Fields.map((field) => (
                  <FormField
                    key={field.name}
                    field={enrichFieldWithOptions(field)}
                    value={formData[field.name] || ""}
                    onChange={onFormChange}
                    disabled={readOnly}
                  />
                ))}
              </div>
            </div>

            {/* Contact Person 2 
            <div className="border rounded-lg p-4">
              <div className="bg-blue-600 text-white text-center font-semibold py-3 -mx-4 -mt-4 mb-4 rounded-t-lg">
                CONTACT PERSON 2
              </div>
        <div className="grid grid-cols-2 gap-3">
                {contact2Fields.map((field) => (
                  <FormField
                    key={field.name}
                    field={enrichFieldWithOptions(field)}
                    value={formData[field.name] || ""}
                    onChange={onFormChange}
                    disabled={readOnly} 
                  />
                ))}
              </div>
            </div>*/}
          </div>
        )}

        {/* Brand Flags
        {brandFields.length > 0 && (
          <div>
            <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
              BRAND FLAGS
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {brandFields.map((field) => (
                <label
                  key={field.name}
                  className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:bg-blue-50 hover:border-blue-400 cursor-pointer transition-all duration-200 bg-white"
                >
                  <input
                    type="checkbox"
                    name={field.name}
                    checked={formData[field.name] || false}
                    onChange={(e) => onFormChange({
                      target: {
                        name: field.name,
                        value: e.target.checked
                      }
                    })}
                    disabled={readOnly}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="font-medium text-gray-700 select-none">
                    {field.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
*/}
        {/* Attachments Section */}
        <div>
          <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
            ATTACHMENTS
          </div>
          <div className="space-y-2 text-gray-700">
            <p className="font-medium">Please attach with your application:</p>
            {loadingAttachments ? (
              <p className="text-sm text-gray-500">Loading attachments...</p>
            ) : attachmentList.length > 0 ? (
              <ol className="list-decimal list-inside space-y-1 ml-2">
                {attachmentList.map((attachment) => (
                  <li key={attachment.id}>{attachment.AttachmentInfo}</li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-gray-500 italic">
                No attachment requirements set up yet.
              </p>
            )}
            <div className="mt-4">
              <input
                type="file"
                disabled={readOnly}
                className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded file:border-0
                file:text-sm file:font-semibold
                file:bg-yellow-400 file:text-gray-700
                hover:file:bg-yellow-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };
  // ==================== SECTION B ====================

  const renderCompanyCodeTab = () => {
    const fields = getFieldsForTab("Company Code Data");

    return (
      <div>
        <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
          SECTION B
        </div>
        {renderFieldGrid(fields, 3)}
      </div>
    );
  };
  // ==================== SECTION C ====================

  const renderSalesAreaTab = () => {
    return (
      <div>
        <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
          SECTION C - SALES AREA DATA
        </div>

        {/* Add/Delete Row Buttons */}
        {!readOnly && (
          <div className="flex justify-end gap-2 mb-4">
            <button
              onClick={addSalesAreaRow}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition font-semibold flex items-center gap-2"
            >
              Add Row
            </button>
            <button
              onClick={() =>
                salesAreaRows.length > 1 &&
                deleteSalesAreaRow(salesAreaRows[salesAreaRows.length - 1].id)
              }
              disabled={salesAreaRows.length <= 1}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Delete Row
            </button>
          </div>
        )}

        {/* Dynamic Rows */}
        <div className="space-y-6">
          {salesAreaRows.map((row, index) => (
            <div key={row.id} className="border rounded-lg p-4 bg-gray-50">
              {/* Row Header with Checkbox */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                    checked={row.selected || false}
                    onChange={(e) =>
                      handleSalesAreaRowChange(
                        row.id,
                        "selected",
                        e.target.checked,
                      )
                    }
                    disabled={readOnly}
                  />
                  <span className="font-semibold text-gray-700">
                    Row {index + 1}
                  </span>
                </div>
                {!readOnly && salesAreaRows.length > 1 && (
                  <button
                    onClick={() => deleteSalesAreaRow(row.id)}
                    className="text-red-500 hover:text-red-700 font-semibold"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Column Headers */}
              <div className="grid grid-cols-3 gap-4 mb-2">
                <div className="font-semibold text-center bg-blue-600 text-white py-2 rounded">
                  Sales Org/Distribution 
                </div>
                <div className="font-semibold text-center bg-blue-600 text-white py-2 rounded">
                3PL Division/Partner Function
                </div>
                <div className="font-semibold text-center bg-blue-600 text-white py-2 rounded">
                  Principal/Salesman
                </div>
              </div>

              {/* Row Fields */}
              <div className="grid grid-cols-3 gap-4">
                {/* Column 1 */}
                <div className="space-y-3">
                  {renderSalesAreaDropdown(
                    row,
                    "SalesOrg",
                    "Sales Organization",
                    SalesOrg,
                    "SalesOrgCode",
                    "SalesOrg",
                  )}
                  {renderSalesAreaDropdown(
                    row,
                    "DistributionChannel",
                    "Distribution Channel",
                    DistributionChannel,
                    "DistributionChannelCode",
                    "DistributionChannel",
                  )}
                </div>

                {/* Column 2 */}
                <div className="space-y-3">
                  {renderSalesAreaDropdown(
                    row,
                    "SalesDivision",
                      "3PL Division",
                    SalesDivision,
                    "SalesDivisionCode",
                    "SalesDivision",
                  )}
                  {renderSalesAreaDropdown(
                    row,
                    "PartnerFunction",
                    "Partner Function",
                    PartnerFunction,
                    "PartnerFunctionCode",
                    "PartnerFunction",
                  )}
                </div>

                {/* Column 3 */}
                <div className="space-y-3">
                  {renderSalesAreaDropdown(
                    row,
                    "Principal",
                    "Principal",
                    Principal,
                    "PrincipalCode",
                    "Principal",
                  )}
                  {renderSalesAreaDropdown(
                    row,
                    "Salesman",
                    "Salesman",
                    Salesman,
                    "SalesmanCode",
                    "Salesman",
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CG1-CG5 and Incoterms Section - OUTSIDE the loop, appears ONCE only */}
        <div className="border rounded-lg p-4 bg-white mt-6">
          <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
            CUSTOMER GROUPS & INCOTERMS
          </div>

          <div className="space-y-3">
            {/* CG1 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG1 Code
                </label>
                <input
                  type="text"
                  value={formData.CG1Code || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG1 Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "CG1Code",
                    options: CG1.map((item) => ({
                      value: item.CG1Code,
                      label: item.CG1,
                    })),
                  }}
                  value={formData.CG1Code || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>

            {/* CG2 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG2 Code
                </label>
                <input
                  type="text"
                  value={formData.CG2Code || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG2 Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "CG2Code",
                    options: CG2.map((item) => ({
                      value: item.CG2Code,
                      label: item.CG2,
                    })),
                  }}
                  value={formData.CG2Code || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>

            {/* CG3 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG3 Code
                </label>
                <input
                  type="text"
                  value={formData.CG3Code || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG3 Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "CG3Code",
                    options: CG3.map((item) => ({
                      value: item.CG3Code,
                      label: item.CG3,
                    })),
                  }}
                  value={formData.CG3Code || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>

            {/* CG4 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG4 Code
                </label>
                <input
                  type="text"
                  value={formData.CG4Code || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG4 Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "CG4Code",
                    options: CG4.map((item) => ({
                      value: item.CG4Code,
                      label: item.CG4,
                    })),
                  }}
                  value={formData.CG4Code || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>

            {/* CG5 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG5 Code
                </label>
                <input
                  type="text"
                  value={formData.CG5Code || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CG5 Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "CG5Code",
                    options: CG5.map((item) => ({
                      value: item.CG5Code,
                      label: item.CG5,
                    })),
                  }}
                  value={formData.CG5Code || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>

            {/* Incoterms */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Incoterms Code
                </label>
                <input
                  type="text"
                  value={formData.Incoterms || ""}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Incoterms Name
                </label>
                <FormField
                  field={{
                    type: "dropdown",
                    name: "Incoterms",
                    options: Incoterms.map((item) => ({
                      value: item.IncotermsCode,
                      label: item.Incoterms,
                    })),
                  }}
                  value={formData.Incoterms || ""}
                  onChange={onFormChange}
                  disabled={readOnly}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const addApproverRow = () => {
    const newRows = [
      ...approverRows,
      {
        id: Date.now(),
        ApproverID: "",
        PositionID: "",
        selected: false,
      },
    ];
    setApproverRows(newRows);

    if (onApproverChange) {
      onApproverChange(newRows);
    }
  };

  const deleteApproverRow = (id) => {
    if (approverRows.length > 1) {
      const newRows = approverRows.filter((row) => row.id !== id);
      setApproverRows(newRows);

      if (onApproverChange) {
        onApproverChange(newRows);
      }
    }
  };


const getPositionsForApprover = (approverId) => {
  console.log('🔍 ========== GET POSITIONS START ==========');
  console.log('🔍 approverId:', approverId);
  console.log('📋 Available taggings:', approverPositionTagging);
  console.log('📍 Available positions:', positions);
  
  if (!approverId || approverId === "") {
    console.log('⚠️ No approver selected, returning all positions');
    console.log('🔍 ========== GET POSITIONS END ==========');
    return positions;
  }

  // ✅ Convert to number for comparison
  const approverIdNum = parseInt(approverId);
  console.log('🔢 Converted approver ID to number:', approverIdNum);
  
  // ✅ Filter taggings by ApproverID
  const taggings = approverPositionTagging.filter(
    (tag) => tag.ApproverID === approverIdNum
  );

  console.log('✅ Filtered taggings:', taggings);

  if (taggings.length === 0) {
    console.log('⚠️ No taggings found, returning all positions');
    console.log('🔍 ========== GET POSITIONS END ==========');
    return positions;
  }

  // ✅ Get position IDs from taggings
  const positionIds = taggings.map((tag) => tag.PositionID);
  console.log('📍 Position IDs to filter:', positionIds);

  // ✅ Filter positions by ID
  const filteredPositions = positions.filter((pos) => 
    positionIds.includes(pos.id)
  );
  
  console.log('✅ Filtered positions:', filteredPositions);
  console.log('🔍 ========== GET POSITIONS END ==========');

  return filteredPositions;
};

  // ==================== FIX 3: UPDATE handleApproverRowChange ====================
  const handleApproverRowChange = (id, fieldName, value) => {
    const updatedRows = approverRows.map((row) => {
      if (row.id === id) {
        const newRow = { ...row, [fieldName]: value };

        if (fieldName === "ApproverID") {
          const availablePositions = getPositionsForApprover(value);

          // ✅ Use position ID
          if (availablePositions.length === 1) {
            newRow.PositionID = availablePositions[0].id;
          } else {
            newRow.PositionID = "";
          }
        }

        return newRow;
      }
      return row;
    });

    setApproverRows(updatedRows);

    if (onApproverChange) {
      onApproverChange(updatedRows);
    }
  };

  // ==================== SECTION D ====================
 const renderApprovalTab = () => {
  console.log('🎨 ========== RENDER APPROVAL TAB ==========');
  console.log('📋 Current approver rows:', approverRows);
  
  const getAvailableApproversForRow = (currentRowId) => {
    const selectedIds = approverRows
      .filter(row => row.id !== currentRowId)
      .map(row => row.ApproverID)
      .filter(id => id && id.trim() !== "");

    return approvers.filter(approver => 
      !selectedIds.includes(String(approver.id))
    );
  };

  const allSelectedCount = approverRows.filter(row => row.ApproverID).length;
  const totalApprovers = approvers.length;

  return (
    <div>
      <div className="bg-blue-600 text-white text-center font-semibold py-3 mb-4 rounded">
        SECTION D - APPROVERS
      </div>

      {/* ✅ Show info if running out of approvers */}
      {allSelectedCount >= totalApprovers && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
          <div className="flex items-center">
            <span className="text-yellow-800 font-medium">
              ⚠️ All available approvers have been assigned. 
              Delete a row to reassign.
            </span>
          </div>
        </div>
      )}

      {!readOnly && (
        <div className="flex justify-end gap-2 mb-4">
          <button
            onClick={addApproverRow}
            disabled={allSelectedCount >= totalApprovers} // ✅ Disable if no more approvers
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            title={
              allSelectedCount >= totalApprovers 
                ? "No more approvers available" 
                : "Add Approver"
            }
          >
            Add Approver
          </button>
          <button
            onClick={() =>
              approverRows.length > 1 &&
              deleteApproverRow(approverRows[approverRows.length - 1].id)
            }
            disabled={approverRows.length <= 1}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Delete Approver
          </button>
        </div>
      )}

      <div className="space-y-6">
        {approverRows.map((row, index) => {
          const availableApprovers = getAvailableApproversForRow(row.id);
          
          return (
            <div key={row.id} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-700">
                    Approver {index + 1}
                  </span>
                  {/* ✅ Show count of available approvers */}
                  <span className="text-xs text-gray-500">
                    ({availableApprovers.length} available)
                  </span>
                </div>
                {!readOnly && approverRows.length > 1 && (
                  <button
                    onClick={() => deleteApproverRow(row.id)}
                    className="text-red-500 hover:text-red-700 font-bold text-xl"
                    title="Remove Approver"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  field={{
                    type: "dropdown",
                    name: `ApproverID_${row.id}`,
                    label: "Approver",
                    options: availableApprovers.map((approver) => ({
                      value: String(approver.id),
                      label: approver.Approver,
                    })),
                  }}
                  value={row.ApproverID || ""}
                  onChange={(e) =>
                    handleApproverRowChange(
                      row.id,
                      "ApproverID",
                      e.target.value,
                    )
                  }
                  disabled={readOnly}
                />

                <FormField
                  field={{
                    type: "dropdown",
                    name: `PositionID_${row.id}`,
                    label: "Position",
                    options: getPositionsForApprover(row.ApproverID).map(
                      (position) => ({
                        value: String(position.id),
                        label: position.Position,
                      }),
                    ),
                  }}
                  value={row.PositionID || ""}
                  onChange={(e) =>
                    handleApproverRowChange(
                      row.id,
                      "PositionID",
                      e.target.value,
                    )
                  }
                  disabled={readOnly || !row.ApproverID}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
  // ==================== MAIN RENDER ====================
  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-6">{title}</h2>
      {readOnly && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex items-center">
            <span className="text-yellow-800 font-medium">
              ⚠️ This record is in read-only mode and cannot be edited.
            </span>
          </div>
        </div>
      )}
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-4 overflow-x-auto">
          {MAIN_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm transition ${
                activeTab === tab
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Active Tab Content */}
      <div className="mb-8">
        {activeTab === "General Data" && renderGeneralDataTab()}
        {activeTab === "Company Code Data" && renderCompanyCodeTab()}
        {activeTab === "Sales Area Data" && renderSalesAreaTab()}
        {activeTab === "Approval" && renderApprovalTab()}
      </div>

      {/* Navigation Buttons */}
      {allAvailableFields.length > 0 && showNavigationButtons && (
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => handleTabNavigation("prev")}
            disabled={isFirstTab()}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            ← Previous
          </button>

          {!readOnly && (
            <div className="flex gap-3">
              <button
                className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
                onClick={onClear}
              >
                Clear Form
              </button>

              {/* ✅ NEW: Save as Draft button */}
              {activeTab === "Approval" && (
                <>
                  <button
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    onClick={onSaveDraft}
                  >
                    💾 Save as Draft
                  </button>

                  <button
                    className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition"
                    onClick={onSave}
                    disabled={
                      saving ||
                      !approverRows.some(
                        (row) => row.ApproverID && row.PositionID,
                      )
                    }
                  >
                    {saving ? "Saving..." : "Save Customer"}
                  </button>
                </>
              )}
            </div>
          )}

          <button
            onClick={() => handleTabNavigation("next")}
            disabled={isLastTab()}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
