  import { useState, useRef, useEffect } from 'react';
  import { Search, ChevronDown, X } from 'lucide-react';

  // Searchable Dropdown Component
  function SearchableDropdown({
    name,
    value,
    onChange,
    options = [],
    disabled = false,
    placeholder = "-- Select --"
  }) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef(null);

    // Get the label for the selected value
    const getSelectedLabel = () => {
      const selected = options.find(opt => opt.value === value);
      return selected ? selected.label : placeholder;
    };

    // Filter options based on search term
    const filteredOptions = options.filter(opt =>
      opt.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setIsOpen(false);
          setSearchTerm('');
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (optionValue) => {
      onChange({
        target: {
          name: name,
          value: optionValue
        }
      });
      setIsOpen(false);
      setSearchTerm('');
    };

    const handleClear = (e) => {
      e.stopPropagation();
      onChange({
        target: {
          name: name,
          value: ''
        }
      });
    };

    return (
      <div ref={dropdownRef} className="relative">
        {/* Selected Value Display */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed bg-white text-left flex justify-between items-center"
        >
          <span className={!value ? "text-gray-400" : ""}>
            {getSelectedLabel()}
          </span>
          <div className="flex items-center gap-1">
            {value && !disabled && (
              <X
                size={16}
                className="text-gray-400 hover:text-gray-600"
                onClick={handleClear}
              />
            )}
            <ChevronDown
              size={18}
              className={`text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
            />
          </div>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border rounded shadow-md max-h-64 overflow-hidden">
            {/* Search Input */}
            <div className="p-2 border-b bg-gray-50">
              <div className="relative">
                <Search size={14} className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-7 pr-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
              </div>
            </div>

            {/* Options List */}
            <div className="overflow-y-auto max-h-48">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-400 text-center">
                  No results found
                </div>
              ) : (
                filteredOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3 py-1.5 text-sm text-left hover:bg-gray-100 ${
                      value === opt.value ? 'bg-blue-50 text-blue-700' : ''
                    }`}
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Main FormField Component
  export default function FormField({
    field,
    value,
    onChange,
    phRegions = [],
    phProvinces = [],
    phCities = [],
    phBarangays = [],
    disabled = false
  }) {
    const renderInput = () => {
      switch (field.type) {
        case "date":
          return (
            <input
              type="date"
              name={field.name}
              value={value}
              onChange={onChange}
              disabled={disabled}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          );

        case "dropdown":
          return (
            <SearchableDropdown
              name={field.name}
              value={value}
              onChange={onChange}
              options={field.options || []}
              disabled={disabled}
              placeholder="-- Select --"
            />
          );

        case "radio":
          return (
            <div className="space-y-2">
              {field.options?.map((opt) => (
                <label key={opt.value} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name={field.name}
                    value={opt.value}
                    checked={value === opt.value}
                    onChange={onChange}
                    disabled={disabled}
                    className="w-4 h-4 disabled:cursor-not-allowed"
                  />
                  <span className={disabled ? "text-gray-400" : ""}>{opt.label}</span>
                </label>
              ))}
            </div>
          );

        case "checkbox":
          return (
            <input
              type="checkbox"
              name={field.name}
              checked={!!value}
              onChange={onChange}
              disabled={disabled}
              className="w-5 h-5 disabled:cursor-not-allowed"
            />
          );

        case "ph-region":
         return (
    <SearchableDropdown
      name={field.name}
      value={value}
      onChange={onChange}
      options={phRegions.map(region => ({
        value: `${region.code}|${region.name}`,
        label: region.name
      }))}
      disabled={disabled}
      placeholder="-- Select Region --"
    />
        );

        case "ph-province":
  // Check if NCR
  const isNCR = value === "NCR|Metro Manila" || phProvinces.length === 0;

  if (isNCR && value === "NCR|Metro Manila") {
    return (
      <input
        type="text"
        value="Metro Manila"
        disabled
        className="w-full px-3 py-2 border rounded bg-gray-100"
      />
    );
  }

  return (
    <SearchableDropdown
      name={field.name}
      value={value}
      onChange={onChange}
      options={phProvinces.map(prov => ({
        value: `${prov.code}|${prov.name}`,
        label: prov.name
      }))}
      disabled={disabled}
      placeholder="-- Select Province --"
    />
  );

        case "ph-city":
  return (
    <SearchableDropdown
      name={field.name}
      value={value}
      onChange={onChange}
      options={phCities.map(city => ({
        value: `${city.code}|${city.name}`,
        label: city.name
      }))}
      disabled={disabled}
      placeholder="-- Select City --"
    />
  );

        case "ph-barangay":
  return (
    <SearchableDropdown
      name={field.name}
      value={value}
      onChange={onChange}
      options={phBarangays.map(brgy => ({
        value: `${brgy.code}|${brgy.name}`,
        label: brgy.name
      }))}
      disabled={disabled}
      placeholder="-- Select Barangay --"
    />
  );
       
        case "textarea":
          return (
            <textarea
              name={field.name}
              value={value}
              onChange={onChange}
              rows={field.rows || 3}
              disabled={disabled}
              className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          );

        case "inputModal":
          // For Trade Name - should be dropdown with options
          return (
            <SearchableDropdown
              name={field.name}
              value={value}
              onChange={onChange}
              options={field.options || []}
              disabled={disabled}
              placeholder="-- Select --"
            />
          );

  default:
  return (
    <input
      type={field.inputType || "text"}
      name={field.name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      readOnly={field.readOnly || field.name.includes('PostalCode')} // ✅ Make postal code read-only
      className={`w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 
        ${(disabled || field.readOnly || field.name.includes('PostalCode')) 
          ? 'bg-gray-100 cursor-not-allowed text-gray-700' 
          : ''}`}
    />
  );
      }
    };

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {field.label}
        </label>
        {renderInput()}
      </div>
    );
  }