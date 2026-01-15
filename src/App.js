import { useState, useEffect } from 'react';
import './App.css';
import Login from './pages/LogIn';
import Sidebar from './components/sidebar';
import CustomerDashboard from './pages/Customer/CustomerDashboard';
import CustomerFileList from './pages/Customer/CustomerFileList';
import ApprovalList from './pages/Approval/ApprovalList';
import ApprovalHistory from './pages/Approval/ApprovalHistory';
import ApprovalDisapprove from './pages/Approval/ApprovalDisapprove';
import RolePermissions from './maintenance/Others/RolePermission';
import UserAccount from './maintenance/Others/UserAccount';
import MyProfile from './pages/MyProfile';

// Import maintenance pages
import Approver from './pages/Maintenance/Approver';
import CompanyCodeData from './pages/Maintenance/CompanyCodeData';
import Others from './pages/Maintenance/Others';
import SalesAreaData from './pages/Maintenance/SalesAreaData';
import GeneralData from './pages/Maintenance/GeneralData';
import Reports from './pages/Report';

import Notification from './Notification/Notification';

function App() {
  // Initialize states from localStorage
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const saved = localStorage.getItem('isAuthenticated');
    return saved === 'true';
  });
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [currentPage, setCurrentPage] = useState(() => {
    return localStorage.getItem('currentPage') || "customer";
  });
  
  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    const saved = localStorage.getItem('sidebarExpanded');
    return saved === 'true';
  });
  
  const [sidebarPosition] = useState('left');
  const [sidebarCollapsed] = useState(false);

  // Save to localStorage whenever states change
  useEffect(() => {
    localStorage.setItem('isAuthenticated', isAuthenticated);
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('currentPage', currentPage);
  }, [currentPage]);

  useEffect(() => {
    localStorage.setItem('sidebarExpanded', sidebarExpanded);
  }, [sidebarExpanded]);

  const pages = {
    customer: <CustomerDashboard sidebarExpanded={sidebarExpanded} />,
    CustomerFileList: <CustomerFileList sidebarExpanded={sidebarExpanded} />,
    ApprovalList: <ApprovalList sidebarExpanded={sidebarExpanded} />,
    ApprovalHistory: <ApprovalHistory sidebarExpanded={sidebarExpanded} />,
    ApprovalDisapprove: <ApprovalDisapprove sidebarExpanded={sidebarExpanded} />,
    Reporting: <Reports sidebarExpanded={sidebarExpanded} />,

    // Maintenance pages
    MaintenanceApprover: <Approver sidebarExpanded={sidebarExpanded} />,
    MaintenanceCompanyCodeData: <CompanyCodeData sidebarExpanded={sidebarExpanded} />,
    MaintenanceOthers: <Others sidebarExpanded={sidebarExpanded} />,
    MaintenanceSalesAreaData: <SalesAreaData sidebarExpanded={sidebarExpanded} />,
    MaintenanceGeneralData: <GeneralData sidebarExpanded={sidebarExpanded} />,

    // Other pages
    UserAccount: <UserAccount sidebarExpanded={sidebarExpanded} />,
    RolePermissions: <RolePermissions sidebarExpanded={sidebarExpanded} />,
    MyProfile: <MyProfile sidebarExpanded={sidebarExpanded} />,
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentPage("customer");
    // Clear localStorage on logout
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentPage');
    localStorage.removeItem('sidebarExpanded');
  };

  const getMainContentStyles = () => {
    const baseStyle = {
      flex: 1,
      overflowY: "auto",
      transition: "all 0.3s ease",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };

    // Check if horizontal (top/bottom)
    const isHorizontal = sidebarPosition === 'top' || sidebarPosition === 'bottom';

    if (isHorizontal) {
      // For top/bottom - always add margin (64px = 4rem)
      switch (sidebarPosition) {
        case 'top':
          return { ...baseStyle, marginTop: "64px" }; 
        case 'bottom':
          return { ...baseStyle, marginBottom: "64px" }; 
        default:
          return baseStyle;
      }
    }

    // For left/right - only add margin when NOT collapsed
    if (sidebarCollapsed) {
      return baseStyle;
    }

    switch (sidebarPosition) {
      case 'left':
        return { ...baseStyle, marginLeft: "256px" }; 
      case 'right':
        return { ...baseStyle, marginRight: "256px" }; 
      default:
        return { ...baseStyle, marginLeft: "256px" };
    }
  };

  if (!isAuthenticated) {
    return (
      <Login
        setIsAuthenticated={setIsAuthenticated}
        setCurrentUser={setCurrentUser}
      />
    );
  }

  return (
    <div className="App">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
        isExpanded={sidebarExpanded}
        setIsExpanded={setSidebarExpanded}
      />

      <main 
        className="transition-all duration-300"
        style={{
          marginLeft: sidebarExpanded ? '256px' : '80px',
          minHeight: '100vh',
          width: `calc(100% - ${sidebarExpanded ? '256px' : '80px'})`,
          overflow: 'auto'
        }}
      >
        {pages[currentPage] || <div className="p-8">Page not found</div>}
        <Notification />
      </main>
    </div>
  );
}

export default App;