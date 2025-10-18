import React, { useReducer, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import PropTypes from 'prop-types';
import SkeletonLoader from './SkeletonLoader';
import pdfEditor from '../services/pdfEditor';
import errorHandler from '../utils/errorHandler';

// Lazy load heavy components
const PDFEditToolbar = lazy(() => import('./PDFEditToolbar'));
const TextEditModal = lazy(() => import('./TextEditModal'));

// Initial state for PDF viewer
const initialState = {
  // PDF state
  pdf: {
    url: null,
    currentPage: 0,
    totalPages: 1,
    dimensions: { width: 612, height: 792 },
    isLoading: false,
    error: null
  },
  // UI state
  ui: {
    isFullscreen: false,
    activeTool: null
  },
  // Text editing state
  textEdit: {
    selectedText: null,
    showModal: false,
    isEditing: false
  }
};

// Action types
const ACTION_TYPES = {
  // PDF actions
  SET_PDF_LOADING: 'SET_PDF_LOADING',
  SET_PDF_ERROR: 'SET_PDF_ERROR',
  SET_PDF_URL: 'SET_PDF_URL',
  SET_PDF_PAGE: 'SET_PDF_PAGE',
  SET_PDF_PAGES: 'SET_PDF_PAGES',
  SET_PDF_DIMENSIONS: 'SET_PDF_DIMENSIONS',
  CLEAR_PDF_ERROR: 'CLEAR_PDF_ERROR',
  
  // UI actions
  TOGGLE_FULLSCREEN: 'TOGGLE_FULLSCREEN',
  SET_ACTIVE_TOOL: 'SET_ACTIVE_TOOL',
  
  // Text edit actions
  SET_SELECTED_TEXT: 'SET_SELECTED_TEXT',
  SHOW_TEXT_MODAL: 'SHOW_TEXT_MODAL',
  HIDE_TEXT_MODAL: 'HIDE_TEXT_MODAL',
  SET_TEXT_EDITING: 'SET_TEXT_EDITING'
};

// Reducer function
const pdfViewerReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.SET_PDF_LOADING:
      return {
        ...state,
        pdf: { ...state.pdf, isLoading: action.payload, error: null }
      };
      
    case ACTION_TYPES.SET_PDF_ERROR:
      return {
        ...state,
        pdf: { ...state.pdf, error: action.payload, isLoading: false }
      };
      
    case ACTION_TYPES.SET_PDF_URL:
      return {
        ...state,
        pdf: { ...state.pdf, url: action.payload }
      };
      
    case ACTION_TYPES.SET_PDF_PAGE:
      return {
        ...state,
        pdf: { ...state.pdf, currentPage: action.payload }
      };
      
    case ACTION_TYPES.SET_PDF_PAGES:
      return {
        ...state,
        pdf: { ...state.pdf, totalPages: action.payload }
      };
      
    case ACTION_TYPES.SET_PDF_DIMENSIONS:
      return {
        ...state,
        pdf: { ...state.pdf, dimensions: action.payload }
      };
      
    case ACTION_TYPES.CLEAR_PDF_ERROR:
      return {
        ...state,
        pdf: { ...state.pdf, error: null }
      };
      
    case ACTION_TYPES.TOGGLE_FULLSCREEN:
      return {
        ...state,
        ui: { ...state.ui, isFullscreen: !state.ui.isFullscreen }
      };
      
    case ACTION_TYPES.SET_ACTIVE_TOOL:
      return {
        ...state,
        ui: { ...state.ui, activeTool: action.payload }
      };
      
    case ACTION_TYPES.SET_SELECTED_TEXT:
      return {
        ...state,
        textEdit: { ...state.textEdit, selectedText: action.payload }
      };
      
    case ACTION_TYPES.SHOW_TEXT_MODAL:
      return {
        ...state,
        textEdit: { ...state.textEdit, showModal: true, selectedText: action.payload }
      };
      
    case ACTION_TYPES.HIDE_TEXT_MODAL:
      return {
        ...state,
        textEdit: { ...state.textEdit, showModal: false, selectedText: null }
      };
      
    case ACTION_TYPES.SET_TEXT_EDITING:
      return {
        ...state,
        textEdit: { ...state.textEdit, isEditing: action.payload }
      };
      
    default:
      return state;
  }
};

const PDFViewer = ({ src }) => {
  const [state, dispatch] = useReducer(pdfViewerReducer, {
    ...initialState,
    pdf: { ...initialState.pdf, url: src }
  });
  
  const iframeRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  // Load PDF and initialize editor
  useEffect(() => {
    loadPDF();
  }, [src]);

  const loadPDF = useCallback(async () => {
    dispatch({ type: ACTION_TYPES.SET_PDF_LOADING, payload: true });
    
    try {
      await pdfEditor.loadPDF(src);
      const pageCount = pdfEditor.getPageCount();
      const dimensions = pdfEditor.getPageDimensions(0);
      
      dispatch({ type: ACTION_TYPES.SET_PDF_PAGES, payload: pageCount });
      dispatch({ type: ACTION_TYPES.SET_PDF_PAGE, payload: 0 });
      dispatch({ type: ACTION_TYPES.SET_PDF_URL, payload: src });
      dispatch({ type: ACTION_TYPES.SET_PDF_DIMENSIONS, payload: dimensions });
      
      errorHandler.showSuccess('PDF loaded successfully');
    } catch (err) {
      const errorMessage = `Failed to load PDF: ${err.message}`;
      dispatch({ type: ACTION_TYPES.SET_PDF_ERROR, payload: errorMessage });
      errorHandler.showError(errorMessage);
    } finally {
      dispatch({ type: ACTION_TYPES.SET_PDF_LOADING, payload: false });
    }
  }, [src]);

  const handlePDFUpdate = useCallback(async () => {
    try {
      const pdfBytes = await pdfEditor.savePDF();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      
      // Clean up previous object URL
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      dispatch({ type: ACTION_TYPES.SET_PDF_URL, payload: url });
      
      // Update page count and dimensions
      const pageCount = pdfEditor.getPageCount();
      const dimensions = pdfEditor.getPageDimensions(state.pdf.currentPage);
      
      dispatch({ type: ACTION_TYPES.SET_PDF_PAGES, payload: pageCount });
      dispatch({ type: ACTION_TYPES.SET_PDF_DIMENSIONS, payload: dimensions });
      
      // Adjust current page if it's beyond the new total
      if (state.pdf.currentPage >= pageCount) {
        dispatch({ type: ACTION_TYPES.SET_PDF_PAGE, payload: Math.max(0, pageCount - 1) });
      }
      
      errorHandler.showSuccess('PDF updated successfully');
    } catch (err) {
      const errorMessage = `Failed to update PDF: ${err.message}`;
      errorHandler.showError(errorMessage);
    }
  }, [state.pdf.currentPage]);

  const toggleFullscreen = useCallback(() => {
    dispatch({ type: ACTION_TYPES.TOGGLE_FULLSCREEN });
  }, []);

  const downloadPDF = useCallback(async () => {
    try {
      await pdfEditor.downloadPDF('edited-document.pdf');
      errorHandler.showSuccess('PDF downloaded successfully');
    } catch (err) {
      errorHandler.showError(`Download failed: ${err.message}`);
    }
  }, []);

  const printPDF = useCallback(() => {
    window.open(state.pdf.url, '_blank');
  }, [state.pdf.url]);


  const nextPage = useCallback(() => {
    if (state.pdf.currentPage < state.pdf.totalPages - 1) {
      dispatch({ type: ACTION_TYPES.SET_PDF_PAGE, payload: state.pdf.currentPage + 1 });
    }
  }, [state.pdf.currentPage, state.pdf.totalPages]);

  const prevPage = useCallback(() => {
    if (state.pdf.currentPage > 0) {
      dispatch({ type: ACTION_TYPES.SET_PDF_PAGE, payload: state.pdf.currentPage - 1 });
    }
  }, [state.pdf.currentPage]);

  const handleToolChange = useCallback((tool) => {
    dispatch({ type: ACTION_TYPES.SET_ACTIVE_TOOL, payload: tool });
    if (tool !== 'textSelect') {
      dispatch({ type: ACTION_TYPES.HIDE_TEXT_MODAL });
    }
  }, []);

  const handleIframeClick = useCallback(async (event) => {
    if (state.ui.activeTool !== 'textSelect') return;

    try {
      // Get click coordinates relative to the iframe
      const rect = iframeRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Convert screen coordinates to PDF coordinates using dynamic dimensions
      const pdfX = x * (state.pdf.dimensions.width / rect.width);
      const pdfY = (rect.height - y) * (state.pdf.dimensions.height / rect.height);

      // Find text at the clicked position
      const textItem = await pdfEditor.findTextAtPosition(state.pdf.currentPage, pdfX, pdfY);
      
      if (textItem) {
        dispatch({ type: ACTION_TYPES.SHOW_TEXT_MODAL, payload: textItem });
      }
    } catch (error) {
      errorHandler.showError(`Error handling text selection: ${error.message}`);
    }
  }, [state.ui.activeTool, state.pdf.currentPage, state.pdf.dimensions]);

  const handleTextSave = useCallback(async (originalText, newText, options) => {
    dispatch({ type: ACTION_TYPES.SET_TEXT_EDITING, payload: true });
    try {
      await pdfEditor.replaceText(state.pdf.currentPage, originalText, newText, options);
      await handlePDFUpdate();
      dispatch({ type: ACTION_TYPES.HIDE_TEXT_MODAL });
      errorHandler.showSuccess('Text updated successfully');
    } catch (error) {
      errorHandler.showError(`Error replacing text: ${error.message}`);
    } finally {
      dispatch({ type: ACTION_TYPES.SET_TEXT_EDITING, payload: false });
    }
  }, [state.pdf.currentPage, handlePDFUpdate]);

  const handleTextModalClose = useCallback(() => {
    dispatch({ type: ACTION_TYPES.HIDE_TEXT_MODAL });
  }, []);

  if (state.pdf.error) {
    return (
      <div className="pdf-container pdf-container--error" role="alert">
        <div className="pdf-container__error">
          <h3>Error Loading PDF</h3>
          <p>{state.pdf.error}</p>
          <button 
            onClick={loadPDF} 
            className="pdf-container__retry-btn"
            aria-label="Retry loading PDF"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`pdf-container ${state.ui.isFullscreen ? 'pdf-container--fullscreen' : ''}`}>
      <div className="pdf-container__header">
        {/* PDF Edit Toolbar - Left side */}
        <div className="pdf-container__toolbar-section">
          <Suspense fallback={<SkeletonLoader variant="toolbar" />}>
            <PDFEditToolbar 
              onPDFUpdate={handlePDFUpdate}
              currentPage={state.pdf.currentPage}
              totalPages={state.pdf.totalPages}
              onToolChange={handleToolChange}
            />
          </Suspense>
        </div>

        {/* Page Controls - Center */}
        <div className="pdf-container__page-controls">
          <button 
            className="pdf-container__button"
            onClick={prevPage}
            disabled={state.pdf.currentPage === 0 || state.pdf.isLoading}
            title="Previous Page"
            aria-label="Go to previous page"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
            </svg>
          </button>
          
          <span className="pdf-container__page-info" aria-live="polite">
            Page {state.pdf.currentPage + 1} of {state.pdf.totalPages}
          </span>
          
          <button 
            className="pdf-container__button"
            onClick={nextPage}
            disabled={state.pdf.currentPage === state.pdf.totalPages - 1 || state.pdf.isLoading}
            title="Next Page"
            aria-label="Go to next page"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </button>
        </div>

        {/* Action Controls - Right side */}
        <div className="pdf-container__controls">
          <button 
            className="pdf-container__button"
            onClick={printPDF}
            title="Print PDF"
            aria-label="Print PDF document"
            disabled={state.pdf.isLoading}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
            </svg>
          </button>
          
          <button 
            className="pdf-container__button"
            onClick={downloadPDF}
            title="Download PDF"
            aria-label="Download PDF document"
            disabled={state.pdf.isLoading}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
          </button>
          
          <button 
            className="pdf-container__button pdf-container__button--primary"
            onClick={toggleFullscreen}
            title={state.ui.isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            aria-label={state.ui.isFullscreen ? "Exit fullscreen mode" : "Enter fullscreen mode"}
            disabled={state.pdf.isLoading}
          >
            {state.ui.isFullscreen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              </svg>
            )}
          </button>
        </div>
      </div>
      
      {state.pdf.isLoading && (
        <div className="pdf-container__loading" role="status" aria-live="polite">
          <SkeletonLoader variant="pdf-viewer" />
          <span className="pdf-container__loading-text">Loading PDF...</span>
        </div>
      )}
      
      <iframe 
        ref={iframeRef}
        src={`${state.pdf.url}#page=${state.pdf.currentPage + 1}`}
        className="pdf-container__viewer"
        title="PDF Document Viewer"
        aria-label={`PDF document, page ${state.pdf.currentPage + 1} of ${state.pdf.totalPages}`}
        loading="lazy"
        style={{ 
          display: state.pdf.isLoading ? 'none' : 'block',
          cursor: state.ui.activeTool === 'textSelect' ? 'crosshair' : 'default'
        }}
        onClick={handleIframeClick}
      />

      {/* Text Edit Modal */}
      <Suspense fallback={null}>
        <TextEditModal
          isOpen={state.textEdit.showModal}
          onClose={handleTextModalClose}
          onSave={handleTextSave}
          selectedText={state.textEdit.selectedText}
          isLoading={state.textEdit.isEditing}
        />
      </Suspense>
    </div>
  );
};

PDFViewer.propTypes = {
  src: PropTypes.string.isRequired
};

export default PDFViewer;
