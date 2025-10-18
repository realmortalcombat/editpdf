import { useState } from 'react';
import errorHandler from '../utils/errorHandler';

/**
 * Custom hook for handling async operations with consistent error handling
 * @param {Function} operation - The async operation to execute
 * @param {Object} options - Configuration options
 * @param {string} options.successMessage - Success message to display
 * @param {string} options.errorPrefix - Prefix for error messages
 * @param {Function} options.onSuccess - Callback to execute on success
 * @param {Function} options.onError - Callback to execute on error
 * @returns {Object} - { execute, isLoading, error }
 */
export const useAsyncErrorHandler = (operation, options = {}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    successMessage,
    errorPrefix = 'Error',
    onSuccess,
    onError
  } = options;

  const execute = async (...args) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await operation(...args);
      
      if (successMessage) {
        errorHandler.showSuccess(successMessage);
      }
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const errorMessage = `${errorPrefix}: ${err.message}`;
      setError(errorMessage);
      errorHandler.showError(errorMessage);
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { execute, isLoading, error };
};
