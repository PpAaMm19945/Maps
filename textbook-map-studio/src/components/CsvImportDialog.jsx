import React, { useState } from 'react';
import Papa from 'papaparse';
import { Upload, X, AlertCircle, CheckCircle, Info } from 'lucide-react';

const CsvImportDialog = ({ isOpen, onClose, onImport }) => {
    const [step, setStep] = useState('upload'); // upload, map
    const [data, setData] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [mapping, setMapping] = useState({
        lat: '',
        lng: '',
        name: '',
        type: '',
        labelPosition: ''
    });
    const [importMode, setImportMode] = useState('append'); // append, replace
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.data && results.data.length > 0) {
                    setData(results.data);
                    setHeaders(Object.keys(results.data[0]));
                    setStep('map');
                    setError('');

                    // Try to auto-guess columns
                    const newMapping = { ...mapping };

                    Object.keys(results.data[0]).forEach(header => {
                        const h = header.toLowerCase();
                        if (h.includes('lat')) newMapping.lat = header;
                        if (h.includes('lon') || h.includes('lng')) newMapping.lng = header;
                        if (h.includes('name') || h.includes('title') || h.includes('label') && !h.includes('pos')) newMapping.name = header;
                        if (h.includes('type') || h.includes('category')) newMapping.type = header;
                        if (h.includes('pos') || h.includes('align')) newMapping.labelPosition = header;
                    });
                    setMapping(newMapping);
                } else {
                    setError('No data found in CSV');
                }
            },
            error: (err) => {
                setError('Error parsing CSV: ' + err.message);
            }
        });
    };

    const handleImport = () => {
        if (!mapping.lat || !mapping.lng) {
            setError('Latitude and Longitude columns are required');
            return;
        }

        let successCount = 0;
        let skipCount = 0;

        const features = data.map((row, index) => {
            const lat = parseFloat(row[mapping.lat]);
            const lng = parseFloat(row[mapping.lng]);

            if (isNaN(lat) || isNaN(lng)) {
                skipCount++;
                return null;
            }

            // Validate label position if provided
            let labelPos = 'top';
            if (mapping.labelPosition && row[mapping.labelPosition]) {
                const val = row[mapping.labelPosition].toLowerCase();
                if (['top', 'bottom', 'left', 'right'].includes(val)) {
                    labelPos = val;
                }
            }

            successCount++;
            return {
                id: Date.now() + index,
                type: 'Feature',
                geometry: {
                    type: 'Point',
                    coordinates: [lng, lat]
                },
                properties: {
                    name: mapping.name ? row[mapping.name] : 'Untitled',
                    type: mapping.type ? row[mapping.type] : 'default',
                    labelPosition: labelPos
                }
            };
        }).filter(f => f !== null);

        onImport(features, importMode);

        // Show summary (using alert for now, could be a toast)
        alert(`Imported ${successCount} features.\nSkipped ${skipCount} invalid rows.`);

        onClose();
        // Reset state
        setStep('upload');
        setData([]);
        setMapping({ lat: '', lng: '', name: '', type: '', labelPosition: '' });
        setImportMode('append');
    };

    return (
        <div className="modal-overlay">
            <div className="modal">
                <div className="modal-header">
                    <h2>Import CSV</h2>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div className="modal-content">
                    {error && (
                        <div className="error-message">
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    {step === 'upload' ? (
                        <div className="upload-zone">
                            <input
                                type="file"
                                accept=".csv"
                                id="csv-upload"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="csv-upload" className="upload-label">
                                <Upload size={48} />
                                <p>Click to upload CSV file</p>
                                <span className="subtext">or drag and drop here</span>
                            </label>
                        </div>
                    ) : (
                        <div className="mapping-zone">
                            <p>Map your CSV columns to feature properties:</p>

                            <div className="mapping-grid">
                                <div className="mapping-row">
                                    <label>Latitude *</label>
                                    <select value={mapping.lat} onChange={e => setMapping({ ...mapping, lat: e.target.value })}>
                                        <option value="">Select Column...</option>
                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-row">
                                    <label>Longitude *</label>
                                    <select value={mapping.lng} onChange={e => setMapping({ ...mapping, lng: e.target.value })}>
                                        <option value="">Select Column...</option>
                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-row">
                                    <label>Name / Label</label>
                                    <select value={mapping.name} onChange={e => setMapping({ ...mapping, name: e.target.value })}>
                                        <option value="">Select Column...</option>
                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-row">
                                    <label>Type / Category</label>
                                    <select value={mapping.type} onChange={e => setMapping({ ...mapping, type: e.target.value })}>
                                        <option value="">Select Column...</option>
                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                                <div className="mapping-row">
                                    <label>Label Position</label>
                                    <select value={mapping.labelPosition} onChange={e => setMapping({ ...mapping, labelPosition: e.target.value })}>
                                        <option value="">Select Column...</option>
                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                    <span className="helper-text" title="Values: top, bottom, left, right"><Info size={12} /></span>
                                </div>
                            </div>

                            <div className="import-options" style={{ marginTop: '16px', padding: '12px', background: '#f9fafb', borderRadius: '6px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Import Mode:</label>
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                        <input
                                            type="radio"
                                            name="importMode"
                                            value="append"
                                            checked={importMode === 'append'}
                                            onChange={e => setImportMode(e.target.value)}
                                        />
                                        Append to existing
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                        <input
                                            type="radio"
                                            name="importMode"
                                            value="replace"
                                            checked={importMode === 'replace'}
                                            onChange={e => setImportMode(e.target.value)}
                                        />
                                        Replace all
                                    </label>
                                </div>
                            </div>

                            <div className="preview-table">
                                <h4>Preview (First 3 rows)</h4>
                                <table>
                                    <thead>
                                        <tr>
                                            {headers.map(h => <th key={h}>{h}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.slice(0, 3).map((row, i) => (
                                            <tr key={i}>
                                                {headers.map(h => <td key={h}>{row[h]}</td>)}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    {step === 'map' && (
                        <button className="primary-btn" onClick={handleImport}>
                            Import {data.length} Features
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CsvImportDialog;
