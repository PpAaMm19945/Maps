
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon, useMapEvents } from 'react-leaflet';
import { Map as MapIcon, MousePointer, Type, Download, Save, Upload, Plus, Minus, BookOpen, Layers, PenTool, Hexagon, Globe } from 'lucide-react';
import CsvImportDialog from './components/CsvImportDialog';

import { exportMap, exportBooklet } from './utils/exportUtils';
import { MapTitle, MapLegend, NorthArrow, ScaleBar } from './components/MapElements';
import { saveProject, loadProject } from './utils/projectUtils';
import TemplateSelector from './components/TemplateSelector';
import { TEMPLATES, DEFAULT_TEMPLATE } from './config/templates';
import { optimizeLabels } from './utils/labelOptimizer';
import { Wand2 } from 'lucide-react';
import PreflightCheckModal from './components/PreflightCheckModal';
import PageList from './components/PageList';
import BasemapSelector from './components/BasemapSelector';
import { BASEMAPS } from './config/basemaps';

// Placeholder for components we'll build out
const Toolbar = ({
  onImportClick,
  onExportClick,
  onSaveClick,
  onLoadClick,
  currentTemplate,
  onTemplateSelect,
  onAutoArrange,
  showPages,
  onTogglePages,
  onExportBooklet,
  onBasemapClick
}) => (
  <div className="toolbar">
    <div className="logo">
      <MapIcon size={24} />
      <span>Textbook Map Studio</span>
    </div>

    <div style={{ display: 'flex', alignItems: 'center' }}>
      <button
        className={showPages ? 'active' : ''}
        onClick={onTogglePages}
        title="Toggle Page List"
        style={{ marginRight: '16px', display: 'flex', gap: '6px', alignItems: 'center' }}
      >
        <Layers size={18} /> Pages
      </button>

      <TemplateSelector currentTemplateId={currentTemplate} onSelect={onTemplateSelect} />

      <div className="actions">
        <button title="Change Basemap" onClick={onBasemapClick}><Globe size={18} /></button>
        <button title="Auto-Arrange Labels" onClick={onAutoArrange}><Wand2 size={18} /></button>
        <button title="Save Project" onClick={onSaveClick}><Save size={18} /></button>
        <button title="Load Project" onClick={onLoadClick}><Upload size={18} /></button>
        <button title="Import CSV" onClick={onImportClick}><Plus size={18} /> CSV</button>
        <button title="Export PNG" onClick={() => onExportClick('png')}><Download size={18} /> PNG</button>
        <button title="Export SVG" onClick={() => onExportClick('svg')}><Download size={18} /> SVG</button>
        <button title="Export Booklet PDF" onClick={onExportBooklet}><BookOpen size={18} /> PDF</button>
      </div>
    </div>
  </div>
);

const ToolsPanel = ({ activeTool, setActiveTool }) => (
  <div className="tools-panel">
    <button
      className={activeTool === 'select' ? 'active' : ''}
      onClick={() => setActiveTool('select')}
      title="Select / Edit"
    >
      <MousePointer size={20} />
    </button>
    <button
      className={activeTool === 'point' ? 'active' : ''}
      onClick={() => setActiveTool('point')}
      title="Add Point"
    >
      <Plus size={20} />
    </button>
    <button
      className={activeTool === 'polyline' ? 'active' : ''}
      onClick={() => setActiveTool('polyline')}
      title="Draw Line"
    >
      <PenTool size={20} />
    </button>
    <button
      className={activeTool === 'polygon' ? 'active' : ''}
      onClick={() => setActiveTool('polygon')}
      title="Draw Polygon"
    >
      <Hexagon size={20} />
    </button>
    <button
      className={activeTool === 'label' ? 'active' : ''}
      onClick={() => setActiveTool('label')}
      title="Add Label"
    >
      <Type size={20} />
    </button>
  </div>
);

const PropertyPanel = ({ selectedFeature, onUpdate }) => {
  if (!selectedFeature) return <div className="property-panel empty">Select a feature to edit</div>;

  const isPoint = selectedFeature.geometry.type === 'Point';
  const style = selectedFeature.properties.style || {};

  return (
    <div className="property-panel">
      <h3>Properties</h3>
      <div className="field">
        <label>Name</label>
        <input
          type="text"
          value={selectedFeature.properties.name || ''}
          onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, name: e.target.value } })}
        />
      </div>

      {isPoint && (
        <div className="field">
          <label>Label Position</label>
          <select
            value={selectedFeature.properties.labelPosition || 'top'}
            onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, labelPosition: e.target.value } })}
          >
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
        </div>
      )}

      {!isPoint && (
        <>
          <div className="field">
            <label>Stroke Color</label>
            <input
              type="color"
              value={style.color || '#3388ff'}
              onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, style: { ...style, color: e.target.value } } })}
            />
          </div>
          <div className="field">
            <label>Stroke Width</label>
            <input
              type="number"
              min="1" max="20"
              value={style.weight || 3}
              onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, style: { ...style, weight: parseInt(e.target.value) } } })}
            />
          </div>
          <div className="field">
            <label>Opacity</label>
            <input
              type="range"
              min="0" max="1" step="0.1"
              value={style.opacity !== undefined ? style.opacity : 1}
              onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, style: { ...style, opacity: parseFloat(e.target.value) } } })}
            />
          </div>
        </>
      )}

      {selectedFeature.geometry.type === 'Polygon' && (
        <div className="field">
          <label>Fill Color</label>
          <input
            type="color"
            value={style.fillColor || '#3388ff'}
            onChange={(e) => onUpdate({ ...selectedFeature, properties: { ...selectedFeature.properties, style: { ...style, fillColor: e.target.value } } })}
          />
        </div>
      )}
    </div>
  );
};

// Map Click Handler
const MapEvents = ({ activeTool, onAddPoint, onMapClick, onMapDblClick }) => {
  useMapEvents({
    click(e) {
      if (activeTool === 'point') {
        onAddPoint(e.latlng);
      } else if (activeTool === 'polyline' || activeTool === 'polygon') {
        onMapClick(e.latlng);
      }
    },
    dblclick(e) {
      if (activeTool === 'polyline' || activeTool === 'polygon') {
        onMapDblClick();
      }
    }
  });
  return null;
};

function App() {
  // State
  const [activeTool, setActiveTool] = useState('select');
  const [selectedId, setSelectedId] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [showPages, setShowPages] = useState(true);
  const [isBasemapOpen, setIsBasemapOpen] = useState(false);

  // Drawing State
  const [drawingPoints, setDrawingPoints] = useState([]);

  // Multi-page State
  const [pages, setPages] = useState([
    {
      id: 1,
      title: 'Map 1',
      features: [],
      templateId: DEFAULT_TEMPLATE,
      basemap: 'osm',
      customBasemapConfig: null
    }
  ]);
  const [activePageId, setActivePageId] = useState(1);

  // Derived State
  const activePage = pages.find(p => p.id === activePageId) || pages[0];
  const features = activePage.features;
  const mapTitle = activePage.title;
  const currentTemplateId = activePage.templateId;
  const currentBasemap = activePage.basemap || 'osm';

  // Preflight state
  const [isPreflightOpen, setIsPreflightOpen] = useState(false);
  const [pendingExportFormat, setPendingExportFormat] = useState(null);

  // Hidden file input ref
  const fileInputRef = React.useRef(null);

  // --- Page Management ---

  const handleAddPage = () => {
    const newPage = {
      id: Date.now(),
      title: 'Map ' + (pages.length + 1),
      features: [],
      templateId: DEFAULT_TEMPLATE,
      basemap: 'osm'
    };
    setPages([...pages, newPage]);
    setActivePageId(newPage.id);
  };

  const handleDuplicatePage = (pageId) => {
    const pageToClone = pages.find(p => p.id === pageId);
    if (!pageToClone) return;

    const newPage = {
      ...JSON.parse(JSON.stringify(pageToClone)),
      id: Date.now(),
      title: pageToClone.title + ' (Copy)'
    };
    setPages([...pages, newPage]);
    setActivePageId(newPage.id);
  };

  const handleDeletePage = (pageId) => {
    if (pages.length <= 1) return;
    const newPages = pages.filter(p => p.id !== pageId);
    setPages(newPages);
    if (activePageId === pageId) {
      setActivePageId(newPages[0].id);
    }
  };

  const updateActivePage = (updates) => {
    setPages(pages.map(p => p.id === activePageId ? { ...p, ...updates } : p));
  };

  // --- Feature Management ---

  const handleAddPoint = (latlng) => {
    const newFeature = {
      id: Date.now(),
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [latlng.lng, latlng.lat]
      },
      properties: {
        name: 'New Point',
        labelPosition: 'top',
        type: 'Point'
      }
    };
    updateActivePage({ features: [...features, newFeature] });
    setSelectedId(newFeature.id);
    setActiveTool('select');
  };

  // Drawing Handlers
  const handleMapClick = (latlng) => {
    setDrawingPoints([...drawingPoints, [latlng.lat, latlng.lng]]);
  };

  const handleMapDblClick = () => {
    if (drawingPoints.length < 2) return;

    const type = activeTool === 'polyline' ? 'LineString' : 'Polygon';
    // For Polygon, we might want to ensure the last point connects to first,
    // but Leaflet handles this visually. GeoJSON Polygon requires closed ring.
    // We'll let Leaflet/GeoJSON handle the closure or just store points.
    // Leaflet's Polygon component just takes an array of latlngs.

    // GeoJSON format:
    // LineString: [ [lng, lat], [lng, lat] ]
    // Polygon: [ [ [lng, lat], ... ] ] (Array of rings)

    const coordinates = drawingPoints.map(p => [p[1], p[0]]); // Swap to lng,lat

    // If Polygon, ensure closed ring for GeoJSON correctness?
    // Leaflet doesn't strictly require it for rendering, but for export it's good.
    // Let's keep it simple for now and rely on Leaflet to render.
    // When saving/exporting, we might need to normalize.

    const geometry = type === 'LineString'
      ? { type, coordinates }
      : { type, coordinates: [coordinates] }; // Single ring

    const newFeature = {
      id: Date.now(),
      type: 'Feature',
      geometry,
      properties: {
        name: type === 'LineString' ? 'New Line' : 'New Polygon',
        type: type,
        style: {
          color: '#3388ff',
          weight: 3,
          opacity: 1,
          fillColor: '#3388ff',
          fillOpacity: 0.2
        }
      }
    };

    updateActivePage({ features: [...features, newFeature] });
    setDrawingPoints([]);
    setSelectedId(newFeature.id);
    setActiveTool('select');
  };

  // Cancel drawing on ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawingPoints([]);
        if (activeTool === 'polyline' || activeTool === 'polygon') {
          setActiveTool('select');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTool]);


  const handleImportFeatures = (newFeatures, importMode = 'append') => {
    if (importMode === 'replace') {
      updateActivePage({ features: newFeatures });
    } else {
      updateActivePage({ features: [...features, ...newFeatures] });
    }
  };

  const handleUpdateFeature = (updatedFeature) => {
    updateActivePage({
      features: features.map(f => f.id === updatedFeature.id ? updatedFeature : f)
    });
  };

  const handleAutoArrange = () => {
    const optimized = optimizeLabels(features);
    updateActivePage({ features: optimized });
  };

  // --- Export / Import ---

  const handleExportClick = (format) => {
    setPendingExportFormat(format);
    setIsPreflightOpen(true);
  };

  const handleConfirmExport = () => {
    if (pendingExportFormat === 'booklet') {
      exportBooklet(pages, async (pageId) => {
        setActivePageId(pageId);
      });
    } else if (pendingExportFormat) {
      exportMap('map-export-target', pendingExportFormat);
    }
    setIsPreflightOpen(false);
  };

  const handleSave = () => {
    const projectData = {
      version: "2.0.0",
      type: "TextbookMapProject",
      pages: pages
    };

    const jsonString = JSON.stringify(projectData, null, 2);
    const filename = (mapTitle || 'project') + '.json';

    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const json = JSON.parse(text);

      if (json.type === 'TextbookMapProject') {
        setPages(json.pages);
        setActivePageId(json.pages[0].id);
      } else {
        const newPage = {
          id: Date.now(),
          title: json.meta?.title || 'Imported Map',
          features: json.features || [],
          templateId: json.meta?.templateId || DEFAULT_TEMPLATE,
          basemap: 'osm'
        };
        setPages([newPage]);
        setActivePageId(newPage.id);
      }

      e.target.value = '';
    } catch (err) {
      console.error('Failed to load project:', err);
      alert('Error loading project file');
    }
  };

  const selectedFeature = features.find(f => f.id === selectedId);
  const currentTemplate = TEMPLATES[currentTemplateId];

  // Resolve Basemap URL
  let tileLayerUrl = BASEMAPS.osm.url;
  let tileLayerAttribution = BASEMAPS.osm.attribution;

  if (currentBasemap === 'custom' && activePage.customBasemapConfig) {
    tileLayerUrl = activePage.customBasemapConfig.url;
    tileLayerAttribution = activePage.customBasemapConfig.attribution || '';
  } else if (BASEMAPS[currentBasemap]) {
    tileLayerUrl = BASEMAPS[currentBasemap].url;
    tileLayerAttribution = BASEMAPS[currentBasemap].attribution;
  }

  return (
    <div className="app-shell">
      <Toolbar
        onImportClick={() => setIsImportOpen(true)}
        onExportClick={handleExportClick}
        onSaveClick={handleSave}
        onLoadClick={() => fileInputRef.current?.click()}
        currentTemplate={currentTemplateId}
        onTemplateSelect={(id) => updateActivePage({ templateId: id })}
        onAutoArrange={handleAutoArrange}
        showPages={showPages}
        onTogglePages={() => setShowPages(!showPages)}
        onExportBooklet={() => handleExportClick('booklet')}
        onBasemapClick={() => setIsBasemapOpen(true)}
      />

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".json"
        onChange={handleFileChange}
      />

      <div className="main-content">
        {showPages && (
          <PageList
            pages={pages}
            activePageId={activePageId}
            onSelect={setActivePageId}
            onAdd={handleAddPage}
            onDuplicate={handleDuplicatePage}
            onDelete={handleDeletePage}
          />
        )}

        <ToolsPanel activeTool={activeTool} setActiveTool={setActiveTool} />

        <div className="canvas-container">
          <div
            id="map-export-target"
            className="page-frame"
            style={{
              width: currentTemplate.widthMm + ' mm',
              height: currentTemplate.heightMm + ' mm'
            }}
          >
            <MapTitle
              title={mapTitle}
              onUpdate={(newTitle) => updateActivePage({ title: newTitle })}
            />
            <NorthArrow />
            <MapLegend features={features} />
            <ScaleBar />

            <MapContainer center={[51.505, -0.09]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              {currentBasemap !== 'blank' && (
                <TileLayer
                  attribution={tileLayerAttribution}
                  url={tileLayerUrl}
                />
              )}
              <MapEvents
                activeTool={activeTool}
                onAddPoint={handleAddPoint}
                onMapClick={handleMapClick}
                onMapDblClick={handleMapDblClick}
              />

              {/* Render Features */}
              {features.map(f => {
                if (f.geometry.type === 'Point') {
                  return (
                    <Marker
                      key={f.id}
                      position={[f.geometry.coordinates[1], f.geometry.coordinates[0]]}
                      eventHandlers={{ click: () => setSelectedId(f.id) }}
                    >
                      <Popup>{f.properties.name}</Popup>
                    </Marker>
                  );
                } else if (f.geometry.type === 'LineString') {
                  const positions = f.geometry.coordinates.map(c => [c[1], c[0]]);
                  return (
                    <Polyline
                      key={f.id}
                      positions={positions}
                      pathOptions={f.properties.style || { color: 'blue' }}
                      eventHandlers={{ click: () => setSelectedId(f.id) }}
                    >
                      <Popup>{f.properties.name}</Popup>
                    </Polyline>
                  );
                } else if (f.geometry.type === 'Polygon') {
                  // GeoJSON Polygon is array of rings. First ring is outer.
                  const positions = f.geometry.coordinates[0].map(c => [c[1], c[0]]);
                  return (
                    <Polygon
                      key={f.id}
                      positions={positions}
                      pathOptions={f.properties.style || { color: 'blue' }}
                      eventHandlers={{ click: () => setSelectedId(f.id) }}
                    >
                      <Popup>{f.properties.name}</Popup>
                    </Polygon>
                  );
                }
                return null;
              })}

              {/* Render Drawing Preview */}
              {drawingPoints.length > 0 && activeTool === 'polyline' && (
                <Polyline positions={drawingPoints} pathOptions={{ color: 'red', dashArray: '5, 10' }} />
              )}
              {drawingPoints.length > 0 && activeTool === 'polygon' && (
                <Polygon positions={drawingPoints} pathOptions={{ color: 'red', dashArray: '5, 10', fillOpacity: 0.1 }} />
              )}

            </MapContainer>
          </div>
        </div>

        <PropertyPanel selectedFeature={selectedFeature} onUpdate={handleUpdateFeature} />
      </div>

      <CsvImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImportFeatures}
      />

      <BasemapSelector
        isOpen={isBasemapOpen}
        onClose={() => setIsBasemapOpen(false)}
        currentBasemap={currentBasemap}
        onSelect={(basemap) => updateActivePage({ basemap })}
        customConfig={activePage.customBasemapConfig}
        onUpdateCustomConfig={(config) => updateActivePage({ customBasemapConfig: config })}
      />

      <PreflightCheckModal
        isOpen={isPreflightOpen}
        onClose={() => setIsPreflightOpen(false)}
        onConfirm={handleConfirmExport}
        templateId={currentTemplateId}
        features={features}
      />
    </div>
  );
}

export default App;
