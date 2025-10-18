import React from 'react';

const ToolbarHeader = ({ isExpanded, onToggle, isLoading }) => {
  return (
    <div className="pdf-edit-toolbar__header">
      <button
        className="pdf-edit-toolbar__toggle"
        onClick={onToggle}
        disabled={isLoading}
        aria-expanded={isExpanded}
        aria-controls="pdf-edit-toolbar-content"
        aria-label={isExpanded ? 'Collapse PDF editor toolbar' : 'Expand PDF editor toolbar'}
      >
        {isExpanded ? '▼' : '▶'} PDF Editor
      </button>
      {isLoading && <span className="pdf-edit-toolbar__loading">Processing...</span>}
    </div>
  );
};

export default ToolbarHeader;
