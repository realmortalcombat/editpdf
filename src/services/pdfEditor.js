import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import errorLogger from './errorLogger';

/**
 * PDF Editor Service
 * Provides comprehensive PDF editing functionality using pdf-lib
 */
class PDFEditorService {
  constructor() {
    this.pdfDoc = null;
    this.originalBytes = null;
  }

  /**
   * Load a PDF document from URL or file
   * @param {string|File} source - URL string or File object
   * @returns {Promise<PDFDocument>} - Loaded PDF document
   */
  async loadPDF(source) {
    try {
      let pdfBytes;
      
      if (typeof source === 'string') {
        // Load from URL
        const response = await fetch(source);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        pdfBytes = await response.arrayBuffer();
      } else if (source instanceof File) {
        // Load from File object
        if (source.size > 50 * 1024 * 1024) { // 50MB limit
          throw new Error('File size too large. Maximum size is 50MB.');
        }
        pdfBytes = await source.arrayBuffer();
      } else {
        throw new Error('Invalid source type. Expected URL string or File object.');
      }

      this.originalBytes = pdfBytes;
      this.pdfDoc = await PDFDocument.load(pdfBytes);
      return this.pdfDoc;
    } catch (error) {
      errorLogger.error(error, { 
        operation: 'loadPDF', 
        source: typeof source === 'string' ? 'url' : 'file' 
      });
      throw new Error(`Failed to load PDF: ${error.message}`);
    }
  }

  /**
   * Get the number of pages in the current PDF
   * @returns {number} - Number of pages
   */
  getPageCount() {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }
    return this.pdfDoc.getPageCount();
  }

  /**
   * Add a new blank page to the PDF
   * @param {Object} options - Page options
   * @param {number} options.width - Page width (default: 612)
   * @param {number} options.height - Page height (default: 792)
   * @param {number} options.insertAt - Index to insert at (default: end)
   * @returns {Object} - Added page object
   */
  addPage(options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const { width = 612, height = 792, insertAt = -1 } = options;
    const page = this.pdfDoc.addPage([width, height]);
    
    if (insertAt >= 0) {
      const pages = this.pdfDoc.getPages();
      const pageIndex = pages.length - 1;
      this.pdfDoc.insertPage(insertAt, page);
    }

    return page;
  }

  /**
   * Remove a page from the PDF
   * @param {number} pageIndex - Index of page to remove (0-based)
   */
  removePage(pageIndex) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    if (pageIndex < 0 || pageIndex >= this.getPageCount()) {
      throw new Error('Invalid page index.');
    }

    this.pdfDoc.removePage(pageIndex);
  }

  /**
   * Add text to a specific page
   * @param {number} pageIndex - Page index (0-based)
   * @param {string} text - Text to add
   * @param {Object} options - Text options
   * @param {number} options.x - X position (default: 50)
   * @param {number} options.y - Y position (default: 750)
   * @param {number} options.size - Font size (default: 12)
   * @param {Object} options.color - Text color (default: black)
   * @param {string} options.font - Font name (default: 'Helvetica')
   */
  async addText(pageIndex, text, options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const {
      x = 50,
      y = 750,
      size = 12,
      color = rgb(0, 0, 0),
      font = 'Helvetica'
    } = options;

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];
    let fontObj;

    // Load appropriate font
    switch (font.toLowerCase()) {
      case 'helvetica':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Helvetica);
        break;
      case 'helvetica-bold':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.HelveticaBold);
        break;
      case 'times':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.TimesRoman);
        break;
      case 'courier':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Courier);
        break;
      default:
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Helvetica);
    }

    page.drawText(text, {
      x,
      y,
      size,
      font: fontObj,
      color,
    });
  }

  /**
   * Add a rectangle to a specific page
   * @param {number} pageIndex - Page index (0-based)
   * @param {Object} options - Rectangle options
   * @param {number} options.x - X position
   * @param {number} options.y - Y position
   * @param {number} options.width - Rectangle width
   * @param {number} options.height - Rectangle height
   * @param {Object} options.borderColor - Border color (default: black)
   * @param {Object} options.fillColor - Fill color (optional)
   * @param {number} options.borderWidth - Border width (default: 1)
   */
  addRectangle(pageIndex, options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const {
      x,
      y,
      width,
      height,
      borderColor = rgb(0, 0, 0),
      fillColor = null,
      borderWidth = 1
    } = options;

    if (x === undefined || y === undefined || width === undefined || height === undefined) {
      throw new Error('Rectangle requires x, y, width, and height properties.');
    }

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];

    page.drawRectangle({
      x,
      y,
      width,
      height,
      borderColor,
      borderWidth,
      ...(fillColor && { color: fillColor })
    });
  }

  /**
   * Add a line to a specific page
   * @param {number} pageIndex - Page index (0-based)
   * @param {Object} options - Line options
   * @param {number} options.startX - Start X position
   * @param {number} options.startY - Start Y position
   * @param {number} options.endX - End X position
   * @param {number} options.endY - End Y position
   * @param {Object} options.color - Line color (default: black)
   * @param {number} options.thickness - Line thickness (default: 1)
   */
  addLine(pageIndex, options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const {
      startX,
      startY,
      endX,
      endY,
      color = rgb(0, 0, 0),
      thickness = 1
    } = options;

    if (startX === undefined || startY === undefined || endX === undefined || endY === undefined) {
      throw new Error('Line requires startX, startY, endX, and endY properties.');
    }

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];

    page.drawLine({
      start: { x: startX, y: startY },
      end: { x: endX, y: endY },
      thickness,
      color,
    });
  }

  /**
   * Add an image to a specific page
   * @param {number} pageIndex - Page index (0-based)
   * @param {File|string} imageSource - Image file or URL
   * @param {Object} options - Image options
   * @param {number} options.x - X position (default: 0)
   * @param {number} options.y - Y position (default: 0)
   * @param {number} options.width - Image width (optional, maintains aspect ratio)
   * @param {number} options.height - Image height (optional, maintains aspect ratio)
   */
  async addImage(pageIndex, imageSource, options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const { x = 0, y = 0, width, height } = options;

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];

    let imageBytes;
    if (typeof imageSource === 'string') {
      const response = await fetch(imageSource);
      imageBytes = await response.arrayBuffer();
    } else if (imageSource instanceof File) {
      imageBytes = await imageSource.arrayBuffer();
    } else {
      throw new Error('Invalid image source. Expected URL string or File object.');
    }

    let image;
    const imageType = imageSource.type || 'image/png';
    
    if (imageType.includes('png')) {
      image = await this.pdfDoc.embedPng(imageBytes);
    } else if (imageType.includes('jpg') || imageType.includes('jpeg')) {
      image = await this.pdfDoc.embedJpg(imageBytes);
    } else {
      throw new Error('Unsupported image type. Only PNG and JPEG are supported.');
    }

    const imageDims = image.scale(1);
    const scaleX = width ? width / imageDims.width : 1;
    const scaleY = height ? height / imageDims.height : 1;
    const scale = Math.min(scaleX, scaleY);

    page.drawImage(image, {
      x,
      y,
      width: imageDims.width * scale,
      height: imageDims.height * scale,
    });
  }

  /**
   * Rotate a page
   * @param {number} pageIndex - Page index (0-based)
   * @param {number} angle - Rotation angle in degrees (90, 180, 270)
   */
  rotatePage(pageIndex, angle) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    if (![90, 180, 270].includes(angle)) {
      throw new Error('Rotation angle must be 90, 180, or 270 degrees.');
    }

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];
    page.setRotation({ type: 'degrees', angle });
  }

  /**
   * Get page dimensions
   * @param {number} pageIndex - Page index (0-based)
   * @returns {Object} - Page dimensions {width, height}
   */
  getPageDimensions(pageIndex) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];
    const { width, height } = page.getSize();
    return { width, height };
  }

  /**
   * Save the PDF as bytes
   * @returns {Promise<Uint8Array>} - PDF bytes
   */
  async savePDF() {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    try {
      const pdfBytes = await this.pdfDoc.save();
      return pdfBytes;
    } catch (error) {
      errorLogger.error(error, { operation: 'savePDF' });
      throw new Error(`Failed to save PDF: ${error.message}`);
    }
  }

  /**
   * Download the PDF
   * @param {string} filename - Filename for download (default: 'edited-document.pdf')
   */
  async downloadPDF(filename = 'edited-document.pdf') {
    try {
      const pdfBytes = await this.savePDF();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      errorLogger.error(error, { operation: 'downloadPDF', filename });
      throw new Error(`Failed to download PDF: ${error.message}`);
    }
  }

  /**
   * Reset the PDF to its original state
   */
  async reset() {
    if (this.originalBytes) {
      this.pdfDoc = await PDFDocument.load(this.originalBytes);
    }
  }

  /**
   * Create a new blank PDF
   * @param {Object} options - PDF options
   * @param {number} options.width - Page width (default: 612)
   * @param {number} options.height - Page height (default: 792)
   * @returns {PDFDocument} - New PDF document
   */
  async createBlankPDF(options = {}) {
    const { width = 612, height = 792 } = options;
    this.pdfDoc = await PDFDocument.create();
    this.addPage({ width, height });
    this.originalBytes = null;
    return this.pdfDoc;
  }

  /**
   * Extract text items from a specific page
   * @param {number} pageIndex - Page index (0-based)
   * @returns {Array} - Array of text items with positions
   */
  async getTextItems(pageIndex) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];
    const textContent = await page.getTextContent();
    
    return textContent.items.map((item, index) => ({
      id: index,
      text: item.str,
      x: item.transform[4],
      y: item.transform[5],
      width: item.width,
      height: item.height,
      fontSize: item.transform[0],
      fontName: item.fontName || 'Helvetica'
    }));
  }

  /**
   * Find text item at specific coordinates
   * @param {number} pageIndex - Page index (0-based)
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {Object|null} - Text item or null if not found
   */
  async findTextAtPosition(pageIndex, x, y) {
    const textItems = await this.getTextItems(pageIndex);
    
    return textItems.find(item => {
      return x >= item.x && 
             x <= item.x + item.width && 
             y >= item.y - item.height && 
             y <= item.y;
    });
  }

  /**
   * Replace text at specific position
   * @param {number} pageIndex - Page index (0-based)
   * @param {Object} textItem - Original text item
   * @param {string} newText - New text to replace with
   * @param {Object} options - Replacement options
   */
  async replaceText(pageIndex, textItem, newText, options = {}) {
    if (!this.pdfDoc) {
      throw new Error('No PDF loaded. Call loadPDF() first.');
    }

    const {
      fontSize = textItem.fontSize,
      font = 'Helvetica',
      color = rgb(0, 0, 0)
    } = options;

    const pages = this.pdfDoc.getPages();
    if (pageIndex < 0 || pageIndex >= pages.length) {
      throw new Error('Invalid page index.');
    }

    const page = pages[pageIndex];

    // Draw white rectangle to cover old text
    page.drawRectangle({
      x: textItem.x,
      y: textItem.y - textItem.height,
      width: textItem.width,
      height: textItem.height,
      color: rgb(1, 1, 1) // White background
    });

    // Load appropriate font
    let fontObj;
    switch (font.toLowerCase()) {
      case 'helvetica':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Helvetica);
        break;
      case 'helvetica-bold':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.HelveticaBold);
        break;
      case 'times':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.TimesRoman);
        break;
      case 'courier':
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Courier);
        break;
      default:
        fontObj = await this.pdfDoc.embedFont(StandardFonts.Helvetica);
    }

    // Draw new text
    page.drawText(newText, {
      x: textItem.x,
      y: textItem.y,
      size: fontSize,
      font: fontObj,
      color,
    });
  }

  /**
   * Get all text content from a page as a single string
   * @param {number} pageIndex - Page index (0-based)
   * @returns {string} - All text content from the page
   */
  async getPageText(pageIndex) {
    const textItems = await this.getTextItems(pageIndex);
    return textItems.map(item => item.text).join(' ');
  }
}

// Create and export a singleton instance
const pdfEditor = new PDFEditorService();
export default pdfEditor;
