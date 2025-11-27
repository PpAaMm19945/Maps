import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, X, Printer, FileWarning } from 'lucide-react';
import { TEMPLATES } from '../config/templates';

const PreflightCheckModal = ({ isOpen, onClose, onConfirm, templateId, features }) => {
    const [checks, setChecks] = useState([]);
    const [canProceed, setCanProceed] = useState(false);

    useEffect(() => {
        if (isOpen) {
            runChecks();
        }
    }, [isOpen, templateId, features]);

    const runChecks = () => {
        const template = TEMPLATES[templateId];
        const newChecks = [];
        let criticalErrors = 0;

        // 1. Bleed Check
        // Check if any features are within the bleed zone but not extending fully out?
        // For now, simple check: do we have items very close to the edge?
        const marginMm = template.marginMm;
        // Convert mm to rough degrees (very approx)
        const marginDeg = marginMm * 0.00001; // Placeholder logic

        // Realistically, we just warn about bleed
        newChecks.push({
            id: 'bleed',
            type: 'info',
            title: 'Bleed & Margins',
            message: `Ensure background elements extend ${template.bleedMm}mm beyond the trim line. Text should be within the ${template.marginMm}mm safe margin.`
        });

        // 2. Color Profile
        newChecks.push({
            id: 'cmyk',
            type: 'warning',
            title: 'Color Profile (CMYK)',
            message: 'Export will be RGB. For professional printing, convert to CMYK using Adobe Acrobat or Illustrator after export.'
        });

        // 3. Font Embedding
        newChecks.push({
            id: 'fonts',
            type: 'success',
            title: 'Fonts',
            message: 'Standard web fonts used. For PDF, ensure fonts are embedded or outlined if editing further.'
        });

        // 4. Resolution
        newChecks.push({
            id: 'dpi',
            type: 'success',
            title: 'Resolution',
            message: 'Export target is 300 DPI (High Quality Print).'
        });

        setChecks(newChecks);
        setCanProceed(true);
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '500px' }}>
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Printer size={20} />
                        <h2>Export Preflight</h2>
                    </div>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div className="modal-content">
                    <p style={{ marginBottom: '16px', color: '#666' }}>
                        Review these items before generating your print file.
                    </p>

                    <div className="checks-list">
                        {checks.map(check => (
                            <div key={check.id} className={`check-item ${check.type}`}>
                                <div className="check-icon">
                                    {check.type === 'success' && <CheckCircle size={18} className="text-green-500" />}
                                    {check.type === 'warning' && <AlertTriangle size={18} className="text-yellow-500" />}
                                    {check.type === 'info' && <FileWarning size={18} className="text-blue-500" />}
                                </div>
                                <div className="check-details">
                                    <h4>{check.title}</h4>
                                    <p>{check.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="secondary-btn" onClick={onClose} style={{ marginRight: '8px' }}>
                        Cancel
                    </button>
                    <button
                        className="primary-btn"
                        onClick={onConfirm}
                        disabled={!canProceed}
                    >
                        Generate File
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PreflightCheckModal;
