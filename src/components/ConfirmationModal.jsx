import React from 'react';
import PropTypes from 'prop-types';

/**
 * Confirmation Modal Component
 * Replaces window.confirm with a proper modal dialog
 */
const ConfirmationModal = ({ 
  isOpen, 
  title, 
  message, 
  confirmText, 
  cancelText, 
  onConfirm, 
  onCancel, 
  type = 'warning',
  isLoading = false 
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    if (!isLoading) {
      onCancel();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancel();
    } else if (e.key === 'Enter' && e.ctrlKey) {
      handleConfirm();
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return '⚠️';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'success':
        return '✅';
      default:
        return '❓';
    }
  };

  const getModalClass = () => {
    const baseClass = 'confirmation-modal';
    return `${baseClass} ${baseClass}--${type}`;
  };

  return (
    <div 
      className="confirmation-modal-overlay" 
      role="dialog" 
      aria-modal="true" 
      aria-labelledby="confirmation-modal-title"
      onKeyDown={handleKeyDown}
    >
      <div className={getModalClass()}>
        <div className="confirmation-modal__header">
          <div className="confirmation-modal__icon" aria-hidden="true">
            {getIcon()}
          </div>
          <h3 id="confirmation-modal-title" className="confirmation-modal__title">
            {title}
          </h3>
        </div>

        <div className="confirmation-modal__body">
          <p className="confirmation-modal__message">
            {message}
          </p>
        </div>

        <div className="confirmation-modal__footer">
          <button
            type="button"
            className="confirmation-modal__button confirmation-modal__button--secondary"
            onClick={handleCancel}
            disabled={isLoading}
            aria-label="Cancel action"
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`confirmation-modal__button confirmation-modal__button--primary confirmation-modal__button--${type}`}
            onClick={handleConfirm}
            disabled={isLoading}
            aria-label="Confirm action"
          >
            {isLoading ? 'Processing...' : confirmText}
          </button>
        </div>

        <div className="confirmation-modal__hint">
          Press Ctrl+Enter to confirm, Escape to cancel
        </div>
      </div>
    </div>
  );
};

ConfirmationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  type: PropTypes.oneOf(['warning', 'danger', 'info', 'success']),
  isLoading: PropTypes.bool
};

ConfirmationModal.defaultProps = {
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'warning',
  isLoading: false
};

export default ConfirmationModal;
