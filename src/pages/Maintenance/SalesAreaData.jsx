import React from "react";
import MaintenanceTemplate from "../../components/Maintenance/MaintenanceTemplate";
import CG1 from "../../maintenance/SalesAreaData/CG1"
import CG2 from "../../maintenance/SalesAreaData/CG2";
import CG3 from "../../maintenance/SalesAreaData/CG3";
import CG4 from "../../maintenance/SalesAreaData/CG4";
import CG5 from "../../maintenance/SalesAreaData/CG5";
import DistributionChannel from "../../maintenance/SalesAreaData/DistributionChannel";
import Incoterms from "../../maintenance/SalesAreaData/Incoterms";
import PartnerFunction from "../../maintenance/SalesAreaData/PartnerFunction";
import Principal from "../../maintenance/SalesAreaData/Principal";
import SalesDivision from "../../maintenance/SalesAreaData/SalesDivision";
import Salesman from "../../maintenance/SalesAreaData/Salesman";
import SalesOrg from "../../maintenance/SalesAreaData/SalesOrg";
import SalesAreaDataManager from "../../Masterdata/MasterSalesAreaData";

const SalesAreaData = ({ sidebarExpanded }) => {
  const modules = [
    { id: "0", name: "Master Data", description: "Combined Sales Area Master Data", apiEndpoint: "api/SalesAreaMasterData" },
    { id: "1", name: "CG1", description: "Customer Group 1", apiEndpoint: "api/CG1" },
    { id: "2", name: "CG2", description: "Customer Group 2", apiEndpoint: "api/CG2" },
    { id: "3", name: "CG3", description: "Customer Group 3", apiEndpoint: "api/CG3" },
    { id: "4", name: "CG4", description: "Customer Group 4", apiEndpoint: "api/CG4" },
    { id: "5", name: "CG5", description: "Customer Group 5", apiEndpoint: "api/CG5" },
    { id: "6", name: "Distribution Channel", description: "Manage distribution channels", apiEndpoint: "api/DistributionChannel" },
    { id: "7", name: "Incoterms", description: "International commerce terms", apiEndpoint: "api/Incoterms" },
    { id: "8", name: "Partner Function", description: "Define partner functions", apiEndpoint: "api/PartnerFunction" },
    { id: "9", name: "Principal", description: "Manage principals", apiEndpoint: "api/Principal" },
    { id: "10", name: "Sales Division", description: "Manage sales divisions", apiEndpoint: "api/SalesDivision" },
    { id: "11", name: "Salesman", description: "Manage salesmen", apiEndpoint: "api/Salesman" },
    { id: "12", name: "Sales Org", description: "Sales organization setup", apiEndpoint: "api/SalesOrg" },
  ];

  const componentMap = {
    "0": SalesAreaDataManager,
    "1": CG1,
    "2": CG2,
    "3": CG3,
    "4": CG4,
    "5": CG5,
    "6": DistributionChannel,
    "7": Incoterms,
    "8": PartnerFunction,
    "9": Principal,
    "10": SalesDivision,
    "11": Salesman,
    "12": SalesOrg,
  };

  return (
    <MaintenanceTemplate
      title="Sales Area Data"
      description="Manage sales area configurations and settings"
      modules={modules}
      sidebarExpanded={sidebarExpanded}
      componentMap={componentMap}
      enableImportExport={true}
    />
  );
};

export default SalesAreaData;