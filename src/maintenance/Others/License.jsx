import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import Swal from 'sweetalert2';
import { Package, Users, Trash2, ArrowLeft, Plus, Edit2, Save, X } from 'lucide-react';
import { db } from '../../firebase';
import { supabase } from "../../lib/supabaseClient";

export default function LicenseSelectionPage({ setNewUserData, setSelectedUser }) {
    // State Management
    const [filteredServices, setFilteredServices] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [clients, setClients] = useState([]);
    const [usersByClient, setUsersByClient] = useState({});
    const [viewingServiceDetails, setViewingServiceDetails] = useState(false);
    const [selectedClientId, setSelectedClientId] = useState(null);
    const [viewingClient, setViewingClient] = useState(false);
    const [togglingUserId, setTogglingUserId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('createdAt');
    const [sortOrder, setSortOrder] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // License Management State
    const [showAddLicense, setShowAddLicense] = useState(false);
    const [editingLicense, setEditingLicense] = useState(null);
    const [newLicenseKey, setNewLicenseKey] = useState('');

    // Fetch Licenses from Supabase
    const fetchLicenses = async () => {
        try {
            const { data, error } = await supabase
                .from('licenses')
                .select('*')
                .eq('is_active', true);

            if (error) throw error;
            return data.map(license => license.license_key);
        } catch (error) {
            console.error('Error fetching licenses from Supabase:', error);
            return [];
        }
    };

    // Fetch License Cards from Firebase
    useEffect(() => {
        const fetchLicenseCards = async () => {
            setLoadingUsers(true);
            try {
                // Get active licenses from Supabase
                const activeLicenseKeys = await fetchLicenses();

                if (activeLicenseKeys.length === 0) {
                    setFilteredServices([]);
                    setLoadingUsers(false);
                    return;
                }

                const ref = collection(db, "services");
                const snapshot = await getDocs(ref);

                // Filter for licenses that are active in Supabase
                const filtered = snapshot.docs
                    .filter(doc => activeLicenseKeys.includes(doc.id))
                    .map(doc => ({
                        id: doc.id,
                        ...doc.data(),
                        hasLicense: true,
                    }));

                setFilteredServices(filtered);
            } catch (err) {
                console.error("Error loading license cards:", err);
                Swal.fire({
                    icon: 'error',
                    title: 'Error Loading Licenses',
                    text: 'Failed to fetch license data.',
                });
                setFilteredServices([]);
            } finally {
                setLoadingUsers(false);
            }
        };

        fetchLicenseCards();
    }, []);

    // Add License to Supabase
    const handleAddLicense = async () => {
        if (!newLicenseKey.trim()) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Input',
                text: 'Please enter a license key.',
            });
            return;
        }

        try {
            const { data, error } = await supabase
                .from('licenses')
                .insert([
                    {
                        license_key: newLicenseKey.trim(),
                        is_active: true,
                        created_at: new Date().toISOString(),
                    }
                ])
                .select();

            if (error) throw error;

            Swal.fire({
                icon: 'success',
                title: 'License Added!',
                text: 'The license has been added successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            setNewLicenseKey('');
            setShowAddLicense(false);
            
            // Refresh the list
            window.location.reload();
        } catch (error) {
            console.error('Error adding license:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'Failed to add license.',
            });
        }
    };

    // Update License in Supabase
    const handleUpdateLicense = async (oldKey, newKey) => {
        try {
            const { error } = await supabase
                .from('licenses')
                .update({ license_key: newKey.trim() })
                .eq('license_key', oldKey);

            if (error) throw error;

            Swal.fire({
                icon: 'success',
                title: 'License Updated!',
                text: 'The license has been updated successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            setEditingLicense(null);
            window.location.reload();
        } catch (error) {
            console.error('Error updating license:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to update license.',
            });
        }
    };

    // Delete License from Supabase
    const handleDeleteLicense = async (licenseKey) => {
        try {
            const confirm = await Swal.fire({
                title: 'Are you sure?',
                text: "This will deactivate the license!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, deactivate it!',
            });

            if (!confirm.isConfirmed) return;

            const { error } = await supabase
                .from('licenses')
                .update({ is_active: false })
                .eq('license_key', licenseKey);

            if (error) throw error;

            Swal.fire({
                icon: 'success',
                title: 'Deactivated!',
                text: 'License has been deactivated.',
                timer: 1500,
                showConfirmButton: false,
            });

            setFilteredServices(prev => prev.filter(s => s.id !== licenseKey));
        } catch (error) {
            console.error('Error deleting license:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to deactivate license.',
            });
        }
    };

    // Utility Functions
    const parseDateToTimestamp = (dateStr) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return null;
        return { seconds: Math.floor(date.getTime() / 1000) };
    };

    // Client Management
    const handleDeleteClient = async (clientId) => {
        try {
            const confirm = await Swal.fire({
                title: 'Are you sure?',
                text: "This will permanently delete the client and all its users!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, delete it!',
            });

            if (!confirm.isConfirmed) return;

            const clientRef = doc(db, "services", selectedService.id, "clients", clientId);
            await deleteDoc(clientRef);

            setClients(prev => prev.filter(c => c.id !== clientId));
            setUsersByClient(prev => {
                const updated = { ...prev };
                delete updated[clientId];
                return updated;
            });

            Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Client has been deleted.',
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Error deleting client:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to delete client.',
            });
        }
    };

    // Service Click Handler
    const handleServiceClick = async (service) => {
        setSelectedService(service);
        setViewingServiceDetails(true);
        setClients([]);
        setUsersByClient({});
        setLoadingUsers(true);

        try {
            const clientsRef = collection(db, "services", service.id, "clients");
            const clientSnap = await getDocs(clientsRef);
            const clientList = clientSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setClients(clientList);

            const usersMap = {};
            for (const client of clientList) {
                const usersRef = collection(db, "services", service.id, "clients", client.id, "users");
                const userSnap = await getDocs(usersRef);
                usersMap[client.id] = userSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            }

            setUsersByClient(usersMap);
        } catch (err) {
            console.error("Error loading clients and users:", err);
        } finally {
            setLoadingUsers(false);
        }
    };

    // User Row Click Handler
    const handleRowClick = async (user) => {
        if (user.isTaken) return;

        try {
            const userRef = doc(db, "services", selectedService.id, "clients", selectedClientId, "users", user.id);
            await updateDoc(userRef, { isTaken: true });

            setUsersByClient(prev => ({
                ...prev,
                [selectedClientId]: prev[selectedClientId].map(u =>
                    u.id === user.id ? { ...u, isTaken: true } : u
                ),
            }));

            localStorage.setItem("selectedLicenseUser", JSON.stringify(user));
            localStorage.setItem("selectedLicenseKey", user.licenseKey || '');

            setNewUserData(prev => ({
                ...prev,
                licensekey: user.licenseKey,
                userCode: user.userCode || '',
                subscriptionStart: user.subscriptionStart,
                subscriptionEnd: user.subscriptionEnd,
            }));

            setSelectedUser(user);

            await Swal.fire({
                icon: 'success',
                title: 'License Assigned!',
                text: `User ${user.userCode || user.id} marked as taken.`,
            });
        } catch (error) {
            console.error("Failed to mark license as taken:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to assign the license.',
            });
        }
    };

    // Toggle isTaken Status
    const handleToggleIsTaken = async (user) => {
        const newIsTaken = !user.isTaken;
        setTogglingUserId(user.id);

        try {
            const userRef = doc(db, "services", selectedService.id, "clients", selectedClientId, "users", user.id);
            await updateDoc(userRef, { isTaken: newIsTaken });

            setUsersByClient(prev => ({
                ...prev,
                [selectedClientId]: prev[selectedClientId].map(u =>
                    u.id === user.id ? { ...u, isTaken: newIsTaken } : u
                ),
            }));

            Swal.fire({
                icon: 'success',
                title: 'Updated!',
                text: `License status updated to ${newIsTaken ? "Taken" : "Available"}.`,
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Error toggling isTaken:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to update status.',
            });
        } finally {
            setTogglingUserId(null);
        }
    };

    // Date Save Handler
    const handleDateSave = async (user, field, value) => {
        const timestamp = parseDateToTimestamp(value);

        if (!timestamp && value !== '') {
            Swal.fire({
                icon: 'error',
                title: 'Invalid Date',
                text: 'Please enter a valid date.',
            });
            return;
        }

        try {
            const userRef = doc(db, "services", selectedService.id, "clients", selectedClientId, "users", user.id);
            const updateData = value === '' ? { [field]: null } : { [field]: timestamp };

            await updateDoc(userRef, updateData);

            setUsersByClient(prev => ({
                ...prev,
                [selectedClientId]: prev[selectedClientId].map(u =>
                    u.id === user.id ? { ...u, [field]: timestamp } : u
                ),
            }));

            Swal.fire({
                icon: 'success',
                title: 'Date Updated',
                text: `${field === 'subscriptionStart' ? 'Start' : 'End'} date updated successfully.`,
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Error updating date:", error);
            Swal.fire({
                icon: 'error',
                title: 'Update Failed',
                text: 'Could not update the date.',
            });
        }
    };

    // Filter and Sort Users
    const getFilteredAndSortedUsers = () => {
        if (!usersByClient[selectedClientId]) return [];
        
        let filtered = usersByClient[selectedClientId].filter(user => {
            const searchLower = searchTerm.toLowerCase();
            return (
                user.licenseKey?.toLowerCase().includes(searchLower) ||
                user.userCode?.toLowerCase().includes(searchLower) ||
                user.id?.toLowerCase().includes(searchLower)
            );
        });

        filtered.sort((a, b) => {
            let aVal, bVal;
            
            if (sortBy === 'createdAt') {
                aVal = a.createdAt?.seconds || 0;
                bVal = b.createdAt?.seconds || 0;
            } else if (sortBy === 'userCode') {
                aVal = a.userCode || '';
                bVal = b.userCode || '';
            } else if (sortBy === 'isTaken') {
                aVal = a.isTaken ? 1 : 0;
                bVal = b.isTaken ? 1 : 0;
            } else if (sortBy === 'subscriptionStart') {
                aVal = a.subscriptionStart?.seconds || 0;
                bVal = b.subscriptionStart?.seconds || 0;
            } else if (sortBy === 'subscriptionEnd') {
                aVal = a.subscriptionEnd?.seconds || 0;
                bVal = b.subscriptionEnd?.seconds || 0;
            }

            return sortOrder === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
        });

        return filtered;
    };

    const filteredUsers = getFilteredAndSortedUsers();
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="min-h-screen p-6 md:p-10">
            <style>{`
                .card-hover {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .card-hover:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
                }
            `}</style>

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 mb-8 shadow-2xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-lg">
                                <Package size={32} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">License Management</h2>
                                <p className="text-gray-600 mt-1">Manage your license keys and user assignments</p>
                            </div>
                        </div>
                        {!viewingServiceDetails && (
                            <button
                                onClick={() => setShowAddLicense(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold inline-flex items-center gap-2 shadow-lg transition-all"
                            >
                                <Plus size={20} />
                                Add License
                            </button>
                        )}
                    </div>
                </div>

                {/* Add License Modal */}
                {showAddLicense && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">Add New License</h3>
                            <input
                                type="text"
                                placeholder="Enter license key..."
                                value={newLicenseKey}
                                onChange={(e) => setNewLicenseKey(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 outline-none mb-6"
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={handleAddLicense}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold inline-flex items-center justify-center gap-2"
                                >
                                    <Save size={18} />
                                    Save
                                </button>
                                <button
                                    onClick={() => {
                                        setShowAddLicense(false);
                                        setNewLicenseKey('');
                                    }}
                                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold inline-flex items-center justify-center gap-2"
                                >
                                    <X size={18} />
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {loadingUsers ? (
                    <div className="bg-white/95 rounded-3xl p-20 text-center shadow-2xl">
                        <div className="w-16 h-16 border-4 border-gray-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-6"></div>
                        <p className="text-gray-600 text-lg font-medium">Loading license keys...</p>
                    </div>
                ) : !viewingServiceDetails ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredServices.length === 0 ? (
                            <div className="col-span-full bg-white/95 rounded-3xl p-20 text-center shadow-2xl">
                                <Package size={56} className="text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500 text-lg font-medium">No license keys found</p>
                            </div>
                        ) : (
                            filteredServices.map(service => (
                                <div
                                    key={service.id}
                                    className="card-hover bg-white/95 backdrop-blur-xl rounded-2xl p-7 shadow-xl border-2 border-transparent hover:border-blue-500 relative"
                                >
                                    {editingLicense === service.id ? (
                                        <div>
                                            <input
                                                type="text"
                                                defaultValue={service.id}
                                                onBlur={(e) => {
                                                    if (e.target.value !== service.id) {
                                                        handleUpdateLicense(service.id, e.target.value);
                                                    } else {
                                                        setEditingLicense(null);
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.target.blur();
                                                    }
                                                }}
                                                className="w-full px-3 py-2 border-2 border-blue-500 rounded-lg mb-4"
                                                autoFocus
                                            />
                                        </div>
                                    ) : (
                                        <>
                                            <div className="absolute top-4 right-4 flex gap-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditingLicense(service.id);
                                                    }}
                                                    className="p-2 bg-blue-100 hover:bg-blue-200 rounded-lg"
                                                >
                                                    <Edit2 size={16} className="text-blue-600" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteLicense(service.id);
                                                    }}
                                                    className="p-2 bg-red-100 hover:bg-red-200 rounded-lg"
                                                >
                                                    <Trash2 size={16} className="text-red-600" />
                                                </button>
                                            </div>
                                            <div onClick={() => handleServiceClick(service)} className="cursor-pointer">
                                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center mb-5 shadow-lg">
                                                    <Package size={28} className="text-white" />
                                                </div>
                                                <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                                    LICENSE KEY
                                                </h5>
                                                <h3 className="text-lg font-bold text-gray-900 mb-4 break-all pr-20">
                                                    {service.id}
                                                </h3>
                                                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4">
                                                    <p className="text-sm text-gray-700 font-medium mb-2">
                                                        <strong>Name:</strong> {service.name || "N/A"}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        Created: {service.createdAt
                                                            ? new Date(service.createdAt.seconds * 1000).toLocaleDateString('en-US', { 
                                                                year: 'numeric', month: 'short', day: 'numeric' 
                                                            })
                                                            : "Unknown"}
                                                    </p>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div>
                        <button
                            onClick={() => {
                                setViewingServiceDetails(false);
                                setSelectedClientId(null);
                                setViewingClient(false);
                            }}
                            className="bg-white/95 px-6 py-3 rounded-xl font-semibold text-blue-600 hover:shadow-lg transition-all mb-6 inline-flex items-center gap-2"
                        >
                            <ArrowLeft size={18} />
                            Back to Services
                        </button>

                        {!viewingClient ? (
                            <div className="bg-white/95 rounded-3xl p-8 shadow-2xl">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center">
                                        <Users size={24} className="text-white" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-bold text-gray-900">Clients</h4>
                                        <p className="text-sm text-gray-600">Service: {selectedService?.id}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {clients.map(client => (
                                        <div
                                            key={client.id}
                                            onClick={() => {
                                                setSelectedClientId(client.id);
                                                setViewingClient(true);
                                            }}
                                            className="card-hover bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-7 cursor-pointer relative overflow-hidden shadow-xl"
                                        >
                                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full"></div>
                                            
                                            <h5 className="text-xl font-bold text-white mb-3 relative z-10">
                                                {client.name || "Client Name N/A"}
                                            </h5>
                                            <p className="text-sm text-white/90 font-mono mb-5 relative z-10">
                                                ID: {client.id}
                                            </p>

                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteClient(client.id);
                                                }}
                                                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-white text-sm font-semibold inline-flex items-center gap-2 relative z-10 shadow-lg transition-all"
                                            >
                                                <Trash2 size={16} />
                                                Delete
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white/95 rounded-3xl p-8 shadow-2xl">
                                <button
                                    onClick={() => {
                                        setViewingClient(false);
                                        setSelectedClientId(null);
                                    }}
                                    className="bg-white border-2 border-gray-300 px-6 py-3 rounded-xl font-semibold text-blue-600 hover:shadow-lg transition-all mb-6 inline-flex items-center gap-2"
                                >
                                    <ArrowLeft size={18} />
                                    Back to Clients
                                </button>

                                <h5 className="text-xl font-bold text-gray-900 mb-6">
                                    Users of Client: <span className="text-blue-600">{selectedClientId}</span>
                                </h5>

                                {/* Search and Filter */}
                                <div className="flex flex-wrap gap-4 mb-6">
                                    <input
                                        type="text"
                                        placeholder="🔍 Search by License Key, User Code, or ID..."
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="flex-1 min-w-[250px] px-4 py-3 rounded-xl border-2 border-gray-300 focus:border-blue-500 outline-none text-sm"
                                    />
                                    
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="px-4 py-3 rounded-xl border-2 border-gray-300 text-sm font-medium cursor-pointer outline-none bg-white"
                                    >
                                        <option value="createdAt">Sort by: Created Date</option>
                                        <option value="userCode">Sort by: User Code</option>
                                        <option value="isTaken">Sort by: Status</option>
                                        <option value="subscriptionStart">Sort by: Start Date</option>
                                        <option value="subscriptionEnd">Sort by: End Date</option>
                                    </select>

                                    <button
                                        onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                        className="px-5 py-3 rounded-xl border-2 border-gray-300 bg-white text-sm font-semibold hover:border-blue-500 transition-all"
                                    >
                                        {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
                                    </button>
                                </div>

                                <div className="bg-gray-100 px-4 py-3 rounded-xl mb-4 flex justify-between items-center">
                                    <span className="text-sm text-gray-600 font-medium">
                                        Showing {paginatedUsers.length} of {filteredUsers.length} users
                                    </span>
                                    <span className="text-sm text-gray-600">
                                        Page {currentPage} of {totalPages || 1}
                                    </span>
                                </div>

                                {/* Users Table */}
                                // Continue from line 569 (after Users Table comment)

                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b-2 border-gray-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    User Code
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    License Key
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Subscription Start
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Subscription End
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {paginatedUsers.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                                        No users found
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedUsers.map(user => (
                                                    <tr
                                                        key={user.id}
                                                        onClick={() => handleRowClick(user)}
                                                        className={`hover:bg-gray-50 transition-colors ${
                                                            user.isTaken ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                                                        }`}
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            {user.userCode || 'N/A'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">
                                                            {user.licenseKey || 'N/A'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span
                                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                                    user.isTaken
                                                                        ? 'bg-red-100 text-red-800'
                                                                        : 'bg-green-100 text-green-800'
                                                                }`}
                                                            >
                                                                {user.isTaken ? 'Taken' : 'Available'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            <input
                                                                type="date"
                                                                value={
                                                                    user.subscriptionStart?.seconds
                                                                        ? new Date(user.subscriptionStart.seconds * 1000)
                                                                              .toISOString()
                                                                              .split('T')[0]
                                                                        : ''
                                                                }
                                                                onChange={(e) =>
                                                                    handleDateSave(user, 'subscriptionStart', e.target.value)
                                                                }
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 outline-none"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            <input
                                                                type="date"
                                                                value={
                                                                    user.subscriptionEnd?.seconds
                                                                        ? new Date(user.subscriptionEnd.seconds * 1000)
                                                                              .toISOString()
                                                                              .split('T')[0]
                                                                        : ''
                                                                }
                                                                onChange={(e) =>
                                                                    handleDateSave(user, 'subscriptionEnd', e.target.value)
                                                                }
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:border-blue-500 outline-none"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleToggleIsTaken(user);
                                                                }}
                                                                disabled={togglingUserId === user.id}
                                                                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                                                                    user.isTaken
                                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                            >
                                                                {togglingUserId === user.id
                                                                    ? 'Updating...'
                                                                    : user.isTaken
                                                                    ? 'Mark Available'
                                                                    : 'Mark Taken'}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-8">
                                        <button
                                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                            disabled={currentPage === 1}
                                            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Previous
                                        </button>
                                        
                                        <div className="flex gap-2">
                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                                <button
                                                    key={page}
                                                    onClick={() => setCurrentPage(page)}
                                                    className={`w-10 h-10 rounded-lg font-semibold transition-all ${
                                                        currentPage === page
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                    }`}
                                                >
                                                    {page}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}