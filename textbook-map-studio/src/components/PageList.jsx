import React from 'react';
import { Plus, Copy, Trash2, GripVertical, FileText } from 'lucide-react';

const PageList = ({ pages, activePageId, onSelect, onAdd, onDuplicate, onDelete, onReorder }) => {
    return (
        <div className="page-list">
            <div className="page-list-header">
                <h3>Pages</h3>
                <button onClick={onAdd} title="Add New Page">
                    <Plus size={16} />
                </button>
            </div>

            <div className="page-items">
                {pages.map((page, index) => (
                    <div
                        key={page.id}
                        className={`page-item ${page.id === activePageId ? 'active' : ''}`}
                        onClick={() => onSelect(page.id)}
                    >
                        <div className="page-number">{index + 1}</div>
                        <div className="page-info">
                            <span className="page-title">{page.title || `Page ${index + 1}`}</span>
                            <span className="page-meta">{page.pageSize}</span>
                        </div>
                        <div className="page-actions">
                            <button
                                onClick={(e) => { e.stopPropagation(); onDuplicate(page.id); }}
                                title="Duplicate"
                            >
                                <Copy size={14} />
                            </button>
                            {pages.length > 1 && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDelete(page.id); }}
                                    title="Delete"
                                    className="delete-btn"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PageList;
