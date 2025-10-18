import React from 'react';
import { FONT_OPTIONS } from '../constants/fontOptions';

const ToolbarPanels = ({ 
  activeTool, 
  textInput, 
  onTextInputChange, 
  onAddText, 
  fontSize, 
  onFontSizeChange, 
  fontFamily, 
  onFontFamilyChange, 
  onRotatePage, 
  isLoading,
  imageInputRef,
  onImageChange
}) => {
  return (
    <>
      {/* Text Input Panel */}
      {activeTool === 'text' && (
        <div className="pdf-edit-toolbar__panel">
          <div className="pdf-edit-toolbar__input-group">
            <input
              type="text"
              value={textInput}
              onChange={onTextInputChange}
              placeholder="Enter text to add..."
              className="pdf-edit-toolbar__text-input"
            />
            <button
              onClick={onAddText}
              className="pdf-edit-toolbar__add-btn"
              disabled={isLoading || !textInput.trim()}
            >
              Add Text
            </button>
          </div>
          <div className="pdf-edit-toolbar__controls">
            <label>
              Font Size:
              <input
                type="number"
                value={fontSize}
                onChange={onFontSizeChange}
                min="8"
                max="72"
                className="pdf-edit-toolbar__number-input"
              />
            </label>
            <label>
              Font:
              <select
                value={fontFamily}
                onChange={onFontFamilyChange}
                className="pdf-edit-toolbar__select"
              >
                {FONT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Rotate Panel */}
      {activeTool === 'rotate' && (
        <div className="pdf-edit-toolbar__panel">
          <div className="pdf-edit-toolbar__controls">
            <button
              onClick={() => onRotatePage(90)}
              className="pdf-edit-toolbar__rotate-btn"
              disabled={isLoading}
            >
              Rotate 90°
            </button>
            <button
              onClick={() => onRotatePage(180)}
              className="pdf-edit-toolbar__rotate-btn"
              disabled={isLoading}
            >
              Rotate 180°
            </button>
            <button
              onClick={() => onRotatePage(270)}
              className="pdf-edit-toolbar__rotate-btn"
              disabled={isLoading}
            >
              Rotate 270°
            </button>
          </div>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={onImageChange}
        style={{ display: 'none' }}
      />
    </>
  );
};

export default ToolbarPanels;
