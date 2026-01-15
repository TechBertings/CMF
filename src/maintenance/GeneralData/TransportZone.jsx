import React, { useState, useEffect } from 'react';
import { supabase } from "../../lib/supabaseClient";
import Swal from 'sweetalert2';

export default function TransportZone() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(4);
  
  // Form state
  const [formData, setFormData] = useState({
    regionCode: '',
    regionName: '',
    provinceCode: '',
    provinceName: '',
    cityCode: '',
    cityName: '',
    transportZone: ''
  });

  // PH Address API data
  const [phRegions, setPhRegions] = useState([]);
  const [phProvinces, setPhProvinces] = useState([]);
  const [phCities, setPhCities] = useState([]);
  
  // Search/Filter
  const [searchTerm, setSearchTerm] = useState('');

  // ==================== FETCH PH ADDRESS DATA ====================
  
  useEffect(() => {
    fetchRegions();
  }, []);

  const fetchRegions = async () => {
    try {
      const response = await fetch('https://psgc.cloud/api/regions');
      const data = await response.json();
      setPhRegions(data);
    } catch (error) {
      console.error('Error fetching regions:', error);
    }
  };

  const fetchProvinces = async (regionCode) => {
    try {
      const response = await fetch(`https://psgc.cloud/api/regions/${regionCode}/provinces`);
      const data = await response.json();
      setPhProvinces(data);
    } catch (error) {
      console.error('Error fetching provinces:', error);
    }
  };

  const fetchCities = async (provinceCode) => {
    try {
      const response = await fetch(`https://psgc.cloud/api/provinces/${provinceCode}/cities-municipalities`);
      const data = await response.json();
      setPhCities(data);
    } catch (error) {
      console.error('Error fetching cities:', error);
    }
  };

  const fetchCitiesFromRegion = async (regionCode) => {
    try {
      const response = await fetch(`https://psgc.cloud/api/regions/${regionCode}/cities-municipalities`);
      const data = await response.json();
      setPhCities(data);
    } catch (error) {
      console.error('Error fetching cities from region:', error);
    }
  };

  // ==================== SUPABASE OPERATIONS ====================

  const fetchTransportZones = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('TransportZone')
        .select('*')
        .order('regionName', { ascending: true });
      
      if (error) throw error;
      
      setZones(data || []);
    } catch (error) {
      console.error('❌ Error fetching zones:', error);
      alert('Error loading data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveTransportZone = async () => {
    try {
      if (!formData.transportZone || !formData.regionCode || !formData.cityCode) {
        Swal.fire({
          icon: 'warning',
          title: 'Missing Fields',
          text: 'Please fill in required fields: Region, City, and Transport Zone',
          confirmButtonColor: '#3085d6'
        });
        return;
      }

      setSaving(true);
      
      const { data: existingCityZones, error: cityCheckError } = await supabase
        .from('TransportZone')
        .select('id, transportZone, cityName')
        .eq('regionCode', formData.regionCode)
        .eq('cityCode', formData.cityCode);
      
      if (cityCheckError) throw cityCheckError;

      const cityDuplicates = existingCityZones?.filter(zone => 
        editingId ? zone.id !== editingId : true
      );

      if (cityDuplicates && cityDuplicates.length > 0) {
        Swal.fire({
          icon: 'error',
          title: 'Duplicate City!',
          html: `
            <p>This city already has a transport zone assigned:</p>
            <p class="font-bold text-lg mt-2">"${cityDuplicates[0].transportZone}"</p>
            <p class="text-sm text-gray-600 mt-2">City: ${cityDuplicates[0].cityName}</p>
          `,
          confirmButtonColor: '#ef4444'
        });
        setSaving(false);
        return;
      }

      const { data: existingZoneNames, error: zoneCheckError } = await supabase
        .from('TransportZone')
        .select('id, transportZone, cityName, regionName')
        .eq('transportZone', formData.transportZone);
      
      if (zoneCheckError) throw zoneCheckError;

      const zoneNameDuplicates = existingZoneNames?.filter(zone => 
        editingId ? zone.id !== editingId : true
      );

      if (zoneNameDuplicates && zoneNameDuplicates.length > 0) {
        Swal.fire({
          icon: 'error',
          title: 'Duplicate Transport Zone Name!',
          html: `
            <p>The transport zone <span class="font-bold">"${formData.transportZone}"</span> already exists!</p>
            <p class="text-sm text-gray-600 mt-2">Used in: ${zoneNameDuplicates[0].cityName}, ${zoneNameDuplicates[0].regionName}</p>
          `,
          confirmButtonColor: '#ef4444'
        });
        setSaving(false);
        return;
      }

      if (editingId) {
        const { error } = await supabase
          .from('TransportZone')
          .update({
            ...formData,
            DateModified: new Date().toISOString()
          })
          .eq('id', editingId);
        
        if (error) throw error;

        Swal.fire({
          icon: 'success',
          title: 'Updated!',
          text: 'Transport Zone updated successfully!',
          confirmButtonColor: '#10b981',
          timer: 2000
        });
      } else {
        const { error } = await supabase
          .from('TransportZone')
          .insert([{
            ...formData,
            DateCreated: new Date().toISOString()
          }]);
        
        if (error) throw error;
        
        Swal.fire({
          icon: 'success',
          title: 'Saved!',
          text: 'Transport Zone added successfully!',
          confirmButtonColor: '#10b981',
          timer: 2000
        });
      }

      resetForm();
      await fetchTransportZones();
      setCurrentPage(1); // Reset to first page after save
    } catch (error) {
      console.error('Error saving zone:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to save: ' + error.message,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteTransportZone = async (id) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'Delete this transport zone mapping?',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;
    
    try {
      const { error } = await supabase
        .from('TransportZone')
        .delete()
        .eq('id', id);
      
      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Transport Zone deleted successfully!',
        confirmButtonColor: '#10b981',
        timer: 2000
      });
      
      await fetchTransportZones();
    } catch (error) {
      console.error('Error deleting:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to delete: ' + error.message,
        confirmButtonColor: '#ef4444'
      });
    }
  };

  // ==================== FORM HANDLERS ====================

  const handleRegionChange = async (e) => {
    const value = e.target.value;
    if (!value) return;

    const [code, name] = value.split('|');
    const isNCR = name.includes('NCR') || name.includes('National Capital Region');

    setFormData(prev => ({
      ...prev,
      regionCode: code,
      regionName: name,
      provinceCode: '',
      provinceName: '',
      cityCode: '',
      cityName: '',
    }));

    if (isNCR) {
      await fetchCitiesFromRegion(code);
      setPhProvinces([]);
      setFormData(prev => ({
        ...prev,
        provinceCode: 'NCR',
        provinceName: 'Metro Manila'
      }));
    } else {
      await fetchProvinces(code);
      setPhCities([]);
    }
  };

  const handleProvinceChange = async (e) => {
    const value = e.target.value;
    if (!value) return;

    const [code, name] = value.split('|');
    setFormData(prev => ({
      ...prev,
      provinceCode: code,
      provinceName: name,
      cityCode: '',
      cityName: ''
    }));

    await fetchCities(code);
  };

  const handleCityChange = async (e) => {
    const value = e.target.value;
    if (!value) return;

    const [code, name] = value.split('|');
    setFormData(prev => ({
      ...prev,
      cityCode: code,
      cityName: name,
    }));
  };

  const editZone = async (zone) => {
    setEditingId(zone.id);
    setFormData({
      regionCode: zone.regionCode,
      regionName: zone.regionName,
      provinceCode: zone.provinceCode,
      provinceName: zone.provinceName,
      cityCode: zone.cityCode,
      cityName: zone.cityName,
      transportZone: zone.transportZone
    });

    const isNCR = zone.regionName.includes('NCR');
    if (isNCR) {
      await fetchCitiesFromRegion(zone.regionCode);
    } else {
      await fetchProvinces(zone.regionCode);
      if (zone.provinceCode) {
        await fetchCities(zone.provinceCode);
      }
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      regionCode: '',
      regionName: '',
      provinceCode: '',
      provinceName: '',
      cityCode: '',
      cityName: '',
      transportZone: ''
    });
    setPhProvinces([]);
    setPhCities([]);
  };

  useEffect(() => {
    fetchTransportZones();
  }, []);

  // Filter zones based on search
  const filteredZones = zones.filter(zone => 
    zone.regionName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    zone.provinceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    zone.cityName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    zone.transportZone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==================== PAGINATION LOGIC ====================
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredZones.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredZones.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ==================== RENDER ====================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Transport Zone Maintenance</h1>
          <p className="text-gray-600 mt-2">
            Configure transport zones based on Region → Province → City combinations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* LEFT: Form */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="space-y-4">
              {/* Region */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Region <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.regionCode ? `${formData.regionCode}|${formData.regionName}` : ''}
                  onChange={handleRegionChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- Select Region --</option>
                  {phRegions.map(region => (
                    <option key={region.code} value={`${region.code}|${region.name}`}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Province */}
              {formData.regionCode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                  {formData.provinceCode === 'NCR' ? (
                    <input
                      type="text"
                      value="Metro Manila"
                      disabled
                      className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-100 text-gray-600"
                    />
                  ) : (
                    <select
                      value={formData.provinceCode ? `${formData.provinceCode}|${formData.provinceName}` : ''}
                      onChange={handleProvinceChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">-- Select Province --</option>
                      {phProvinces.map(prov => (
                        <option key={prov.code} value={`${prov.code}|${prov.name}`}>
                          {prov.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {/* City */}
              {(formData.provinceCode || formData.provinceCode === 'NCR') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City / Municipality <span className="text-red-500">*</span>
                  </label>
                  <select
                   value={formData.cityCode ? `${formData.cityCode}|${formData.cityName}` : ''}
                    onChange={handleCityChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">-- Select City --</option>
                    {phCities.map(city => (
                      <option key={city.code} value={`${city.code}|${city.name}`}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Transport Zone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Transport Zone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.transportZone}
                  onChange={(e) => setFormData(prev => ({ ...prev, transportZone: e.target.value }))}
                  placeholder="e.g., NCR-ZONE-A, LUZON-NORTH-1"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will auto-populate when users select the same location
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                {editingId && (
                  <button
                    onClick={resetForm}
                    className="flex-1 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={saveTransportZone}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                >
                  {saving ? 'Saving...' : editingId ? '💾 Update' : '💾 Save'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: List */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                📋 Transport Zone List ({filteredZones.length})
              </h2>
            </div>

            {/* Search */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="🔍 Search by region, city, or transport zone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* List */}
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {currentItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No transport zones found.</p>
                  <p className="text-sm mt-2">
                    {searchTerm ? 'Try a different search term.' : 'Add your first transport zone mapping.'}
                  </p>
                </div>
              ) : (
                currentItems.map(zone => (
                  <div key={zone.id} className="border border-gray-200 rounded p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                            {zone.transportZone}
                          </span>
                        </div>
                        <div className="text-sm text-gray-700 space-y-1">
                          <div><span className="font-medium">Region:</span> {zone.regionName}</div>
                          {zone.provinceName && zone.provinceName !== 'Metro Manila' && (
                            <div><span className="font-medium">Province:</span> {zone.provinceName}</div>
                          )}
                          <div><span className="font-medium">City:</span> {zone.cityName}</div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => editZone(zone)}
                          className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteTransportZone(zone.id)}
                          className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Prev
                </button>
                
                <div className="flex gap-1">
                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index + 1}
                      onClick={() => paginate(index + 1)}
                      className={`px-3 py-1 rounded ${
                        currentPage === index + 1
                          ? 'bg-blue-500 text-white'
                          : 'border hover:bg-gray-100'
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}