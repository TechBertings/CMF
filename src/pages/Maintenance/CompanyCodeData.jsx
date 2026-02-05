import React from "react";
import MaintenanceTemplate from "../../components/Maintenance/MaintenanceTemplate";
import Authorization from "../../maintenance/CompanyCodeData/Authorization";
import CustomerChain from "../../maintenance/CompanyCodeData/CustomerChain";
import CustomerClass from "../../maintenance/CompanyCodeData/CustomerClass";
import CustomerGroup from "../../maintenance/CompanyCodeData/CustomerGroup";
import DeliveryPriority from "../../maintenance/CompanyCodeData/DeliveryPriority";
import GoodReceivingHours from "../../maintenance/CompanyCodeData/GoodReceivingHours";
import PaymentTerms from "../../maintenance/CompanyCodeData/PaymentTerms";
import SalesArea from "../../maintenance/CompanyCodeData/SalesArea";
import SalesDistrict from "../../maintenance/CompanyCodeData/SalesDistrict";
import SalesGroup from "../../maintenance/CompanyCodeData/SalesGroup";
import SalesOffice from "../../maintenance/CompanyCodeData/SalesOffice";
//import SearchTerm from "../../maintenance/CompanyCodeData/SearchTerm";
import ShippingCondition from "../../maintenance/CompanyCodeData/ShippingCondition";
import TermsOfPayment from "../../maintenance/CompanyCodeData/TermsOfPayment";
import CollectingAgent from "../../maintenance/CompanyCodeData/CollectingAgent";
import OutletClass from "../../maintenance/CompanyCodeData/OutletClass";
import CreditLimit from "../../maintenance/CompanyCodeData/CreditLimit";
import SalesRep from "../../maintenance/CompanyCodeData/SalesRep";
import TaxType from "../../maintenance/CompanyCodeData/TaxType";
import MasterCompanyData from "../../Masterdata/MasterCompanyData";

const CompanyCodeData = ({ sidebarExpanded }) => {
  const modules = [
    { id: "0", name: "MasterCompanyData", description: "MasterCompanyData" },
    { id: "1", name: "Authorization", description: "Manage authorizations" },
    { id: "2", name: "Customer Chain", description: "Manage customer chains" },
    { id: "3", name: "Customer Class", description: "Manage customer classes" },
    { id: "4", name: "Customer Group", description: "Manage customer groups" },
    { id: "5", name: "Delivery Priority", description: "Set delivery priorities" },
    { id: "6", name: "Good Receiving Hours", description: "Configure receiving hours" },
    { id: "7", name: "Payment Terms", description: "Manage payment terms" },
    { id: "8", name: "Sales Area", description: "Manage sales areas" },
    { id: "9", name: "Sales District", description: "Manage sales districts" },
    { id: "10", name: "Sales Group", description: "Manage sales groups" },
    { id: "11", name: "Sales Office", description: "Manage sales offices" },
    //{ id: "12", name: "Search Term", description: "Manage search terms" },
    { id: "13", name: "Shipping Condition", description: "Manage shipping conditions" },
    { id: "14", name: "Terms Of Payment", description: "Configure payment terms" },
    { id: "15", name: "Collecting Agent", description: "Collecting Agent handling" },
    { id: "16", name: "OutletClass", description: "OutletClass" },
    { id: "17", name: "CreditLimit", description: "CreditLimit" },
    { id: "18", name: "SalesRep", description: "SalesRep" },
    { id: "19", name: "TaxType", description: "TaxType" },


  ];

  const componentMap = {
    "0": MasterCompanyData,
    "1": Authorization,
    "2": CustomerChain,
    "3": CustomerClass,
    "4": CustomerGroup,
    "5": DeliveryPriority,
    "6": GoodReceivingHours,
    "7": PaymentTerms,
    "8": SalesArea,
    "9": SalesDistrict,
    "10": SalesGroup,
    "11": SalesOffice,
   // "12": SearchTerm,
    "13": ShippingCondition,
    "14": TermsOfPayment,
    "15": CollectingAgent,
    "16": OutletClass,
    "17": CreditLimit,
    "18": SalesRep,
    "19": TaxType,
  };

  return (
    <MaintenanceTemplate
      title="Company Code Data"
      description="Manage company code configurations and settings"
      modules={modules}
      sidebarExpanded={sidebarExpanded}
      componentMap={componentMap}
    />
  );
};

export default CompanyCodeData;