import React, { useState, useEffect } from 'react';
import { Users, UserCheck, UserX, Clock, Search, RefreshCw, TrendingUp, TrendingDown, Filter, Download, MoreVertical, Calendar, Building2, Phone, Mail, Activity, PieChart, BarChart3, Sparkles } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { supabase } from '../../lib/supabaseClient';

const CustomerDashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      setIsRefreshing(true);

      const { data: detailsData, error: detailsError } = await supabase
        .from('Details')
        .select(`
          id,
          CMFCode,
          sbCompanyName,
          sbBusinessName,
          sbBIRRegisteredName,
          TelephoneNumber,
          MobileNumber,
          cust1ContactName,
          DateCreated,
          isSubmitted,
          AccountGroup,
          CustomerClass,
          ApprovedCMF!ApprovedCMF_DetailsID_fkey (
            id,
            isApproved,
            Status,
            DateApproved
          )
        `)
        .order('DateCreated', { ascending: false });

      if (detailsError) throw detailsError;

      const transformedCustomers = detailsData.map(detail => {
        let status = 'Draft';
        
        if (detail.ApprovedCMF && detail.ApprovedCMF.length > 0) {
          const approval = detail.ApprovedCMF[0];
          if (approval.isApproved === true) {
            status = 'Active';
          } else if (approval.Status === false) {
            status = 'Disapprove';
          } else if (approval.Status === true && approval.isApproved === false) {
            status = 'Pending';
          }
        }

        return {
          id: detail.id,
          code: detail.CMFCode || 'N/A',
          companyName: detail.sbCompanyName || detail.sbBusinessName || detail.sbBIRRegisteredName || 'N/A',
          contactPerson: detail.cust1ContactName || 'N/A',
          phone: detail.MobileNumber || detail.TelephoneNumber || 'N/A',
          category: detail.AccountGroup || 'N/A',
          customerClass: detail.CustomerClass || 'N/A',
          dateCreated: detail.DateCreated,
          status: status
        };
      });

      setCustomers(transformedCustomers);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError(err.message);
    } finally {
      setLoading(false);
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === 'Active').length;
  const DisapproveCustomers = customers.filter(c => c.status === 'Disapprove').length;
  const pendingCustomers = customers.filter(c => c.status === 'Pending').length;
  const draftCustomers = customers.filter(c => c.status === 'Draft').length;

  const currentMonth = new Date().getMonth();
  const lastMonthCustomers = customers.filter(c => {
    const date = new Date(c.dateCreated);
    return date.getMonth() === currentMonth - 1;
  }).length;
  const thisMonthCustomers = customers.filter(c => {
    const date = new Date(c.dateCreated);
    return date.getMonth() === currentMonth;
  }).length;
  const growthRate = lastMonthCustomers > 0 ? (((thisMonthCustomers - lastMonthCustomers) / lastMonthCustomers) * 100).toFixed(1) : 0;
  const conversionRate = totalCustomers > 0 ? ((activeCustomers / totalCustomers) * 100).toFixed(1) : 0;

  const getMonthlyData = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyCount = {};
    
    customers.forEach(customer => {
      const date = new Date(customer.dateCreated);
      const monthYear = `${monthNames[date.getMonth()]} ${date.getFullYear().toString().slice(2)}`;
      monthlyCount[monthYear] = (monthlyCount[monthYear] || 0) + 1;
    });

    return Object.entries(monthlyCount)
      .slice(-6)
      .map(([month, customers]) => ({ month, customers }));
  };

  const statusData = [
    { name: 'Active', value: activeCustomers, color: '#10b981' },
    { name: 'Pending', value: pendingCustomers, color: '#f59e0b' },
    { name: 'Disapprove', value: DisapproveCustomers, color: '#ef4444' },
    { name: 'Draft', value: draftCustomers, color: '#6b7280' }
  ];

  const getCategoryData = () => {
    const categoryCount = {};
    customers.forEach(customer => {
      const cat = customer.category !== 'N/A' ? customer.category : 'Uncategorized';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });

    return Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.code.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All Status' || customer.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statuses = ['All Status', 'Active', 'Pending', 'Disapprove', 'Draft'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-blue-600 rounded-full animate-spin" style={{ animationDuration: '1.5s' }}></div>
          </div>
          <p className="mt-6 text-gray-700 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md bg-white rounded-2xl shadow-xl p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserX className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Data</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={fetchCustomers}
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');
        
        * {
          font-family: 'Inter', sans-serif;
        }
        
        h1, h2, h3, .stat-number {
          font-family: 'Poppins', sans-serif;
        }
        
        .stat-card {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
          position: relative;
          overflow: hidden;
        }
        
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, transparent, currentColor, transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        .stat-card:hover::before {
          opacity: 1;
        }
        
        .stat-card-blue::before { color: #3b82f6; }
        .stat-card-green::before { color: #10b981; }
        .stat-card-amber::before { color: #f59e0b; }
        .stat-card-red::before { color: #ef4444; }
        .stat-card-gray::before { color: #6b7280; }
        .stat-card-blue::before { color: #8b5cf6; }
        
        .stat-card:nth-child(1) { animation-delay: 0.1s; }
        .stat-card:nth-child(2) { animation-delay: 0.15s; }
        .stat-card:nth-child(3) { animation-delay: 0.2s; }
        .stat-card:nth-child(4) { animation-delay: 0.25s; }
        .stat-card:nth-child(5) { animation-delay: 0.3s; }
        .stat-card:nth-child(6) { animation-delay: 0.35s; }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .chart-card {
          animation: fadeIn 0.8s ease-out forwards;
          opacity: 0;
          animation-delay: 0.4s;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .table-row {
          animation: fadeIn 0.4s ease-out forwards;
          opacity: 0;
        }
        
        .decorative-line {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, transparent, currentColor 50%, transparent);
          opacity: 0.3;
        }
        
        .stat-card:hover .decorative-line {
          opacity: 0.6;
          animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
        
        .metric-badge {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.5);
        }
        
        .glass-effect {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.8);
        }
        
        .bar-gradient {
          background: linear-gradient(180deg, #8b5cf6 0%, #6366f1 50%, #3b82f6 100%);
        }
        
        .glow-effect {
          box-shadow: 0 0 20px rgba(139, 92, 246, 0.3), 0 0 40px rgba(59, 130, 246, 0.2);
        }
      `}</style>

      <div className="max-w-[1800px] mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 via-blue-500 to-blue-500 rounded-2xl opacity-20 blur-2xl"></div>
              <div className="relative">
                <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-blue-600 via-blue-600 to-blue-600 bg-clip-text text-transparent mb-2 flex items-center gap-3">
                  <Sparkles className="w-10 h-10 text-blue-500" />
                  Customer Master File
                </h1>
                <p className="text-gray-600 text-sm lg:text-base font-medium">Real-time analytics and comprehensive insights dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-blue-600 hover:text-blue-600 hover:shadow-lg transition-all duration-300 flex items-center gap-2">
                <Download className="w-5 h-5" />
                <span>Export</span>
              </button>
              <button
                onClick={fetchCustomers}
                disabled={isRefreshing}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-6 mb-8">
          {/* Total Customers */}
          <div className="stat-card stat-card-blue glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/40 group-hover:shadow-blue-500/60 transition-shadow duration-300 group-hover:scale-110 transform">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div className="metric-badge px-3 py-1 rounded-full">
                <span className="text-xs font-bold text-blue-600">ALL</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">Total Customers</p>
            <p className="text-5xl font-black text-gray-900 stat-number mb-3">{totalCustomers}</p>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-green-600 font-bold">{growthRate}%</span>
              <span className="text-gray-500 font-medium">vs last month</span>
            </div>
            <div className="decorative-line" style={{ color: '#3b82f6' }}></div>
          </div>

          {/* Active Customers */}
          <div className="stat-card stat-card-green glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/40 group-hover:shadow-green-500/60 transition-shadow duration-300 group-hover:scale-110 transform">
                <UserCheck className="w-7 h-7 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
                <span className="text-xs font-bold text-green-600">LIVE</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">Active</p>
            <p className="text-5xl font-black text-gray-900 stat-number mb-3">{activeCustomers}</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-600 font-bold">{conversionRate}%</span>
              <span className="text-gray-500 font-medium">conversion rate</span>
            </div>
            <div className="decorative-line" style={{ color: '#10b981' }}></div>
          </div>

          {/* Pending */}
          <div className="stat-card stat-card-amber glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/40 group-hover:shadow-amber-500/60 transition-shadow duration-300 group-hover:scale-110 transform">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <div className="metric-badge px-3 py-1 rounded-full">
                <span className="text-xs font-bold text-amber-600">REVIEW</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">Pending</p>
            <p className="text-5xl font-black text-gray-900 stat-number mb-3">{pendingCustomers}</p>
            <div className="text-sm text-gray-500 font-medium">Awaiting approval</div>
            <div className="decorative-line" style={{ color: '#f59e0b' }}></div>
          </div>

          {/* Disapprove */}
          <div className="stat-card stat-card-red glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/40 group-hover:shadow-red-500/60 transition-shadow duration-300 group-hover:scale-110 transform">
                <UserX className="w-7 h-7 text-white" />
              </div>
              <div className="metric-badge px-3 py-1 rounded-full">
                <span className="text-xs font-bold text-red-600">BLOCKED</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">Disapprove</p>
            <p className="text-5xl font-black text-gray-900 stat-number mb-3">{DisapproveCustomers}</p>
            <div className="text-sm text-gray-500 font-medium">Did not qualify</div>
            <div className="decorative-line" style={{ color: '#ef4444' }}></div>
          </div>

          {/* Draft */}
          <div className="stat-card stat-card-gray glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-gray-500 to-slate-600 rounded-2xl flex items-center justify-center shadow-lg shadow-gray-500/40 group-hover:shadow-gray-500/60 transition-shadow duration-300 group-hover:scale-110 transform">
                <Activity className="w-7 h-7 text-white" />
              </div>
              <div className="metric-badge px-3 py-1 rounded-full">
                <span className="text-xs font-bold text-gray-600">DRAFT</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">Draft</p>
            <p className="text-5xl font-black text-gray-900 stat-number mb-3">{draftCustomers}</p>
            <div className="text-sm text-gray-500 font-medium">Incomplete forms</div>
            <div className="decorative-line" style={{ color: '#6b7280' }}></div>
          </div>

          {/* This Month - Special Featured Card */}
          <div className="stat-card stat-card-gray glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-1 group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-blue-600/10 to-blue-600/10"></div>
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/50 group-hover:shadow-blue-500/70 transition-shadow duration-300 group-hover:scale-110 transform">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <div className="metric-badge px-3 py-1 rounded-full">
                  <span className="text-xs font-bold text-blue-600">NEW</span>
                </div>
              </div>
              <p className="text-gray-600 text-sm font-semibold mb-1 uppercase tracking-wide">This Month</p>
              <p className="text-5xl font-black bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent stat-number mb-3">{thisMonthCustomers}</p>
              <div className="text-sm text-gray-500 font-medium">New registrations</div>
              <div className="decorative-line" style={{ color: '#8b5cf6' }}></div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Line Chart */}
          <div className="chart-card lg:col-span-2 glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">Customer Growth Trend</h3>
                <p className="text-sm text-gray-500 font-medium">Monthly registration overview</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={getMonthlyData()}>
                <defs>
                  <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="50%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: '12px', fontWeight: '600' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px', fontWeight: '600' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    fontWeight: '600'
                  }}
                />
                <Area type="monotone" dataKey="customers" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorCustomers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="chart-card glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">Status Distribution</h3>
                <p className="text-sm text-gray-500 font-medium">Current breakdown</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <PieChart className="w-6 h-6 text-white" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPie>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    fontWeight: '600'
                  }}
                />
              </RechartsPie>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {statusData.map((status, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: status.color }}></div>
                  <span className="text-sm text-gray-700 font-semibold">{status.name}: <span className="font-black">{status.value}</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Enhanced Bar Chart */}
        <div className="chart-card glass-effect rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">Customer Categories</h3>
              <p className="text-sm text-gray-500 font-medium">Distribution by account group</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={getCategoryData()} margin={{ top: 20, right: 30, left: 20, bottom: 100 }}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="category" 
                stroke="#6b7280" 
                style={{ fontSize: '11px', fontWeight: '600' }} 
                angle={-45} 
                textAnchor="end" 
                height={100}
              />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px', fontWeight: '600' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                  fontWeight: '600'
                }}
                cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }}
              />
              <Bar 
                dataKey="count" 
                fill="url(#barGradient)" 
                radius={[12, 12, 0, 0]}
                animationDuration={1000}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table Section */}
        <div className="glass-effect rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 via-blue-50 to-blue-50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Customer Records</h2>
                <p className="text-gray-600 text-sm font-medium">Comprehensive list of all customers</p>
              </div>
            </div>
          </div>

          <div className="p-6 border-b border-gray-200 bg-gray-50/50">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 font-medium"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none pl-12 pr-10 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 cursor-pointer min-w-[180px] font-semibold"
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">CMF Code</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Company Name</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Contact Person</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Date Created</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-black text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer, index) => (
                    <tr 
                      key={customer.id} 
                      className="table-row hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-50 transition-all duration-200"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-black text-blue-600">{customer.code}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-blue-400" />
                          <span className="text-sm font-bold text-gray-900">{customer.companyName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-700">{customer.contactPerson}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-600">{customer.phone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-700">{customer.category}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-600">
                          {customer.dateCreated 
                            ? new Date(customer.dateCreated).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })
                            : 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-4 py-2 inline-flex text-xs font-black rounded-full shadow-md ${
                          customer.status === 'Active' 
                            ? 'bg-green-100 text-green-700 ring-2 ring-green-600/30' 
                            : customer.status === 'Disapprove'
                            ? 'bg-red-100 text-red-700 ring-2 ring-red-600/30'
                            : customer.status === 'Pending'
                            ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-600/30'
                            : 'bg-gray-100 text-gray-700 ring-2 ring-gray-600/30'
                        }`}>
                          {customer.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="p-2 hover:bg-blue-100 rounded-lg transition-colors duration-200">
                          <MoreVertical className="w-5 h-5 text-gray-400" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <Users className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-600 text-lg font-bold mb-1">No customers found</p>
                        <p className="text-gray-500 text-sm font-medium">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 font-medium">
                Showing <span className="font-black text-gray-900">{filteredCustomers.length}</span> of <span className="font-black text-gray-900">{totalCustomers}</span> customers
              </span>
              <span className="text-gray-500 text-xs font-semibold">Last updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;