import React, { useEffect, useState } from 'react';

export default function Header() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 30); // update every 30s
    return () => clearInterval(id);
  }, []);

  const formatDate = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  return (
    <div className="app-header">
      <div className="header-left">
        <div className="brand-icon">◌◌</div>
        <h1>Ocean Hazard Monitoring</h1>
      </div>
      <div className="header-right">
        <span className="live-dot" />
        <span className="live-text">LIVE</span>
        <div className="divider" />
        <span className="date-text">{formatDate(now)}</span>
      </div>
    </div>
  );
}
