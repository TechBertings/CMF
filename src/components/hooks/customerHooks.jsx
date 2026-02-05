import { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";
import { POSTAL_CODES } from '../data/postalCodes';
/**
 * Custom hook for PH Address API
 */
export const getPostalCodeByCity = (cityName) => {
  if (!cityName) return '';
  
  const actualCityName = cityName.includes('|') 
    ? cityName.split('|')[1].trim() 
    : cityName.trim();
  
  // Search through postal codes
  for (const [zipCode, location] of Object.entries(POSTAL_CODES)) {
    if (Array.isArray(location)) {
      if (location.some(loc => loc.toLowerCase() === actualCityName.toLowerCase())) {
        return zipCode;
      }
    } else {
      if (location.toLowerCase() === actualCityName.toLowerCase()) {
        return zipCode;
      }
    }
  }
  
  return '';
};

export const usePHAddress = () => {
  const [regions, setRegions] = useState([]);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await fetch("https://psgc.cloud/api/regions");
        const data = await response.json();
        setRegions(data);
      } catch (error) {
        console.error("Error fetching regions:", error);
      }
    };
    fetchRegions();
  }, []);

  const fetchProvinces = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/provinces`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching provinces:", error);
      return [];
    }
  };

  const fetchCities = async (provinceCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/provinces/${provinceCode}/cities-municipalities`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching cities:", error);
      return [];
    }
  };

  const fetchCitiesFromRegion = async (regionCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/regions/${regionCode}/cities-municipalities`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching cities from region:", error);
      return [];
    }
  };

  const fetchBarangays = async (cityCode) => {
    try {
      const response = await fetch(
        `https://psgc.cloud/api/cities-municipalities/${cityCode}/barangays`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching barangays:", error);
      return [];
    }
  };

  return {
    regions,
    fetchProvinces,
    fetchCities,
    fetchCitiesFromRegion,
    fetchBarangays
  };
};

export const DROPDOWN_INITIAL_STATE = {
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
};

/**
 * Convert rows to pipe-separated strings
 * @param {Array} rows - Array of row objects
 * @param {Array} fields - Field names to extract
 * @returns {Object} Object with pipe-separated values
 */
export const rowsToPipeStrings = (rows, fieldNames) => {
  const result = {};
  
  fieldNames.forEach(fieldName => {
    const values = rows.map(row => row[fieldName]).filter(val => val != null && val !== '');
    result[`${fieldName}`] = values.join('|'); // Note: adds 's' to make it plural
  });
  
  console.log('rowsToPipeStrings result:', result); // ADD THIS LOG
  return result;
};


/**
 * Fetch transport zone
 * @param {string} regionCode
 * @param {string} provinceCode
 * @param {string} cityCode
 * @param {string} districtCode
 * @returns {Promise<string>} Transport zone
 */
export const fetchTransportZone = async (regionCode, provinceCode, cityCode, districtCode) => {
  try {
    let query = supabase
      .from('TransportZone')
      .select('transportZone')
      .eq('regionCode', regionCode)
      .eq('cityCode', cityCode);

    if (provinceCode && provinceCode !== 'NCR') {
      query = query.eq('provinceCode', provinceCode);
    }
    
    if (districtCode) {
      query = query.eq('districtCode', districtCode);
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    
    return data?.transportZone || '';
  } catch (error) {
    console.error('Error fetching transport zone:', error);
    return '';
  }
};

/**
 * Dropdown data table list
 * Used for bulk fetching
 */
export const DROPDOWN_TABLES = [
  { name: 'Approver', orderBy: 'Approver' },
  { name: 'Position', orderBy: 'Position' },
  { name: 'VATStatus', orderBy: 'VATStatusCode' },
  { name: 'PaymentTerms', orderBy: 'PaymentTermsCode' },
  { name: 'SbTitle', orderBy: 'sbTitleCode' },
  { name: 'sbTradeName', orderBy: 'sbTradeNameCode' },
  { name: 'sdTitle', orderBy: 'sdTitleCode' },
  { name: 'sdDeliveryAddress', orderBy: 'sdDeliveryAddressCode' },
  { name: 'CollectionProcedure', orderBy: 'CollectionProcedureCode' },
  { name: 'Ventilation', orderBy: 'VentilationCode' },
  { name: 'NatureOfUpdate', orderBy: 'NatureOfUpdateCode' },
  { name: 'AccountGroup', orderBy: 'AccountGroupCode' },
  { name: 'CounteringPolicy', orderBy: 'CounteringPolicyCode' },
  { name: 'CustomerClass', orderBy: 'CustomerClassCode' },
  { name: 'CustomerGroup', orderBy: 'CustomerGroupCode' },
  { name: 'CustomerChain', orderBy: 'CustomerChainCode' },
  { name: 'SalesArea', orderBy: 'SalesAreaCode' },
  { name: 'SalesDistrict', orderBy: 'SalesDistrictCode' },
  { name: 'SalesOffice', orderBy: 'SalesOfficeCode' },
  { name: 'SalesGroup', orderBy: 'SalesGroupCode' },
  { name: 'DeliveryPriority', orderBy: 'DeliveryPriorityCode' },
  { name: 'ShippingCondition', orderBy: 'ShippingConditionCode' },
  { name: 'TermsOfPayment', orderBy: 'TermsOfPaymentCode' },
  { name: 'Authorization', orderBy: 'AuthorizationCode' },
  { name: 'SearchTerm', orderBy: 'SearchTermCode' },
  { name: 'GoodReceivingHours', orderBy: 'GoodReceivingHoursCode' },
  { name: 'CG1', orderBy: 'CG1Code' },
  { name: 'CG2', orderBy: 'CG2Code' },
  { name: 'CG3', orderBy: 'CG3Code' },
  { name: 'CG4', orderBy: 'CG4Code' },
  { name: 'CG5', orderBy: 'CG5Code' },
  { name: 'DistributionChannel', orderBy: 'DistributionChannelCode' },
  { name: 'Incoterms', orderBy: 'IncotermsCode' },
  { name: 'PartnerFunction', orderBy: 'PartnerFunctionCode' },
  { name: 'Principal', orderBy: 'PrincipalCode' },
  { name: 'SalesDivision', orderBy: 'SalesDivisionCode' },
  { name: 'Salesman', orderBy: 'SalesmanCode' },
  { name: 'SalesOrg', orderBy: 'SalesOrgCode' }
];