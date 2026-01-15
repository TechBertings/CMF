import React, { useState } from "react";
import { Settings, Search, ArrowLeft } from "lucide-react";

const MaintenanceTemplate = ({ title, description, modules, sidebarExpanded, componentMap }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState(null);

  const filteredModules = modules.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (selectedModule) {
    const Component = componentMap[selectedModule];
    return (
      <div style={{
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "40px 20px",
      }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          <button
            onClick={() => setSelectedModule(null)}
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
              background: "white",
              border: "1px solid #e5e7eb",
            }}
          >
            <ArrowLeft size={18} />
            Back to {title}
          </button>
          {Component ? <Component /> : <div>Module not found</div>}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f9fafb",
      padding: "40px 20px",
    }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "24px 32px",
          marginBottom: "32px",
        }}>
          <h1 style={{
            margin: 0,
            fontSize: "24px",
            fontWeight: "600",
            color: "#111827",
            marginBottom: "4px",
          }}>
            {title}
          </h1>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
            {description}
          </p>
        </div>

        {/* Search Bar */}
        <div style={{
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "20px",
          marginBottom: "24px",
        }}>
          <div style={{ position: "relative", maxWidth: "400px" }}>
            <Search size={18} style={{ 
              position: "absolute", 
              left: "12px", 
              top: "50%", 
              transform: "translateY(-50%)", 
              color: "#6b7280" 
            }} />
            <input
              type="text"
              placeholder="Search modules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px 10px 40px",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Modules Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "16px",
        }}>
          {filteredModules.map((module) => (
            <ModuleCard 
              key={module.id} 
              module={module} 
              onClick={() => setSelectedModule(module.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ModuleCard = ({ module, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? "#eff6ff" : "white",
        border: `1px solid ${isHovered ? "#3b82f6" : "#e5e7eb"}`,
        borderRadius: "10px",
        padding: "20px",
        cursor: "pointer",
        transition: "all 0.2s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{
          background: "#eff6ff",
          borderRadius: "8px",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <Settings size={20} style={{ color: "#3b82f6" }} />
        </div>
        <div>
          <h3 style={{ 
            margin: 0, 
            fontSize: "14px", 
            fontWeight: "600", 
            color: "#111827" 
          }}>
            {module.name}
          </h3>
          <p style={{ 
            margin: "4px 0 0", 
            fontSize: "12px", 
            color: "#6b7280" 
          }}>
            {module.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceTemplate;