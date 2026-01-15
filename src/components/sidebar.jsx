import React, { useState, useRef, useEffect } from "react";
import { LayoutDashboard, FolderKanban, Folder, ChevronDown, BarChart3, Settings, Search, LogOut, ChevronRight, User } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function Sidebar({
  currentPage,
  setCurrentPage,
  currentUser,
  onLogout,
  isExpanded,
  setIsExpanded,
}) {
  const [foldersOpen, setFoldersOpen] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [closeApprovalsMenu, setCloseApprovalsMenu] = useState(null);
  const [closeMaintenanceMenu, setCloseMaintenanceMenu] = useState(null);
  
  // Permission states
  const [permissions, setPermissions] = useState([]);
  const [sidebarConfig, setSidebarConfig] = useState({});
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser?.id) {
        try {
          const { data, error } = await supabase
            .from('UserAccount')
            .select(`
              *,
              UserRole:role_id (
                role_id,
                role
              )
            `)
            .eq('id', currentUser.id)
            .single();

          if (error) throw error;
          
          console.log('Fetched user data with photo:', data);
          setUserData(data);
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };

    fetchUserData();
  }, [currentUser?.id]);
  // Fetch user permissions on mount
  
  useEffect(() => {
    if (currentUser?.role_id) {
      fetchUserPermissions();
    }
  }, [currentUser]);

// Replace your fetchUserPermissions function with this:

  const fetchUserPermissions = async () => {
  try {
    setLoadingPermissions(true);
    
    // Add detailed logging
    console.log('Current User:', currentUser);
    console.log('Role ID:', currentUser?.role_id);
    
    // Check if role_id exists
    if (!currentUser?.role_id) {
      console.error('No role_id found - check localStorage');
      setLoadingPermissions(false);
      return;
    }
    
    const { data, error } = await supabase
      .from('RolePermissions')
      .select('page_id')
      .eq('role_id', currentUser.role_id);

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    console.log('Fetched permissions:', data);

    const pageIds = data?.map(p => p.page_id) || [];
    setPermissions(pageIds);

    // Build sidebar configuration
    const config = {
      dashboard: pageIds.includes('customer'),
      cmf: pageIds.includes('CustomerFileList'),
      approvals: pageIds.some(p => 
        ['ApprovalList', 'ApprovalHistory', 'ApprovalDisapprove'].includes(p)
      ),
      reporting: pageIds.includes('Reporting'),
      maintenance: pageIds.some(p => p.startsWith('Maintenance')),
      userAccount: pageIds.includes('UserAccount') || pageIds.includes('RolePermissions'),
    };

    console.log('Sidebar config:', config);
    setSidebarConfig(config);
    
  } catch (error) {
    console.error('Error fetching permissions:', error);
    setPermissions([]);
    setSidebarConfig({});
  } finally {
    setLoadingPermissions(false);
  }
  };

  const canAccessPage = (pageId) => {
  return permissions.includes(pageId);
  };

  const handleNavigation = (pageId) => {
  // Allow MyProfile for all users
  if (pageId === 'MyProfile') {
    setCurrentPage(pageId);
    setFoldersOpen(false);
    setMaintenanceOpen(false);
    if (closeApprovalsMenu) closeApprovalsMenu();
    if (closeMaintenanceMenu) closeMaintenanceMenu();
    return;
  }

  // Check permissions for other pages
  if (!canAccessPage(pageId)) {
    alert('You do not have access to this page');
    return;
  }
  
  setCurrentPage(pageId);
  setFoldersOpen(false);
  setMaintenanceOpen(false);
  if (closeApprovalsMenu) closeApprovalsMenu();
  if (closeMaintenanceMenu) closeMaintenanceMenu();
  };

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
    if (isExpanded) {
      setFoldersOpen(false);
      setMaintenanceOpen(false);
      setShowUserMenu(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("cmf_user");
    onLogout();
  };

  // Get approval dropdown items based on permissions
  const getApprovalItems = () => {
    const items = [];
    if (permissions.includes('ApprovalList')) {
      items.push({ label: "Pending CMF", onClick: () => handleNavigation("ApprovalList") });
    }
    if (permissions.includes('ApprovalHistory')) {
      items.push({ label: "Approved CMF", onClick: () => handleNavigation("ApprovalHistory") });
    }
    if (permissions.includes('ApprovalDisapprove')) {
      items.push({ label: "Disapproved CMF", onClick: () => handleNavigation("ApprovalDisapprove") });
    }
    return items;
  };

  // Get maintenance dropdown items based on permissions
  const getMaintenanceItems = () => {
    const items = [];
    if (permissions.includes('MaintenanceApprover')) {
      items.push({ label: "Approver", onClick: () => handleNavigation("MaintenanceApprover") });
    }
    if (permissions.includes('MaintenanceCompanyCodeData')) {
      items.push({ label: "Company Code Data", onClick: () => handleNavigation("MaintenanceCompanyCodeData") });
    }
    if (permissions.includes('MaintenanceSalesAreaData')) {
      items.push({ label: "Sales Area Data", onClick: () => handleNavigation("MaintenanceSalesAreaData") });
    }
    if (permissions.includes('MaintenanceGeneralData')) {
      items.push({ label: "General Data", onClick: () => handleNavigation("MaintenanceGeneralData") });
    }
    if (permissions.includes('MaintenanceOthers')) {
      items.push({ label: "Others", onClick: () => handleNavigation("MaintenanceOthers") });
    }
    return items;
  };

  if (loadingPermissions) {
    return (
      <div className="fixed top-0 left-0 h-screen w-64 bg-gray-50 border-r border-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`fixed top-0 left-0 h-screen bg-gray-50 border-r border-gray-200 flex flex-col transition-all duration-300 ${
          isExpanded ? "w-64" : "w-20"
        }`}
        style={{ zIndex: 1000 }}
      >
        {/* Header */}
         <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className={`flex items-center ${isExpanded ? "gap-3" : "justify-center w-full"}`}>
            <img 
                src="/logo192.png" 
              alt="CMF Logo" 
              className="w-8 h-8 flex-shrink-0 object-contain"
            />
            {isExpanded && <span className="font-semibold text-gray-900">CMF</span>}
          </div>
          {isExpanded && (
            <button onClick={toggleSidebar} className="p-1.5 hover:bg-gray-100 rounded transition-colors">
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          )}
        </div>

        {!isExpanded && (
          <button
            onClick={toggleSidebar}
            className="absolute -right-3 top-4 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 shadow-sm"
          >
            <ChevronRight className="w-3 h-3 text-gray-600" />
          </button>
        )}

        {/* Search */}
        {isExpanded && (
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                className="w-full pl-10 pr-12 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-800 focus:border-transparent"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono text-gray-600">
                ⌘
              </kbd>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {/* Dashboard */}
          {sidebarConfig.dashboard && (
            <NavItem
              icon={<LayoutDashboard className="w-5 h-5" />}
              label="Dashboard"
              active={currentPage === "customer"}
              onClick={() => handleNavigation("customer")}
              isExpanded={isExpanded}
            />
          )}

          {/* CMF */}
          {sidebarConfig.cmf && (
            <NavItem
              icon={<FolderKanban className="w-5 h-5" />}
              label="CMF"
              active={currentPage === "CustomerFileList"}
              onClick={() => handleNavigation("CustomerFileList")}
              isExpanded={isExpanded}
            />
          )}

          {/* Approvals */}
          {sidebarConfig.approvals && getApprovalItems().length > 0 && (
            <NavItemWithDropdown
              icon={<Folder className="w-5 h-5" />}
              label="Approvals"
              isExpanded={isExpanded}
              isOpen={foldersOpen}
              onToggle={() => isExpanded && setFoldersOpen(!foldersOpen)}
              onCloseMenu={setCloseApprovalsMenu}
              items={getApprovalItems()}
            />
          )}

          {/* Reporting */}
         {/* Reporting */}
{sidebarConfig.reporting && (
  <NavItem
    icon={<BarChart3 className="w-5 h-5" />}
    label="Reporting"
    active={currentPage === "Reporting"}
    onClick={() => handleNavigation("Reporting")}
    isExpanded={isExpanded}
  />
)}

          {/* Maintenance */}
          {sidebarConfig.maintenance && getMaintenanceItems().length > 0 && (
            <NavItemWithDropdown
              icon={<Settings className="w-5 h-5" />}
              label="Maintenance"
              isExpanded={isExpanded}
              isOpen={maintenanceOpen}
              onToggle={() => isExpanded && setMaintenanceOpen(!maintenanceOpen)}
              onCloseMenu={setCloseMaintenanceMenu}
              items={getMaintenanceItems()}
            />
          )}

        </nav>

        {/* User Profile Footer */}
   {/* User Profile Footer */}
<div className="p-4 border-t border-gray-200">
  <div className="relative">
    <button
      onClick={() => setShowUserMenu(!showUserMenu)}
      className={`w-full flex items-center hover:bg-gray-100 rounded-lg p-2 transition-colors ${
        isExpanded ? "justify-between" : "justify-center"
      }`}
    >
      <div className={`flex items-center ${isExpanded ? "gap-3" : ""}`}>
        {userData?.photo_url ? (
          <img
            src={userData.photo_url}
            alt="Profile"
            className="w-10 h-10 rounded-full flex-shrink-0 object-cover border-2 border-gray-200"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center flex-shrink-0 border-2 border-indigo-200">
            <User className="w-5 h-5 text-white" />
          </div>
        )}
        {isExpanded && (
          <div className="flex flex-col text-left">
            <span className="text-sm font-medium text-gray-900">
              {userData?.full_name || userData?.username || currentUser?.username || "User"}
            </span>
            <span className="text-xs text-gray-500">
              {userData?.UserRole?.role || currentUser?.role || "User"}
            </span>
          </div>
        )}
      </div>
      {isExpanded && (
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${showUserMenu ? "rotate-180" : ""}`} />
      )}
    </button>

    {/* Rest of dropdown menus stay the same */}
    {showUserMenu && isExpanded && (
      <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
        <button
          onClick={() => {
            setShowUserMenu(false);
            handleNavigation("MyProfile");
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <User className="w-4 h-4" />
          <span>My Profile</span>
        </button>
        <button
          onClick={() => {
            setShowUserMenu(false);
            handleLogout();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors border-t border-gray-100"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    )}

    {/* Collapsed sidebar menu */}
    {showUserMenu && !isExpanded && (
      <div 
        className="fixed bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
        style={{
          left: "85px",
          bottom: "20px",
          zIndex: 10000,
          minWidth: "180px"
        }}
      >
        <button
          onClick={() => {
            setShowUserMenu(false);
            handleNavigation("MyProfile");
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <User className="w-4 h-4" />
          <span>My Profile</span>
        </button>
        <button
          onClick={() => {
            setShowUserMenu(false);
            handleLogout();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors border-t border-gray-100"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    )}
  </div>
</div>
      </div>
    </>
  );
}

// NavItem and NavItemWithDropdown components remain the same...
function NavItem({ icon, label, active = false, onClick, isExpanded }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const buttonRef = useRef(null);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={onClick}
        onMouseEnter={() => !isExpanded && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`w-full flex items-center rounded-lg transition-colors ${
          isExpanded ? "px-3 py-2 gap-3" : "justify-center p-3"
        } ${active ? "bg-indigo-50 text-indigo-700" : "text-gray-700 hover:bg-gray-100"}`}
      >
        <span className={`flex-shrink-0 ${active ? "text-indigo-700" : "text-gray-500"}`}>
          {icon}
        </span>
        {isExpanded && <span className="text-sm font-medium">{label}</span>}
      </button>

      {!isExpanded && showTooltip && (
        <div
          className="fixed bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shadow-lg animate-fadeIn"
          style={{
            left: buttonRef.current ? buttonRef.current.getBoundingClientRect().right + 8 : "85px",
            top: buttonRef.current ? buttonRef.current.getBoundingClientRect().top + buttonRef.current.getBoundingClientRect().height / 2 : 0,
            transform: "translateY(-50%)",
            zIndex: 10000,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
}

function NavItemWithDropdown({ icon, label, isExpanded, isOpen, onToggle, items, onCloseMenu }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showClickMenu, setShowClickMenu] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowClickMenu(false);
      }
    };

    if (showClickMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showClickMenu]);

  React.useEffect(() => {
    if (onCloseMenu) {
      onCloseMenu(() => setShowClickMenu(false));
    }
  }, [onCloseMenu]);

  const handleClick = () => {
    if (!isExpanded) {
      setShowClickMenu(!showClickMenu);
      setShowTooltip(false);
    } else {
      onToggle();
    }
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={handleClick}
        onMouseEnter={() => !isExpanded && !showClickMenu && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`w-full flex items-center rounded-lg transition-colors text-gray-700 hover:bg-gray-100 ${
          isExpanded ? "px-3 py-2 gap-3 justify-between" : "justify-center p-3"
        }`}
      >
        <div className={`flex items-center ${isExpanded ? "gap-3" : ""}`}>
          <span className="flex-shrink-0 text-gray-500">{icon}</span>
          {isExpanded && <span className="text-sm font-medium">{label}</span>}
        </div>
        {isExpanded && (
          <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        )}
      </button>

      {isExpanded && isOpen && (
        <div className="mt-1 ml-10 flex flex-col gap-1">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={item.onClick}
              className="text-left text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-2 py-1 rounded transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {!isExpanded && showClickMenu && (
        <div
          ref={menuRef}
          className="fixed bg-white border border-gray-200 rounded-lg shadow-xl max-h-80 overflow-y-auto"
          style={{
            left: buttonRef.current ? buttonRef.current.getBoundingClientRect().right + 8 : "85px",
            top: buttonRef.current ? buttonRef.current.getBoundingClientRect().top : 0,
            zIndex: 10000,
            maxWidth: "200px",
          }}
        >
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                item.onClick();
                setShowClickMenu(false);
              }}
              className="w-full text-left text-sm text-gray-700 hover:bg-gray-50 px-4 py-2.5 transition-colors first:rounded-t-lg last:rounded-b-lg"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {!isExpanded && showTooltip && !showClickMenu && (
        <div
          className="fixed bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shadow-lg animate-fadeIn"
          style={{
            left: buttonRef.current ? buttonRef.current.getBoundingClientRect().right + 8 : "85px",
            top: buttonRef.current ? buttonRef.current.getBoundingClientRect().top + buttonRef.current.getBoundingClientRect().height / 2 : 0,
            transform: "translateY(-50%)",
            zIndex: 10000,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
}