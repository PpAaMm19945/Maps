import React, { useState, useEffect } from 'react';
import { Map as MapIcon, X, Check } from 'lucide-react';
import { BASEMAPS } from '../config/basemaps';

const BasemapSelector = ({ isOpen, onClose, currentBasemap, onSelect, customConfig, onUpdateCustomConfig }) => {
    const [jsonInput, setJsonInput] = useState('');
    const [jsonError, setJsonError] = useState('');

    useEffect(() => {
        if (customConfig) {
            setJsonInput(JSON.stringify(customConfig, null, 2));
        }
    }, [customConfig]);

    if (!isOpen) return null;

    const handleJsonChange = (e) => {
        setJsonInput(e.target.value);
        setJsonError('');
    };

    const handleApplyCustom = () => {
        try {
            const parsed = JSON.parse(jsonInput);
            if (!parsed.url) throw new Error('Missing "url" property');
            onUpdateCustomConfig(parsed);
            onSelect('custom');
            // onClose(); // Optional: keep open to tweak?
        } catch (err) {
            setJsonError(err.message);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '500px' }}>
                <div className="modal-header">
                    <h2>Select Basemap</h2>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div className="modal-content">
                    <div className="basemap-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {Object.entries(BASEMAPS).map(([key, config]) => (
                            <button
                                key={key}
                                className={`basemap-option ${currentBasemap === key ? 'selected' : ''}`}
                                onClick={() => onSelect(key)}
                                style={{
                                    padding: '12px',
                                    border: currentBasemap === key ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                                    borderRadius: '6px',
                                    background: currentBasemap === key ? '#eff6ff' : 'white',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}
                            >
                                <span>{config.name}</span>
                                {currentBasemap === key && <Check size={16} color="#3b82f6" />}
                            </button>
                        ))}

                        <button
                            className={`basemap-option ${currentBasemap === 'custom' ? 'selected' : ''}`}
                            onClick={() => onSelect('custom')}
                            style={{
                                padding: '12px',
                                border: currentBasemap === 'custom' ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                                borderRadius: '6px',
                                background: currentBasemap === 'custom' ? '#eff6ff' : 'white',
                                textAlign: 'left',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}
                        >
                            <span>Custom JSON</span>
                            {currentBasemap === 'custom' && <Check size={16} color="#3b82f6" />}
                        </button>
                    </div>

                    {currentBasemap === 'custom' && (
                        <div className="custom-config" style={{ marginTop: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                                Tile Layer Configuration (JSON)
                            </label>
                            <textarea
                                value={jsonInput}
                                onChange={handleJsonChange}
                                placeholder='{ "url": "https://...", "attribution": "..." }'
                                style={{
                                    width: '100%',
                                    height: '120px',
                                    fontFamily: 'monospace',
                                    fontSize: '12px',
                                    padding: '8px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '4px'
                                }}
                            />
                            {jsonError && <p style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{jsonError}</p>}
                            <button
                                onClick={handleApplyCustom}
                                style={{
                                    marginTop: '8px',
                                    padding: '6px 12px',
                                    background: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '13px'
                                }}
                            >
                                Apply Custom Config
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BasemapSelector;
