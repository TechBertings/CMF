import React, { useState } from "react";
import { ArrowLeft, Settings } from "lucide-react";
import UserRole from "../maintenance/Others/UserRole";
import Status from "../maintenance/Others/Status";
import UserAccount from "../maintenance/Others/UserAccount";
import Approvers from "../maintenance/Approver/Approvers";
import CustomerDetails from "../maintenance/Others/CustomerDetails";
import VATStatus from "../maintenance/Contact/VatStatus";
import PaymentTerms from "../maintenance/CompanyCodeData/PaymentTerms";
import SBTradeName from "../maintenance/SB/SBTradeName";
import SDDeliveryAddress from "../maintenance/SD/SDDeliveryAddress";
import SDTitle from "../maintenance/SD/SDTitle";
import SBTitle from "../maintenance/SB/SBTitle";
import AccountGroup from "../maintenance/SectionA/AccountGroup";
import NatureOfUpdate from "../maintenance/SectionA/NatureUpdate";
import TransportZone from "../maintenance/Others/TransportZone";
import CollectionProcedure from "../maintenance/Contact/CollectionProcedure";
import Ventilation from "../maintenance/Contact/Ventilation";
import CounteringPolicy from "../maintenance/Contact/CounteringPolicy";
import AttachmentInfo from "../maintenance/SectionA/AttachmentInfo";
import DeliveryPriority from "../maintenance/CompanyCodeData/DeliveryPriority";
import GoodReceivingHours from "../maintenance/CompanyCodeData/GoodReceivingHours";
import CustomerGroup from "../maintenance/CompanyCodeData/CustomerGroup";
import CustomerClass from "../maintenance/CompanyCodeData/CustomerClass";
import CustomerChain from "../maintenance/CompanyCodeData/CustomerChain";
import Authorization from "../maintenance/CompanyCodeData/Authorization";
import SalesArea from "../maintenance/CompanyCodeData/SalesArea";
import SalesDistrict from "../maintenance/CompanyCodeData/SalesDistrict";
import SalesGroup from "../maintenance/CompanyCodeData/SalesGroup";
import SalesOffice from "../maintenance/CompanyCodeData/SalesOffice";
import SearchTerm from "../maintenance/CompanyCodeData/SearchTerm";
import ShippingCondition from "../maintenance/CompanyCodeData/ShippingCondition";
import TermsOfPayment from "../maintenance/CompanyCodeData/TermsOfPayment";
import Position from "../maintenance/Approver/Position";
import ApproverPositionTagging from "../maintenance/Approver/ApproverPositionTagging";
import ListViewConfiguration from "../maintenance/Others/ListViewConfiguration";
import MotherField from "../maintenance/Others/MotherField";
import CG1 from "../maintenance/SalesAreaData/CG1";
import CG2 from "../maintenance/SalesAreaData/CG2";
import CG3 from "../maintenance/SalesAreaData/CG3";
import CG4 from "../maintenance/SalesAreaData/CG4";
import CG5 from "../maintenance/SalesAreaData/CG5";
import DistributionChannel from "../maintenance/SalesAreaData/DistributionChannel";
import Incoterms from "../maintenance/SalesAreaData/Incoterms";
import PartnerFunction from "../maintenance/SalesAreaData/PartnerFunction";
import Principal from "../maintenance/SalesAreaData/Principal";
import SalesDivision from "../maintenance/SalesAreaData/SalesDivision";
import Salesman from "../maintenance/SalesAreaData/Salesman";
import SalesOrg from "../maintenance/SalesAreaData/SalesOrg";
import RolePermissions from "../maintenance/Others/RolePermission";


const Maintenance = ({ sidebarExpanded }) => {
  const [selectedModule, setSelectedModule] = useState(null);
  const [sortBy, setSortBy] = useState("all");
  
  const modules = [
    { id: "1", name: "Account Group", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "2", name: "Approvers", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "3", name: "Attachment Info", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "4", name: "Authorization", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "5", name: "Collection Procedure", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "6", name: "Company", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "7", name: "Countering Policy", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "8", name: "Customer Chain", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "9", name: "Customer Class", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "10", name: "Customer Details", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "11", name: "Customer Group", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "12", name: "Delivery Priority", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "13", name: "Good Receiving Hours", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "14", name: "Nature Of Update", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "15", name: "Payment Terms", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "16", name: "Sales Area", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "17", name: "Sales District", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "18", name: "Sales Group", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "19", name: "Sales Office", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "20", name: "SB Title", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "21", name: "SB Trade Name", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "22", name: "SD Delivery Address", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "23", name: "SD Title", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "24", name: "Search Term", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "25", name: "Shipping Condition", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "26", name: "Status", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "27", name: "Terms Of Payment", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "28", name: "Transport Zone", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "29", name: "User Account", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "30", name: "User Role", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "31", name: "VAT Status", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "32", name: "Ventilation", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "33", name: "Position", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "34", name: "ApproverPositionTagging", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "35", name: "ListViewConfiguration", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "36", name: "MotherField", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "37", name: "CG1", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "38", name: "CG2", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "39", name: "CG3", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "40", name: "CG4", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "41", name: "CG5", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "42", name: "DistributionChannel", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "43", name: "Incoterms", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "44", name: "PartnerFunction", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "45", name: "Principal", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "46", name: "SalesDivision", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "47", name: "Salesman", locked: false, icon: Settings, color: "#3b82f6"},
    { id: "48", name: "SalesOrg", locked: false, icon: Settings, color: "#3b82f6"}, 
    { id: "49", name: "RolePermissions", locked: false, icon: Settings, color: "#3b82f6"},    
  ];

  const filteredModules =
    sortBy === "all"
      ? modules
      : modules.filter((m) => m.name === sortBy);

  const renderModule = () => {
    switch (selectedModule) {
      case "1":
        return <AccountGroup />;
      case "2":
        return <Approvers />;
      case "3":
        return <AttachmentInfo />;
      case "4":
        return <Authorization />;
      case "5":
        return <CollectionProcedure />;
      case "6":
        return null; // Company component not provided
      case "7":
        return <CounteringPolicy />;
      case "8":
        return <CustomerChain />;
      case "9":
        return <CustomerClass />;
      case "10":
        return <CustomerDetails />;
      case "11":
        return <CustomerGroup />;
      case "12":
        return <DeliveryPriority />;
      case "13":
        return <GoodReceivingHours />;
      case "14":
        return <NatureOfUpdate />;
      case "15":
        return <PaymentTerms />;
      case "16":
        return <SalesArea />;
      case "17":
        return <SalesDistrict />;
      case "18":
        return <SalesGroup />;
      case "19":
        return <SalesOffice />;
      case "20":
        return <SBTitle />;
      case "21":
        return <SBTradeName />;
      case "22":
        return <SDDeliveryAddress />;
      case "23":
        return <SDTitle />;
      case "24":
        return <SearchTerm />;
      case "25":
        return <ShippingCondition />;
      case "26":
        return <Status />;
      case "27":
        return <TermsOfPayment />;
      case "28":
        return <TransportZone />;
      case "29":
        return <UserAccount />;
      case "30":
        return <UserRole />;
      case "31":
        return <VATStatus />;
      case "32":
        return <Ventilation />;
      case "33":
        return <Position />;
      case "34":
        return <ApproverPositionTagging />;
      case "35":
        return <ListViewConfiguration />;
      case "36":
        return <MotherField />;
      case "37":
        return <CG1 />;
      case "38":
        return <CG2 />;
      case "39":
        return <CG3 />;
      case "40":
        return <CG4 />;
      case "41":
        return <CG5 />;
      case "42":
        return <DistributionChannel />;
      case "43":
        return <Incoterms />;
      case "44":
        return <PartnerFunction />;
      case "45":
        return <Principal />;
      case "46":
        return <SalesDivision />;
      case "47":
        return <Salesman />;
      case "48":
        return <SalesOrg />;
      case "49":
        return <RolePermissions />;
        
        
      default:
        return null;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        
        * {
          font-family: 'Inter', sans-serif;
        }
        
        .maintenance-bg {
          min-height: 100vh;
          background: #f9fafb;
          padding: 40px 20px;
          margin-left: ${sidebarExpanded ? '256px' : '80px'};
          transition: margin-left 0.3s ease;
        }
        
        .maintenance-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        
        .maintenance-card:hover {
          border-color: #d1d5db;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        
        .maintenance-button {
          background: white;
          border: 1px solid #e5e7eb;
          transition: all 0.2s ease;
        }
        
        .maintenance-button:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }
        
        .maintenance-select {
          background: white;
          border: 1px solid #e5e7eb;
        }
        
        .maintenance-select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .icon-box {
          background: #eff6ff;
          border-radius: 8px;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
      
      <div className="maintenance-bg">
        {selectedModule ? (
          <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
            <button
              onClick={() => setSelectedModule(null)}
              className="maintenance-button"
              style={{
                marginBottom: "30px",
                padding: "10px 20px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                color: "#374151",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <ArrowLeft size={18} />
              Back to Maintenance
            </button>
            {renderModule()}
          </div>
        ) : (
          <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
            {/* Header */}
            <div
              className="maintenance-card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "32px",
                padding: "24px 32px",
              }}
            >
              <div>
                <h1
                  style={{
                    margin: 0,
                    fontSize: "24px",
                    fontWeight: "600",
                    color: "#111827",
                    marginBottom: "4px",
                  }}
                >
                  Maintenance
                </h1>
                <p style={{ 
                  margin: 0, 
                  color: "#6b7280", 
                  fontSize: "14px",
                  fontWeight: "400"
                }}>
                  Manage and configure your system modules
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#374151",
                  }}
                >
                  Sort by:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="maintenance-select"
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: "400",
                    color: "#374151",
                    cursor: "pointer",
                  }}
                >
                  <option value="all">All Modules</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Module Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "20px",
              }}
            >
              {filteredModules.map((module) => {
                const Icon = module.icon;
                return (
                  <div
                    key={module.id}
                    onClick={() => !module.locked && setSelectedModule(module.id)}
                    className="maintenance-card"
                    style={{
                      padding: "24px",
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      cursor: module.locked ? "not-allowed" : "pointer",
                      minHeight: "96px",
                    }}
                  >
                    <div className="icon-box">
                      <Icon size={24} style={{ color: module.color }} />
                    </div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: "14px",
                        fontWeight: "500",
                        color: "#111827",
                      }}
                    >
                      {module.name}
                    </h3>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Maintenance;