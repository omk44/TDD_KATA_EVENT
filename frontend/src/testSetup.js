import '@testing-library/jest-dom/vitest';

// Polyfill native HTMLDialogElement methods for jsdom test environment
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(returnValue = '') {
    this.removeAttribute('open');
    this.returnValue = returnValue;
    this.dispatchEvent(new Event('close'));
  };
}
