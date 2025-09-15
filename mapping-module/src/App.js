import React, { useState } from 'react';
import './styles/map.css';
import MapView from './components/MapView';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Legend from './components/Legend';

function App() {
  const [filters, setFilters] = useState({
    eventTypes: [],
    startDate: null,
    endDate: null,
    status: 'all'
  });

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  };

  return (
    <div className="app-container">
      <Header />
      <Sidebar 
        filters={filters} 
        onFilterChange={handleFilterChange} 
      />
      <div className="map-container">
        <MapView filters={filters} />
        <Legend />
      </div>
    </div>
  );
}

export default App;
