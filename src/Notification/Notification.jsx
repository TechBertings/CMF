import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle, X, RefreshCw, FileText, GripVertical, AlertCircle, Sparkles, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export default function Notification() {
  const [settingsPanelOpen, setSettingsPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Panel draggable & resizable states
  const [position, setPosition] = useState({ x: window.innerWidth - 450, y: 20 });
  const [width, setWidth] = useState(450);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeSide, setResizeSide] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, width: 0, posX: 0 });
  const panelRef = useRef(null);

  // Icon draggable states
  const [iconPosition, setIconPosition] = useState({ x: window.innerWidth - 100, y: 20 });
  const [isDraggingIcon, setIsDraggingIcon] = useState(false);
  const [iconDragStart, setIconDragStart] = useState({ x: 0, y: 0 });
  const iconRef = useRef(null);

  useEffect(() => {
    fetchNotifications();

    const detailsChannel = supabase
      .channel('details-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'Details' }, (payload) => {
        console.log('Details change received!', payload);
        fetchNotifications();
      })
      .subscribe();

    const approvedChannel = supabase
      .channel('approved-cmf-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ApprovedCMF' }, (payload) => {
        console.log('ApprovedCMF change received!', payload);
        fetchNotifications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(detailsChannel);
      supabase.removeChannel(approvedChannel);
    };
  }, []);

  useEffect(() => {
    if (settingsPanelOpen) {
      fetchNotifications();
    }
  }, [settingsPanelOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data: detailsData, error: detailsError } = await supabase
        .from('Details')
        .select('*')
        .or('Notification.is.null,Notification.eq.false')
        .order('DateCreated', { ascending: false });

      if (detailsError) throw detailsError;

      const { data: approvedData, error: approvedError } = await supabase
        .from('ApprovedCMF')
        .select('*')
        .or('Notification.is.null,Notification.eq.false')
        .order('created_at', { ascending: false });

      if (approvedError) throw approvedError;

      const combinedData = [
        ...(detailsData || []).map(item => ({ ...item, source: 'Details' })),
        ...(approvedData || []).map(item => ({ ...item, source: 'ApprovedCMF' }))
      ];

      combinedData.sort((a, b) => {
        const dateA = new Date(a.DateCreated || a.created_at);
        const dateB = new Date(b.DateCreated || b.created_at);
        return dateB - dateA;
      });

      setNotifications(combinedData);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleIconMouseDown = (e) => {
    setIsDraggingIcon(true);
    setIconDragStart({
      x: e.clientX - iconPosition.x,
      y: e.clientY - iconPosition.y
    });
    e.stopPropagation();
  };

  const handleIconMouseMove = (e) => {
    if (isDraggingIcon) {
      const newX = Math.max(20, Math.min(window.innerWidth - 80, e.clientX - iconDragStart.x));
      const newY = Math.max(20, Math.min(window.innerHeight - 80, e.clientY - iconDragStart.y));
      setIconPosition({ x: newX, y: newY });
    }
  };

  const handleIconMouseUp = () => {
    setIsDraggingIcon(false);
  };

  useEffect(() => {
    if (isDraggingIcon) {
      document.addEventListener('mousemove', handleIconMouseMove);
      document.addEventListener('mouseup', handleIconMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleIconMouseMove);
        document.removeEventListener('mouseup', handleIconMouseUp);
      };
    }
  }, [isDraggingIcon, iconDragStart, iconPosition]);

  const handleMouseDown = (e) => {
    if (e.target.closest('.resize-handle') || e.target.closest('button')) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newX = Math.max(0, Math.min(window.innerWidth - width, e.clientX - dragStart.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 600, e.clientY - dragStart.y));
      setPosition({ x: newX, y: newY });
    }

    if (isResizing && resizeSide === 'left') {
      const deltaX = e.clientX - resizeStart.x;
      const newWidth = Math.max(350, Math.min(900, resizeStart.width - deltaX));
      const widthDiff = resizeStart.width - newWidth;
      const newX = resizeStart.posX + widthDiff;
      setWidth(newWidth);
      setPosition(prev => ({ ...prev, x: newX }));
    }

    if (isResizing && resizeSide === 'right') {
      const newWidth = Math.max(350, Math.min(900, e.clientX - position.x));
      setWidth(newWidth);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeSide(null);
  };

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, position, width]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleNotificationClick = async (notif) => {
    setSelectedNotification(notif);
    setShowModal(true);

    try {
      const tableName = notif.source === 'Details' ? 'Details' : 'ApprovedCMF';
      const { error } = await supabase
        .from(tableName)
        .update({ Notification: true })
        .eq('id', notif.id);

      if (error) throw error;
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
    } catch (error) {
      console.error('Failed to update:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedNotification(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const totalUnread = notifications.length;

  return (
    <>
      {/* Draggable Notification Icon - Modern Design */}
      <div
        ref={iconRef}
        onMouseDown={handleIconMouseDown}
        onClick={() => {
          if (!isDraggingIcon) {
            setSettingsPanelOpen(!settingsPanelOpen);
          }
        }}
        style={{
          position: 'fixed',
          left: `${iconPosition.x}px`,
          top: `${iconPosition.y}px`,
          cursor: isDraggingIcon ? 'grabbing' : 'grab',
          userSelect: 'none',
          zIndex: 1000
        }}
        className="group"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-600 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-all duration-300 animate-pulse"></div>
          <div className="relative p-4 bg-gradient-to-br from-blue-600 via-blue-600 to-blue-600 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 hover:scale-110 transition-all duration-300 border-2 border-white/20">
            <Bell size={15} className={totalUnread > 0 ? 'animate-wiggle' : ''} strokeWidth={2.5} />
            {totalUnread > 0 && (
              <div className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-black rounded-full h-7 w-7 flex items-center justify-center border-3 border-white shadow-lg animate-bounce">
                <span className="drop-shadow-lg">{totalUnread > 99 ? '99+' : totalUnread}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop with Blur */}
      {settingsPanelOpen && (
        <div
          onClick={() => setSettingsPanelOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-md z-40 transition-all duration-300"
        />
      )}

      {/* Modern Notification Panel */}
      {settingsPanelOpen && (
        <div
          ref={panelRef}
          onMouseDown={handleMouseDown}
          style={{
            position: 'fixed',
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: `${width}px`,
            height: '680px',
            cursor: isDragging ? 'grabbing' : 'default',
            userSelect: 'none',
            zIndex: 50
          }}
          className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-blue-200/50"
        >
          {/* Resize Handles with Modern Style */}
          <div
            className="resize-handle absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-gradient-to-r hover:from-blue-500/30 hover:to-transparent transition-all z-10 group"
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
              setResizeSide('left');
              setResizeStart({ x: e.clientX, width: width, posX: position.x });
            }}
          >
            <div className="absolute left-0.5 top-1/2 -translate-y-1/2 w-1 h-16 bg-gradient-to-b from-blue-400 to-blue-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div
            className="resize-handle absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-gradient-to-l hover:from-blue-500/30 hover:to-transparent transition-all z-10 group"
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
              setResizeSide('right');
              setResizeStart({ x: e.clientX, width: width, posX: position.x });
            }}
          >
            <div className="absolute right-0.5 top-1/2 -translate-y-1/2 w-1 h-16 bg-gradient-to-b from-blue-400 to-blue-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Gradient Header - More Modern */}
          <div className="relative bg-gradient-to-br from-blue-600 via-blue-600 to-blue-600 text-white p-6 cursor-grab active:cursor-grabbing overflow-hidden">
            {/* Animated Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-60 h-60 bg-blue-300 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>
            
            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-3">
                <GripVertical size={22} className="opacity-60 hover:opacity-100 transition-opacity" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black tracking-tight">Notifications</h2>
                    <Sparkles size={20} className="animate-pulse" />
                  </div>
                  <p className="text-xs text-blue-100 mt-1.5 font-medium">
                    {totalUnread > 0 ? `${totalUnread} new update${totalUnread !== 1 ? 's' : ''} waiting` : 'All caught up!'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRefresh}
                  className="p-2.5 hover:bg-white/20 rounded-xl transition-all hover:scale-110 active:scale-95"
                >
                  <RefreshCw size={20} className={refreshing ? 'animate-spin' : ''} strokeWidth={2.5} />
                </button>
                <button
                  onClick={() => setSettingsPanelOpen(false)}
                  className="p-2.5 hover:bg-white/20 rounded-xl transition-all hover:scale-110 active:scale-95"
                >
                  <X size={22} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>

          {/* Content Area with Modern Scrollbar */}
          <div className="overflow-y-auto h-[calc(100%-96px)] bg-gradient-to-b from-gray-50 to-white custom-scrollbar">
            <style jsx>{`
              .custom-scrollbar::-webkit-scrollbar {
                width: 8px;
              }
              .custom-scrollbar::-webkit-scrollbar-track {
                background: transparent;
              }
              .custom-scrollbar::-webkit-scrollbar-thumb {
                background: linear-gradient(to bottom, #4c00ffff, #466defff);
                border-radius: 10px;
              }
              .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(to bottom, #7c3aed, #2637d3ff);
              }
              @keyframes wiggle {
                0%, 100% { transform: rotate(-5deg); }
                50% { transform: rotate(5deg); }
              }
              .animate-wiggle {
                animation: wiggle 0.5s ease-in-out infinite;
              }
            `}</style>

            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 animate-pulse" size={24} />
                  </div>
                  <p className="text-gray-600 font-medium">Loading your notifications...</p>
                </div>
              </div>
            ) : (
              <>
                {notifications.length > 0 ? (
                  <div className="p-5 space-y-4">
                    {/* Stats Card - More Visual */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 shadow-lg">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                      <div className="relative flex items-center justify-between">
                        <div>
                          <h3 className="font-black text-white text-xl mb-1">Fresh Updates</h3>
                          <p className="text-blue-100 text-sm font-medium">You have unread notifications</p>
                        </div>
                        <div className="bg-white/20 backdrop-blur-xl text-white rounded-2xl h-16 w-16 flex items-center justify-center font-black text-2xl shadow-xl border border-white/30">
                          {notifications.length}
                        </div>
                      </div>
                    </div>

                    {/* Notification Cards - Cleaner Design */}
                    <div className="space-y-3">
                      {notifications.map((notif, index) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          style={{ animationDelay: `${index * 50}ms` }}
                          className="group relative bg-white rounded-2xl p-4 shadow-md hover:shadow-xl transition-all cursor-pointer border border-gray-100 hover:border-blue-300 hover:-translate-y-1 animate-fadeIn"
                        >
                          {/* Gradient Border on Hover */}
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                          
                          <div className="relative">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                                  <FileText size={16} className="text-white" strokeWidth={2.5} />
                                </div>
                                <span className="text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1.5 rounded-full">
                                  {notif.source === 'Details' ? '📋 CMF' : '✅ Approval'}
                                </span>
                                {notif.isSubmitted && (
                                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-full">
                                    ✓ Submitted
                                  </span>
                                )}
                                {notif.isApproved !== undefined && (
                                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                                    notif.isApproved 
                                      ? 'text-emerald-700 bg-emerald-100' 
                                      : 'text-red-700 bg-red-100'
                                  }`}>
                                    {notif.isApproved ? '✓ Approved' : '✗ Disapproved'}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h4 className="font-bold text-gray-900 mb-2 text-base group-hover:text-blue-600 transition-colors">
                              {notif.source === 'Details' 
                                ? (notif.CMFCode ? `CMF #${notif.CMFCode}` : '📄 New CMF Entry')
                                : `✅ Approval #${notif.id}`
                              }
                            </h4>

                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                              {notif.source === 'Details' 
                                ? (notif.sbTradeName || notif.sbBusinessName || notif.sbCompanyName || 'No trade name')
                                : (notif.Status || 'Pending Approval')
                              }
                            </p>

                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                {formatDate(notif.DateCreated || notif.created_at || notif.DateApproved)}
                              </span>
                              {notif.NatureOfUpdate && (
                                <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                                  {notif.NatureOfUpdate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-8">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                      <div className="relative bg-gradient-to-br from-blue-100 to-blue-100 rounded-full p-10">
                        <CheckCircle size={72} className="text-blue-600" strokeWidth={2} />
                      </div>
                    </div>
                    <h3 className="text-3xl font-black text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent">
                      All Clear!
                    </h3>
                    <p className="text-gray-500 font-medium">You're all caught up. No new notifications right now.</p>
                  </div>
                )}

                {/* Quick Stats - Modern Cards */}
                {notifications.length > 0 && (
                  <div className="p-5 bg-gradient-to-br from-gray-50 to-blue-50/30 border-t border-gray-200">
                    <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <TrendingUp size={18} className="text-blue-600" />
                      Quick Stats
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-blue-100 hover:shadow-md transition-all">
                        <div className="text-3xl font-black bg-gradient-to-br from-blue-600 to-blue-600 bg-clip-text text-transparent">
                          {notifications.length || 0}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 font-semibold">Unread</div>
                      </div>
                      <div className="bg-white rounded-xl p-4 text-center shadow-sm border border-emerald-100 hover:shadow-md transition-all">
                        <div className="text-3xl font-black bg-gradient-to-br from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                          {notifications.filter(n => n.isSubmitted === true).length || 0}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 font-semibold">Submitted</div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal - Modern Redesign */}
      {showModal && selectedNotification && (
        <div
          onClick={closeModal}
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-slideUp"
          >
            <style jsx>{`
              @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
              }
              @keyframes slideUp {
                from { transform: translateY(20px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
              }
              .animate-fadeIn {
                animation: fadeIn 0.3s ease-out;
              }
              .animate-slideUp {
                animation: slideUp 0.4s ease-out;
              }
            `}</style>

            {/* Modal Header - Premium Look */}
            <div className="relative bg-gradient-to-br from-blue-600 via-blue-600 to-blue-600 text-white p-8 overflow-hidden">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-300 rounded-full blur-3xl"></div>
              </div>
              
              <div className="relative flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30">
                      <FileText size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-blue-100 mb-1">
                        {selectedNotification.source === 'Details' ? 'Customer Master File' : 'Approval Record'}
                      </p>
                      <h3 className="text-3xl font-black">
                        {selectedNotification.source === 'Details' 
                          ? (selectedNotification.CMFCode ? `CMF #${selectedNotification.CMFCode}` : 'CMF Details')
                          : `Approval #${selectedNotification.id}`
                        }
                      </h3>
                    </div>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="p-3 hover:bg-white/20 rounded-2xl transition-all hover:scale-110 active:scale-95 backdrop-blur-xl"
                >
                  <X size={26} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Modal Content - Clean Grid */}
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-180px)] bg-gradient-to-b from-gray-50 to-white">
              {selectedNotification.source === 'Details' ? (
                <>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      { label: 'CMF Code', value: selectedNotification.CMFCode },
                      { label: 'SAP Code', value: selectedNotification.SAPCode },
                      { label: 'Trade Name', value: selectedNotification.sbTradeName },
                      { label: 'Business Name', value: selectedNotification.sbBusinessName },
                      { label: 'TIN Number', value: selectedNotification.TINNumber },
                      { label: 'Nature of Update', value: selectedNotification.NatureOfUpdate },
                      { label: 'Date Created', value: selectedNotification.DateCreated ? new Date(selectedNotification.DateCreated).toLocaleString() : 'N/A' },
                      { label: 'Status', value: selectedNotification.isSubmitted ? '✓ Submitted' : '○ Draft' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 hover:border-blue-300 transition-all">
                        <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wide">{item.label}</p>
                        <p className="font-bold text-gray-900 text-sm">{item.value || 'N/A'}</p>
                      </div>
                    ))}
                  </div>

                  {(selectedNotification.sbAddress || selectedNotification.sbCity) && (
                    <div className="mb-6">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-lg">
                        <div className="p-2 bg-blue-100 rounded-xl">
                          <AlertCircle size={20} className="text-blue-600" />
                        </div>
                        Address Information
                      </h4>
                      <div className="bg-gradient-to-br from-blue-50 to-blue-50 rounded-2xl p-5 border border-blue-200">
                        <p className="text-gray-700 font-medium leading-relaxed">
                          {[
                            selectedNotification.sbAddress,
                            selectedNotification.sbCity,
                            selectedNotification.sbProvinces,
                            selectedNotification.sbRegion
                          ].filter(Boolean).join(', ') || 'No address provided'}
                        </p>
                      </div>
                    </div>
                  )}

                  {(selectedNotification.TelephoneNumber || selectedNotification.MobileNumber) && (
                    <div>
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-lg">
                        <div className="p-2 bg-emerald-100 rounded-xl">
                          <AlertCircle size={20} className="text-emerald-600" />
                        </div>
                        Contact Information
                      </h4>
                      <div className="space-y-3">
                        {selectedNotification.TelephoneNumber && (
                          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                            <p className="text-xs font-bold text-gray-500 mb-1">Telephone</p>
                            <p className="text-gray-900 font-bold">{selectedNotification.TelephoneNumber}</p>
                          </div>
                        )}
                        {selectedNotification.MobileNumber && (
                          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                            <p className="text-xs font-bold text-gray-500 mb-1">Mobile</p>
                            <p className="text-gray-900 font-bold">{selectedNotification.MobileNumber}</p>
                          </div>
                        )}
                        {selectedNotification.FAXNumber && (
                          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                            <p className="text-xs font-bold text-gray-500 mb-1">Fax</p>
                            <p className="text-gray-900 font-bold">{selectedNotification.FAXNumber}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
                      <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wide">Status</p>
                      <p className="font-bold text-gray-900 text-lg">{selectedNotification.Status || 'N/A'}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
                      <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wide">Approved By</p>
                      <p className="font-bold text-gray-900 text-lg">{selectedNotification.ApprovedBy || 'N/A'}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 col-span-2">
                      <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wide">Date Approved</p>
                      <p className="font-bold text-gray-900 text-lg">
                        {selectedNotification.DateApproved 
                          ? new Date(selectedNotification.DateApproved).toLocaleString() 
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}