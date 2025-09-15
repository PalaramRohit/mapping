import React from 'react';

const Legend = () => {
  return (
    <div className="legend heatmap-legend">
      <h3>HEATMAP</h3>
      <div className="heatmap-gradient" />
      <div className="heatmap-scale">
        <span>Low</span>
        <span>High</span>
      </div>
    </div>
  );
};

export default Legend;
