import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import pdfEditor from '../services/pdfEditor';
import errorHandler from '../utils/errorHandler';
import { useAsyncErrorHandler } from '../hooks/useAsyncErrorHandler';
import { DEFAULT_FONT_SIZE, DEFAULT_FONT_FAMILY } from '../constants/fontOptions';
import ToolbarHeader from './ToolbarHeader';
import ToolbarTools from './ToolbarTools';
import ToolbarPanels from './ToolbarPanels';
import ConfirmationModal from './ConfirmationModal';

const PDFEditToolbar = ({ onPDFUpdate, currentPage = 0, totalPages = 1, onToolChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTool, setActiveTool] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT_FAMILY);
  const [confirmationModal, setConfirmationModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
    type: 'warning'
  });
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  // Async error handling hooks
  const { execute: executeAddText, isLoading: isAddingText } = useAsyncErrorHandler(
    async (text, options) => {
      await pdfEditor.addText(currentPage, text, options);
      onPDFUpdate();
    },
    { successMessage: 'Text added successfully', errorPrefix: 'Error adding text' }
  );

  const { execute: executeAddRectangle, isLoading: isAddingRectangle } = useAsyncErrorHandler(
    async (options) => {
      await pdfEditor.addRectangle(currentPage, options);
      onPDFUpdate();
    },
    { successMessage: 'Rectangle added successfully', errorPrefix: 'Error adding rectangle' }
  );

  const { execute: executeAddLine, isLoading: isAddingLine } = useAsyncErrorHandler(
    async (options) => {
      await pdfEditor.addLine(currentPage, options);
      onPDFUpdate();
    },
    { successMessage: 'Line added successfully', errorPrefix: 'Error adding line' }
  );

  const { execute: executeAddPage, isLoading: isAddingPage } = useAsyncErrorHandler(
    async () => {
      await pdfEditor.addPage();
      onPDFUpdate();
    },
    { successMessage: 'Page added successfully', errorPrefix: 'Error adding page' }
  );

  const { execute: executeRemovePage, isLoading: isRemovingPage } = useAsyncErrorHandler(
    async (pageIndex) => {
      await pdfEditor.removePage(pageIndex);
      onPDFUpdate();
    },
    { successMessage: 'Page removed successfully', errorPrefix: 'Error removing page' }
  );

  const { execute: executeRotatePage, isLoading: isRotatingPage } = useAsyncErrorHandler(
    async (pageIndex, angle) => {
      await pdfEditor.rotatePage(pageIndex, angle);
      onPDFUpdate();
    },
    { successMessage: (angle) => `Page rotated ${angle}° successfully`, errorPrefix: 'Error rotating page' }
  );

  const { execute: executeAddImage, isLoading: isAddingImage } = useAsyncErrorHandler(
    async (file, options) => {
      await pdfEditor.addImage(currentPage, file, options);
      onPDFUpdate();
    },
    { successMessage: 'Image added successfully', errorPrefix: 'Error adding image' }
  );

  const { execute: executeDownload, isLoading: isDownloading } = useAsyncErrorHandler(
    async (filename) => {
      await pdfEditor.downloadPDF(filename);
    },
    { successMessage: 'PDF downloaded successfully', errorPrefix: 'Error downloading PDF' }
  );

  const { execute: executeReset, isLoading: isResetting } = useAsyncErrorHandler(
    async () => {
      await pdfEditor.reset();
      onPDFUpdate();
    },
    { successMessage: 'PDF reset successfully', errorPrefix: 'Error resetting PDF' }
  );

  const isLoading = isAddingText || isAddingRectangle || isAddingLine || isAddingPage || 
                   isRemovingPage || isRotatingPage || isAddingImage || isDownloading || isResetting;

  const handleAddText = async () => {
    if (!textInput.trim()) {
      errorHandler.showWarning('Please enter text to add');
      return;
    }

    try {
      await executeAddText(textInput, {
        x: 50,
        y: 750,
        size: fontSize,
        font: fontFamily
      });
      setTextInput('');
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleAddRectangle = async () => {
    try {
      await executeAddRectangle({
        x: 100,
        y: 600,
        width: 200,
        height: 100,
        borderColor: { r: 0, g: 0, b: 0 },
        borderWidth: 2
      });
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleAddLine = async () => {
    try {
      await executeAddLine({
        startX: 50,
        startY: 500,
        endX: 250,
        endY: 500,
        thickness: 2
      });
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleAddPage = async () => {
    try {
      await executeAddPage();
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleRemovePage = async () => {
    if (totalPages <= 1) {
      errorHandler.showWarning('Cannot remove the last page');
      return;
    }

    setConfirmationModal({
      isOpen: true,
      title: 'Remove Page',
      message: `Are you sure you want to remove page ${currentPage + 1}? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await executeRemovePage(currentPage);
          setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          // Error is already handled by the hook
          setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        }
      },
      type: 'danger'
    });
  };

  const handleRotatePage = async (angle) => {
    try {
      await executeRotatePage(currentPage, angle);
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleAddImage = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      errorHandler.showWarning('Please select an image file');
      return;
    }

    try {
      await executeAddImage(file, {
        x: 50,
        y: 400,
        width: 200,
        height: 150
      });
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleDownload = async () => {
    try {
      await executeDownload('edited-document.pdf');
    } catch (error) {
      // Error is already handled by the hook
    }
  };

  const handleReset = async () => {
    setConfirmationModal({
      isOpen: true,
      title: 'Reset Changes',
      message: 'Are you sure you want to reset all changes? This will restore the PDF to its original state and cannot be undone.',
      onConfirm: async () => {
        try {
          await executeReset();
          setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          // Error is already handled by the hook
          setConfirmationModal(prev => ({ ...prev, isOpen: false }));
        }
      },
      type: 'danger'
    });
  };

  const handleToolChange = (toolId) => {
    const newActiveTool = activeTool === toolId ? null : toolId;
    setActiveTool(newActiveTool);
    if (onToolChange) {
      onToolChange(newActiveTool);
    }
  };

  const tools = [
    {
      id: 'textSelect',
      name: 'Select Text',
      icon: '📝',
      action: () => handleToolChange('textSelect')
    },
    {
      id: 'text',
      name: 'Add Text',
      icon: 'T',
      action: () => handleToolChange('text')
    },
    {
      id: 'rectangle',
      name: 'Add Rectangle',
      icon: '□',
      action: handleAddRectangle
    },
    {
      id: 'line',
      name: 'Add Line',
      icon: '—',
      action: handleAddLine
    },
    {
      id: 'image',
      name: 'Add Image',
      icon: '🖼',
      action: () => imageInputRef.current?.click()
    },
    {
      id: 'addPage',
      name: 'Add Page',
      icon: '+',
      action: handleAddPage
    },
    {
      id: 'removePage',
      name: 'Remove Page',
      icon: '−',
      action: handleRemovePage
    },
    {
      id: 'rotate',
      name: 'Rotate',
      icon: '↻',
      action: () => setActiveTool(activeTool === 'rotate' ? null : 'rotate')
    },
    {
      id: 'download',
      name: 'Download',
      icon: '⬇',
      action: handleDownload
    },
    {
      id: 'reset',
      name: 'Reset',
      icon: '↺',
      action: handleReset
    }
  ];

  return (
    <div className="pdf-edit-toolbar">
      <ToolbarHeader 
        isExpanded={isExpanded}
        onToggle={() => setIsExpanded(!isExpanded)}
        isLoading={isLoading}
      />

      {isExpanded && (
        <div className="pdf-edit-toolbar__content" id="pdf-edit-toolbar-content">
          <ToolbarTools 
            tools={tools}
            activeTool={activeTool}
            isLoading={isLoading}
          />

          <ToolbarPanels
            activeTool={activeTool}
            textInput={textInput}
            onTextInputChange={(e) => setTextInput(e.target.value)}
            onAddText={handleAddText}
            fontSize={fontSize}
            onFontSizeChange={(e) => setFontSize(Number(e.target.value))}
            fontFamily={fontFamily}
            onFontFamilyChange={(e) => setFontFamily(e.target.value)}
            onRotatePage={handleRotatePage}
            isLoading={isLoading}
            imageInputRef={imageInputRef}
            onImageChange={handleAddImage}
          />
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        title={confirmationModal.title}
        message={confirmationModal.message}
        onConfirm={confirmationModal.onConfirm}
        onCancel={() => setConfirmationModal(prev => ({ ...prev, isOpen: false }))}
        type={confirmationModal.type}
        isLoading={isLoading}
      />
    </div>
  );
};

PDFEditToolbar.propTypes = {
  onPDFUpdate: PropTypes.func.isRequired,
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
  onToolChange: PropTypes.func
};

PDFEditToolbar.defaultProps = {
  currentPage: 0,
  totalPages: 1,
  onToolChange: null
};

export default PDFEditToolbar;
