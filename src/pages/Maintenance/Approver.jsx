import React from "react";
import MaintenanceTemplate from "../../components/Maintenance/MaintenanceTemplate";
import Approvers from "../../maintenance/Approver/Approvers";
import Position from "../../maintenance/Approver/Position";
import ApproverPositionTagging from "../../maintenance/Approver/ApproverPositionTagging";

const Approver = ({ sidebarExpanded }) => {
  const modules = [
    { id: "1", name: "Approvers", description: "Manage approval users" },
    { id: "2", name: "Position", description: "Manage positions" },
    { id: "3", name: "Approver Position Tagging", description: "Tag approvers to positions" },
  ];

  const componentMap = {
    "1": Approvers,
    "2": Position,
    "3": ApproverPositionTagging,
  };

  return (
    <MaintenanceTemplate
      title="Approver Management"
      description="Manage approvers, positions, and position tagging"
      modules={modules}
      sidebarExpanded={sidebarExpanded}
      componentMap={componentMap}
    />
  );
};

export default Approver;