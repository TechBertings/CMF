import React from "react";
import MaintenanceTemplate from "../../components/Maintenance/MaintenanceTemplate";
import AccountGroup from "../../maintenance/GeneralData/AccountGroup";
import AttachmentInfo from "../../maintenance/GeneralData/AttachmentInfo";
import NatureOfUpdate from "../../maintenance/GeneralData/NatureUpdate";
import SBTitle from "../../maintenance/GeneralData/SBTitle";
import SBTradeName from "../../maintenance/GeneralData/SBTradeName";
import SDDeliveryAddress from "../../maintenance/GeneralData/SDDeliveryAddress";
import SDTitle from "../../maintenance/GeneralData/SDTitle";
import CollectionProcedure from "../../maintenance/GeneralData/CollectionProcedure";
import CounteringPolicy from "../../maintenance/GeneralData/CounteringPolicy";
import VATStatus from "../../maintenance/GeneralData/VatStatus";
import Ventilation from "../../maintenance/GeneralData/Ventilation";
import TransportZone from "../../maintenance/GeneralData/TransportZone";
import MasterGeneralData from "../../Masterdata/MasterGeneralData";
const GeneralData = ({ sidebarExpanded }) => {
  const modules = [
    { id: "1", name: "MasterData General", description: "Define transport zones" },
    { id: "2", name: "Account Group", description: "Manage account groups" },
    { id: "3", name: "Attachment Info", description: "Configure attachments" },
    { id: "4", name: "Nature Of Update", description: "Define update types" },
    { id: "5", name: "SB Title", description: "Sold-to/Bill-to titles" },
    { id: "6", name: "SB Trade Name", description: "Trade name configuration" },
    { id: "7", name: "SD Delivery Address", description: "Ship-to delivery addresses" },
    { id: "8", name: "SD Title", description: "Ship-to party titles" },
    { id: "9", name: "Collection Procedure", description: "Define collection procedures" },
    { id: "10", name: "Countering Policy", description: "Manage countering policies" },
    { id: "11", name: "VAT Status", description: "Manage VAT configurations" },
    { id: "12", name: "Ventilation", description: "Ventilation settings" },
    { id: "13", name: "TransportZone", description: "Define transport zones" },

  ];

  const componentMap = {
    "1": MasterGeneralData,
    "2": AccountGroup,
    "3": AttachmentInfo,
    "4": NatureOfUpdate,
    "5": SBTitle,
    "6": SBTradeName,
    "7": SDDeliveryAddress,
    "8": SDTitle,
    "9": CollectionProcedure,
    "10": CounteringPolicy,
    "11": VATStatus,
    "12": Ventilation,
    "13": TransportZone,  
  };

  return (
    <MaintenanceTemplate
      title="General Data"
      description="Manage general master data and configurations"
      modules={modules}
      sidebarExpanded={sidebarExpanded}
      componentMap={componentMap}
    />
  );
};

export default GeneralData;