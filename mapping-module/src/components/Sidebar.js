import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Expanded disaster types to match data and colors used in MapView
const eventTypes = [
  { id: 'flood', label: 'Flood' },
  { id: 'tsunami', label: 'Tsunami' },
  { id: 'cyclone', label: 'Cyclone' },
  { id: 'hurricane', label: 'Hurricane' },
  { id: 'typhoon', label: 'Typhoon' },
  { id: 'earthquake', label: 'Earthquake' },
  { id: 'volcano', label: 'Volcano' },
  { id: 'landslide', label: 'Landslide' },
  { id: 'avalanche', label: 'Avalanche' },
  { id: 'fire', label: 'Fire' },
  { id: 'wildfire', label: 'Wildfire' },
  { id: 'bushfire', label: 'Bushfire' },
  { id: 'storm', label: 'Storm' },
  { id: 'tornado', label: 'Tornado' },
  { id: 'heatwave', label: 'Heatwave' },
  { id: 'drought', label: 'Drought' },
  { id: 'dust-storm', label: 'Dust Storm' },
];

const statusOptions = [
  { id: 'all', label: 'All Events' },
  { id: 'active', label: 'Active' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'warning', label: 'Warning' },
];

const Sidebar = ({ filters, onFilterChange }) => {
  const [selectedTypes, setSelectedTypes] = useState(filters.eventTypes || []);
  const [startDate, setStartDate] = useState(filters.startDate);
  const [endDate, setEndDate] = useState(filters.endDate);
  const [status, setStatus] = useState(filters.status || 'all');

  const quickTypes = [
    { id: 'flood', label: 'Flood' },
    { id: 'earthquake', label: 'Earthquake' },
    { id: 'wildfire', label: 'Wildfire' },
    { id: 'storm', label: 'Storm' },
  ];

  const handleTypeChange = (typeId) => {
    const newSelectedTypes = selectedTypes.includes(typeId)
      ? selectedTypes.filter(id => id !== typeId)
      : [...selectedTypes, typeId];
    
    setSelectedTypes(newSelectedTypes);
    onFilterChange({ eventTypes: newSelectedTypes });
  };

  const handleQuickFilter = (typeId) => {
    // Toggle single-select behavior: if already the only selected, clear; else select only this
    const isOnlySelected = selectedTypes.length === 1 && selectedTypes[0] === typeId;
    const newSelected = isOnlySelected ? [] : [typeId];
    setSelectedTypes(newSelected);
    onFilterChange({ eventTypes: newSelected });
  };

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
    onFilterChange({ 
      startDate: start,
      endDate: end 
    });
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    onFilterChange({ status: newStatus });
  };

  return (
    <div className="sidebar">
      <h2>Filters</h2>

      {/* Quick Filters */}
      <div className="filter-section">
        <h3>Quick Filter</h3>
        <div className="quick-filter-row">
          {quickTypes.map(q => (
            <button
              key={q.id}
              className={`chip ${selectedTypes.length === 1 && selectedTypes[0] === q.id ? 'active' : ''}`}
              onClick={() => handleQuickFilter(q.id)}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h3>Event Types</h3>
        <div className="event-types-scroll">
          {eventTypes.map(type => (
            <div key={type.id} className="checkbox-container">
              <input
                type="checkbox"
                id={type.id}
                checked={selectedTypes.includes(type.id)}
                onChange={() => handleTypeChange(type.id)}
              />
              <label htmlFor={type.id}>{type.label}</label>
            </div>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h3>Date Range</h3>
        <DatePicker
          selected={startDate}
          onChange={handleDateChange}
          startDate={startDate}
          endDate={endDate}
          selectsRange
          inline
          className="date-picker"
        />
      </div>

      <div className="filter-section">
        <h3>Status</h3>
        <select 
          value={status} 
          onChange={handleStatusChange}
          className="status-dropdown"
        >
          {statusOptions.map(option => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Sidebar;
