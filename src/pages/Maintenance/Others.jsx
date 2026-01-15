import React from "react";
import MaintenanceTemplate from "../../components/Maintenance/MaintenanceTemplate";
import CustomerDetails from "../../maintenance/Others/CustomerDetails";
import ListViewConfiguration from "../../maintenance/Others/ListViewConfiguration";
import MotherField from "../../maintenance/Others/MotherField";
import Status from "../../maintenance/Others/Status";
import UserAccount from "../../maintenance/Others/UserAccount";
import UserRole from "../../maintenance/Others/UserRole";
import RolePermissions from "../../maintenance/Others/RolePermission";
import License from "../../maintenance/Others/License";
import MasterList from "../../Masterdata/MasterListData";

const Others = ({ sidebarExpanded }) => {
  const modules = [
    { id: "0", name: "Master List", description: "Master Data" },
    { id: "1", name: "Customer Details", description: "Additional customer info" },
    { id: "2", name: "List View Configuration", description: "Configure list views" },
    { id: "3", name: "Mother Field", description: "Master field configuration" },
    { id: "4", name: "Status", description: "Manage status codes" },
    { id: "5", name: "User Account", description: "Manage user accounts" },
    { id: "6", name: "User Role", description: "Configure user roles" },
    { id: "7", name: "Role Permissions", description: "Configure your permission per role" },
    { id: "8", name: "License", description: "Set up your License" },

  ];

  const componentMap = {
    "0": MasterList,
    "1": CustomerDetails,
    "2": ListViewConfiguration,
    "3": MotherField,
    "4": Status,
    "5": UserAccount,
    "6": UserRole,
    "7": RolePermissions,
    "8": License
  };

  return (
    <MaintenanceTemplate
      title="Others"
      description="Additional maintenance modules and configurations"
      modules={modules}
      sidebarExpanded={sidebarExpanded}
      componentMap={componentMap}
    />
  );
};

export default Others;
