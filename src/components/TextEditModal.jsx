import React, { useState, useEffect } from 'react';
import errorHandler from '../utils/errorHandler';
import { FONT_OPTIONS, DEFAULT_FONT_SIZE, DEFAULT_FONT_FAMILY } from '../constants/fontOptions';

const TextEditModal = ({ isOpen, onClose, onSave, selectedText, isLoading }) => {
  const [newText, setNewText] = useState('');
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT_FAMILY);

  useEffect(() => {
    if (selectedText) {
      setNewText(selectedText.text);
      setFontSize(selectedText.fontSize || DEFAULT_FONT_SIZE);
      setFontFamily(selectedText.fontName || DEFAULT_FONT_FAMILY);
    }
  }, [selectedText]);

  const handleSave = () => {
    if (newText.trim() && selectedText) {
      onSave(selectedText, newText, { fontSize, fontFamily });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="text-edit-modal" role="dialog" aria-modal="true" aria-labelledby="text-edit-modal-title">
      <div className="text-edit-modal__overlay" onClick={onClose}></div>
      <div className="text-edit-modal__content">
        <div className="text-edit-modal__header">
          <h3 id="text-edit-modal-title">Edit Text</h3>
          <button 
            className="text-edit-modal__close"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close text edit modal"
          >
            ×
          </button>
        </div>

        <div className="text-edit-modal__body">
          <div className="text-edit-modal__field">
            <label>Original Text:</label>
            <div className="text-edit-modal__original">
              {selectedText?.text || ''}
            </div>
          </div>

          <div className="text-edit-modal__field">
            <label htmlFor="newText">New Text:</label>
            <input
              id="newText"
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Enter new text..."
              className="text-edit-modal__input"
              autoFocus
              disabled={isLoading}
            />
          </div>

          <div className="text-edit-modal__controls">
            <div className="text-edit-modal__control">
              <label htmlFor="fontSize">Font Size:</label>
              <input
                id="fontSize"
                type="number"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                min="8"
                max="72"
                className="text-edit-modal__number"
                disabled={isLoading}
              />
            </div>

            <div className="text-edit-modal__control">
              <label htmlFor="fontFamily">Font:</label>
              <select
                id="fontFamily"
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="text-edit-modal__select"
                disabled={isLoading}
              >
                {FONT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="text-edit-modal__footer">
          <button
            className="text-edit-modal__cancel"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            className="text-edit-modal__save"
            onClick={handleSave}
            disabled={isLoading || !newText.trim()}
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="text-edit-modal__hint">
          Press Ctrl+Enter to save, Escape to cancel
        </div>
      </div>
    </div>
  );
};

export default TextEditModal;
