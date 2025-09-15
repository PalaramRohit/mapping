import React, { useState, useEffect } from 'react';

export default function ReportModal({ open, onClose, onSubmit, onPickRequest, location }) {
  const [type, setType] = useState('storm_surge');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) {
      setType('storm_surge');
      setSeverity('medium');
      setDescription('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (!location) {
      setError('Please pick a location on the map.');
      return;
    }
    if (!type) {
      setError('Please choose a hazard type.');
      return;
    }
    const report = {
      id: `r_${Date.now()}`,
      type,
      severity,
      description: description.trim(),
      location, // [lat, lng]
      created_at: new Date().toISOString(),
      source: 'citizen',
    };
    onSubmit(report);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Report Hazard</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit} className="modal-body">
          <label className="modal-label">Hazard Type</label>
          <select className="modal-input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="tsunami">Tsunami</option>
            <option value="storm_surge">Storm Surge</option>
            <option value="high_waves">High Waves</option>
            <option value="coastal_currents">Coastal Currents</option>
            <option value="abnormal_sea">Abnormal Sea Behaviour</option>
          </select>

          <label className="modal-label">Severity</label>
          <div className="chip-row">
            {['low','medium','high'].map(s => (
              <button
                key={s}
                type="button"
                className={`chip ${severity===s?'active':''}`}
                onClick={() => setSeverity(s)}
              >{s[0].toUpperCase()+s.slice(1)}</button>
            ))}
          </div>

          <label className="modal-label">Description (optional)</label>
          <textarea
            className="modal-textarea"
            rows={4}
            placeholder="What are you observing? Any landmarks or time details?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="location-row">
            <div>
              <div className="loc-label">Location</div>
              <div className="loc-value">{location ? `${location[0].toFixed(4)}, ${location[1].toFixed(4)}` : 'Not selected'}</div>
            </div>
            <button type="button" className="pick-btn" onClick={onPickRequest}>Pick on map</button>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Submit Report</button>
          </div>
        </form>
      </div>
    </div>
  );
}
