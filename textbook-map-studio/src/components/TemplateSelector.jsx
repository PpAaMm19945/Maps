import React from 'react';
import { LayoutTemplate } from 'lucide-react';
import { TEMPLATES } from '../config/templates';

const TemplateSelector = ({ currentTemplateId, onSelect }) => {
    return (
        <div className="template-selector">
            <div className="selector-label">
                <LayoutTemplate size={16} />
                <span>Page Size</span>
            </div>
            <select
                value={currentTemplateId}
                onChange={(e) => onSelect(e.target.value)}
                className="template-select"
            >
                {Object.values(TEMPLATES).map(template => (
                    <option key={template.id} value={template.id}>
                        {template.name} ({template.widthMm}x{template.heightMm}mm)
                    </option>
                ))}
            </select>
        </div>
    );
};

export default TemplateSelector;
