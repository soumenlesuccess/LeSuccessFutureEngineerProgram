import React from 'react';
import { Search, Filter, X } from 'lucide-react';

/**
 * Filter and Search Bar component
 * Props:
 * - searchValue: current search value
 * - onSearchChange: search change handler
 * - filterValue: current filter value
 * - onFilterChange: filter change handler
 * - filterOptions: array of filter options
 * - onReset: reset handler
 * - placeholder: search placeholder
 */
const FilterBar = ({
  searchValue = '',
  onSearchChange,
  filterValue = 'all',
  onFilterChange,
  filterOptions = [],
  onReset,
  placeholder = "Search courses..."
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
        />
      </div>
      
      {/* Filter Dropdown */}
      <div className="relative">
        <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <select
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors appearance-none bg-white min-w-[140px]"
        >
          {filterOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      {/* Reset Button */}
      {(searchValue || filterValue !== 'all') && (
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
          Reset
        </button>
      )}
    </div>
  );
};

export default FilterBar;