import React, { useState, useEffect } from 'react';
import { Compass } from 'lucide-react';

export const MapTitle = ({ title, onUpdate }) => {
    return (
        <div className="map-element map-title" style={{ top: 20, left: 20 }}>
            <input
                type="text"
                value={title}
                onChange={(e) => onUpdate(e.target.value)}
                placeholder="Map Title"
            />
        </div>
    );
};

export const MapLegend = ({ features }) => {
    // Extract unique types
    const typesSet = new Set();
    for (const f of features) {
        const type = f.properties.type;
        if (type) {
            typesSet.add(type);
        }
    }
    const types = Array.from(typesSet);

    if (types.length === 0) return null;

    return (
        <div className="map-element map-legend" style={{ bottom: 20, right: 20 }}>
            <h4>Legend</h4>
            <div className="legend-items">
                {types.map(type => (
                    <div key={type} className="legend-item">
                        <span className="legend-icon"></span>
                        <span>{type}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const NorthArrow = () => {
    return (
        <div className="map-element north-arrow" style={{ top: 20, right: 20 }}>
            <Compass size={40} />
            <span>N</span>
        </div>
    );
};

export const ScaleBar = () => {
    // Visual mock for now, real scale requires map context logic
    return (
        <div className="map-element scale-bar" style={{ bottom: 20, left: 20 }}>
            <div className="scale-line"></div>
            <div className="scale-labels">
                <span>0</span>
                <span>1km</span>
            </div>
        </div>
    );
};
