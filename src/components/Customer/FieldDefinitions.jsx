
export const FIELD_DEFINITIONS = [
  // ==================== GENERAL DATA (SECTION A) ====================
  { type: "input", label: "Date", name: "Date", category: "GENERAL DATA" },
  { type: "input", label: "Effectivity Date", name: "EffectivityDate", category: "GENERAL DATA" },
  { type: "dropdown", label: "Nature of Update", name: "NatureOfUpdate", options: [], category: "GENERAL DATA" },
  { type: "dropdown", label: "Account Group", name: "AccountGroup", options: [], category: "GENERAL DATA" },
  { type: "radio", label: "Encode on What Field", name: "EncodeOnWhatField", options: [
  { value: "SOLD TO/BILL TO", label: "SOLD TO/BILL TO" },
  { value: "SHIP TO/DELIVER TO", label: "SHIP TO/DELIVER TO" }
], category: "GENERAL DATA" },
  // ==================== SOLD/BILL TO ====================

  { type: "input", label: "Company Name", name: "sbCompanyName", category: "SOLD/BILL TO" },
  { type: "dropdown", label: "Title", name: "SBTitle", options: [], category: "SOLD/BILL TO" },
  { type: "input", label: "BIR Registered Name", name: "sbBIRRegisteredName", category: "SOLD/BILL TO" },
  { type: "input", label: "Business Name", name: "sbBusinessName", category: "SOLD/BILL TO" },
  { type: "input", label: "Business Style", name: "sbBusinessStyle", category: "SOLD/BILL TO" },
  { type: "input", label: "Branch", name: "sbBranch", category: "SOLD/BILL TO" },
  { type: "ph-region", label: "Region", name: "sbRegion", category: "SOLD/BILL TO" },
  { type: "ph-province", label: "Province", name: "sbCounty", category: "SOLD/BILL TO" },
  { type: "ph-city", label: "City", name: "sbCity", category: "SOLD/BILL TO" },
  { type: "ph-barangay", label: "District", name: "sbDistrict", category: "SOLD/BILL TO" },
  { type: "input", label: "Street 1", name: "sbStreet1", category: "SOLD/BILL TO" },
  { type: "input", label: "Address", name: "sbAddress", category: "SOLD/BILL TO", readOnly: true },
  { type: "input", label: "Postal Code", name: "sbPostalCode", category: "SOLD/BILL TO", readOnly: true },
  { type: "input", label: "Buying Schedule", name: "sbBuyingSchedule", category: "SOLD/BILL TO" },
  { type: "input", label: "Delivery Schedule", name: "sbDeliverySchedule", category: "SOLD/BILL TO" },
  { type: "input", label: "Collection Schedule", name: "sbCollectionSchedule", category: "SOLD/BILL TO" },

  //un-used fields
  { type: "input", label: "Sold to ID", name: "sbSoldToID", category: "SOLD/BILL TO" }, //new
  { type: "input", label: "Bill to ID", name: "sbBillToID", category: "SOLD/BILL TO" }, //new
  { type: "dropdown", label: "Customer", name: "sbCustomer", category: "SOLD/BILL TO" }, //new
  { type: "dropdown", label: "Address Line1", name: "sbAddressLine1", category: "SOLD/BILL TO" }, //new
  { type: "dropdown", label: "Address Line2", name: "sbAddressLine2", category: "SOLD/BILL TO" }, //new
  { type: "dropdown", label: "Customer Type ID", name: "sbCustomerTypeID", category: "SOLD/BILL TO" }, //new
  { type: "input", label: "Bill to ID", name: "sbBillToID", category: "SOLD/BILL TO" }, //new
  { type: "dropdown", label: "Trade Name", name: "SBTradeName", category: "SOLD/BILL TO" }, 
  { type: "input", label: "Building", name: "sbBldg", category: "SOLD/BILL TO" },
  { type: "input", label: "Room", name: "sbRoom", category: "SOLD/BILL TO" },
  { type: "input", label: "Floor", name: "sbFloor", category: "SOLD/BILL TO" },
  { type: "input", label: "Street 2", name: "sbStreet2", category: "SOLD/BILL TO" },
  { type: "input", label: "Street 3", name: "sbStreet3", category: "SOLD/BILL TO" },
  { type: "input", label: "House No", name: "sbHouseNo", category: "SOLD/BILL TO" },
  { type: "input", label: "Transport Zone", name: "sbTransportZone", category: "SOLD/BILL TO" },
  { type: "input", label: "Landmark", name: "sbLandmark", category: "SOLD/BILL TO" },


  // ==================== SHIP/DELIVER TO ====================
  { type: "input", label: "Customer Name", name: "sdCustomerName", category: "SHIP/DELIVER TO" },
  { type: "dropdown", label: "Title", name: "sdTitle", options: [], category: "SHIP/DELIVER TO" },
  { type: "input", label: "BIR Registered Name", name: "sdBIRRegisteredName", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Business Name", name: "sdBusinessName", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Business Style", name: "sdBusinessStyle", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Branch", name: "sdBranch", category: "SHIP/DELIVER TO" },
  { type: "ph-region", label: "Region", name: "sdRegion", category: "SHIP/DELIVER TO" },
  { type: "ph-province", label: "Province", name: "sdCounty", category: "SHIP/DELIVER TO" },
  { type: "ph-city", label: "City", name: "sdCity", category: "SHIP/DELIVER TO" },
  { type: "ph-barangay", label: "District", name: "sdDistrict", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Street 1", name: "sdStreet1", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Address", name: "sdAddress", category: "SHIP/DELIVER TO", readOnly: true },
  { type: "input", label: "Postal Code", name: "sdPostalCode", category: "SHIP/DELIVER TO", readOnly: true },
  { type: "input", label: "Buying Schedule", name: "sdBuyingSchedule", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Delivery Schedule", name: "sdDeliverySchedule", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Collection Schedule", name: "sdCollectionSchedule", category: "SHIP/DELIVER TO" },

  //un-used fields
  { type: "inputModal", label: "Delivery Address", name: "sdDeliveryAddress", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Building", name: "sdBldg", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Room", name: "sdRoom", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Floor", name: "sdFloor", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Street 2", name: "sdStreet2", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Street 3", name: "sdStreet3", category: "SHIP/DELIVER TO" },
  { type: "input", label: "House No", name: "sdHouseNo", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Transport Zone", name: "sdTransportZone", category: "SHIP/DELIVER TO" },
  { type: "input", label: "Landmark", name: "sdLandmark", category: "SHIP/DELIVER TO" },


  // ==================== CONTACT INFO ====================
  { type: "dropdown", label: "Collection Procedure", name: "CollectionProcedure", options: [], category: "Contact" },
  { type: "dropdown", label: "Ventilation", name: "Ventilation", options: [], category: "Contact" },
  { type: "input", label: "No. of Check-out Counter", name: "NoOfCheckOut", inputType: "number", category: "Contact" },
  { type: "input", label: "TIN Number", name: "TINNumber", category: "Contact" },
  { type: "dropdown", label: "VAT Status", name: "VATStatus", options: [], category: "Contact" },
  { type: "input", label: "FAX Number", name: "FAXNumber", category: "Contact" },
  { type: "input", label: "Telephone Number", name: "TelephoneNumber", category: "Contact" },
  { type: "input", label: "Mobile Number", name: "MobileNumber", category: "Contact" },

  // ==================== CONTACT PERSON 1 ====================
  { type: "input", label: "Contact Name", name: "cust1ContactName", category: "CONTACT PERSON 1" },
  { type: "input", label: "Title / Position", name: "cust1Title", category: "CONTACT PERSON 1" },
  { type: "input", label: "Telephone / Mobile Number", name: "cust1Telephone", category: "CONTACT PERSON 1" },
  { type: "input", label: "FAX Number", name: "cust1FAX", category: "CONTACT PERSON 1" },

  // ==================== CONTACT PERSON 2 ====================
  { type: "input", label: "Contact Name", name: "cust2ContactName", category: "CONTACT PERSON 2" },
  { type: "input", label: "Title / Position", name: "cust2Title", category: "CONTACT PERSON 2" },
  { type: "input", label: "Telephone / Mobile Number", name: "cust2Telephone", category: "CONTACT PERSON 2" },
  { type: "input", label: "FAX Number", name: "cust2FAX", category: "CONTACT PERSON 2" },

  // ==================== ADDITIONAL ====================
  { type: "input", label: "Estimated Purchases per Month (in Peso)", name: "EstimatedPurchases", category: "Additional" },
  { type: "input", label: "Price List", name: "PriceList", category: "Additional" },
  { type: "dropdown", label: "Countering Policy", name: "CounteringPolicy", category: "Additional" },
  { type: "input", label: "Store Format", name: "StoreFormat", category: "Additional" },

  // ==================== BRAND FLAGS ====================
  { type: "checkbox", label: "Benby", name: "isBenby", category: "BRAND FLAGS" },
  { type: "checkbox", label: "Gymboree", name: "isGymboree", category: "BRAND FLAGS" },
  { type: "checkbox", label: "Brandlines", name: "isBrandlines", category: "BRAND FLAGS" },
  { type: "checkbox", label: "Box and Basics", name: "isBnB", category: "BRAND FLAGS" },
  { type: "checkbox", label: "Solid 5", name: "isSolidFive", category: "BRAND FLAGS" },

  // ==================== COMPANY CODE DATA (SECTION B) ====================
  
  { type: "dropdown", label: "Authorization", name: "Authorization", options: [], category: "Classification" },
  { type: "input",    label: "Account Memo", name: "AccountMemo", rows: 3, category: "Classification" },
  { type: "dropdown", label: "Collecting Agent", name: "CollectingAgent", options: [], category: "Classification" },
  { type: "dropdown", label: "Customer Chain", name: "CustomerChain", options: [], category: "Classification" },
  { type: "dropdown", label: "Customer Group", name: "CustomerGroup", options: [], category: "Classification" },
  { type: "dropdown", label: "Customer Class", name: "CustomerClass", options: [], category: "Classification" },
  { type: "dropdown", label: "Credit Limit", name: "CreditLimit", options: [], category: "Classification" },
  { type: "dropdown", label: "Delivery Priority", name: "DeliveryPriority", options: [], category: "Classification" },
  { type: "dropdown", label: "Good Receiving Hours", name: "GoodReceivingHours", category: "Classification" },
  { type: "dropdown", label: "Outlet Class/Chanel", name: "OutletClass", options: [], category: "Classification" },
  { type: "dropdown", label: "Sales Area", name: "SalesArea", options: [], category: "Classification" },
  { type: "dropdown", label: "Sales District", name: "SalesDistrict", options: [], category: "Classification" },
  { type: "dropdown", label: "Sales Group", name: "SalesGroup", options: [], category: "Classification" },
  { type: "dropdown", label: "Sales Office", name: "SalesOffice", options: [], category: "Classification" },
  { type: "dropdown", label: "Sales Rep", name: "SalesRep", options: [], category: "Classification" },
  { type: "dropdown", label: "Shipping Condition", name: "ShippingCondition", options: [], category: "Classification" },
  { type: "dropdown", label: "Payment Terms", name: "PaymentTerms", options: [], category: "Classification" },
  { type: "dropdown", label: "Terms of Payment", name: "TermsOfPayment", options: [], category: "Classification" },
  { type: "dropdown", label: "Tax Type", name: "TaxType", options: [], category: "Classification" },  { type: "input",    label: "Special Instruction", name: "SpecialInstruction", rows: 3, category: "Classification" },
  { type: "input",    label: "CMF Code", name: "CMFCode", category: "Classification", readOnly: true , },

   //  { type: "dropdown", label: "Terms of Payment", name: "TermsOfPayment", options: [], category: "Classification" },
   // { type: "dropdown", label: "Region", name: "Region", options: [], category: "Classification" },
   //{ type: "dropdown", label: "Search Term", name: "SearchTerm", options: [], category: "Classification" },

  // ==================== SALES AREA DATA (SECTION C) ====================
{ type: "dropdown", label: "Sales Org", name: "SalesOrg", options: [], category: "Sales" },
{ type: "dropdown", label: "Distribution Channel", name: "DistributionChannel", options: [], category: "Sales" },
{ type: "dropdown", label: "3PL Division/Distributor", name: "SalesDivision", options: [], category: "Sales" },
{ type: "dropdown", label: "Partner Function", name: "PartnerFunction", options: [], category: "Sales" },
{ type: "dropdown", label: "DM/ADM/KAM", name: "Principal", options: [], category: "Sales" },
{ type: "dropdown", label: "PSP", name: "Salesman", options: [], category: "Sales" },
{ type: "dropdown", label: "Delivering Plant", name: "DeliveringPlant", options: [], category: "Sales" },
{ type: "dropdown", label: "Channel Type", name: "ChannelType", options: [], category: "Sales" },
{ type: "dropdown", label: "Currency", name: "Currency", options: [], category: "Sales" },
{ type: "dropdown", label: "Incoterms", name: "Incoterms", options: [], category: "Sales" },
{ type: "dropdown", label: "Incoterms Description", name: "Incoterms_Desc", options: [], category: "Sales" },
{ type: "dropdown", label: "CG1 Code", name: "CG1Code", category: "Sales" },
{ type: "dropdown", label: "CG2 Code", name: "CG2Code", category: "Sales" },
{ type: "dropdown", label: "CG3 Code", name: "CG3Code", category: "Sales" },
{ type: "dropdown", label: "CG4 Code", name: "CG4Code", category: "Sales" },
{ type: "dropdown", label: "CG5 Code", name: "CG5Code", category: "Sales" },
{ type: "dropdown", label: "Sub Type", name: "SubType", category: "Sales" },
{ type: "textarea", label: "Others", name: "Others", rows: 3, category: "Sales" },
{ type: "textarea", label: "Special Instruction", name: "SpecialInstruction", rows: 3, category: "Sales" },

  // ==================== SYSTEM FIELDS (Hidden/Auto) ====================
  { type: "input", label: "CMF Code", name: "CMFCode", inputType: "number", category: "SYSTEM" },
  { type: "input", label: "Owner ID", name: "OwnerId", inputType: "number", category: "SYSTEM" },
  { type: "input", label: "SAP Code", name: "SAPCode", category: "SYSTEM" },

  // ==================== APPROVERS (SECTION D) ====================
  { type: "dropdown", label: "Approver", name: "ApproverID", options: [], category: "APPROVERS" },
  { type: "dropdown", label: "Position", name: "PositionID", options: [], category: "APPROVERS" },
];