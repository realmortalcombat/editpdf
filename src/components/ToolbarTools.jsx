import React from 'react';

const ToolbarTools = ({ tools, activeTool, isLoading, onToolClick }) => {
  return (
    <div className="pdf-edit-toolbar__tools" role="toolbar" aria-label="PDF editing tools">
      {tools.map(tool => (
        <button
          key={tool.id}
          className={`pdf-edit-toolbar__tool ${activeTool === tool.id ? 'active' : ''}`}
          onClick={tool.action}
          title={tool.name}
          aria-label={tool.name}
          aria-pressed={activeTool === tool.id}
          disabled={isLoading}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  );
};

export default ToolbarTools;
