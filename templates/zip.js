// Small, dependency-free ZIP writer for the browser-based carousel export.
// PNG files are already compressed, so ZIP's STORE mode avoids extra CPU and memory.
(function attachInkbackZip(root) {
  'use strict';

  const crcTable = new Uint32Array(256);
  for (let tableIndex = 0; tableIndex < 256; tableIndex += 1) {
    let value = tableIndex;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
    }
    crcTable[tableIndex] = value >>> 0;
  }

  function crc32(bytes) {
    let value = 0xFFFFFFFF;
    for (const byte of bytes) value = crcTable[(value ^ byte) & 0xFF] ^ (value >>> 8);
    return (value ^ 0xFFFFFFFF) >>> 0;
  }

  function createStoredZip(files) {
    if (!Array.isArray(files) || files.length === 0) throw new Error('A ZIP needs at least one file.');
    if (files.length > 0xFFFF) throw new Error('This ZIP contains too many files.');

    const encoder = new TextEncoder();
    const localParts = [];
    const directoryParts = [];
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = ((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    let localOffset = 0;
    let directorySize = 0;

    for (const file of files) {
      if (!file || typeof file.name !== 'string' || !(file.data instanceof Uint8Array)) {
        throw new Error('Each ZIP entry needs a filename and Uint8Array data.');
      }
      const nameBytes = encoder.encode(file.name);
      if (nameBytes.length === 0 || nameBytes.length > 0xFFFF || file.data.length > 0xFFFFFFFF) {
        throw new Error('A ZIP filename or image is too large.');
      }
      const checksum = crc32(file.data);
      const localHeader = new Uint8Array(30);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034B50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, dosTime, true);
      localView.setUint16(12, dosDate, true);
      localView.setUint32(14, checksum, true);
      localView.setUint32(18, file.data.length, true);
      localView.setUint32(22, file.data.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localView.setUint16(28, 0, true);
      const entryOffset = localOffset;
      localParts.push(localHeader, nameBytes, file.data);
      localOffset += localHeader.length + nameBytes.length + file.data.length;

      const directoryHeader = new Uint8Array(46);
      const directoryView = new DataView(directoryHeader.buffer);
      directoryView.setUint32(0, 0x02014B50, true);
      directoryView.setUint16(4, 20, true);
      directoryView.setUint16(6, 20, true);
      directoryView.setUint16(8, 0x0800, true);
      directoryView.setUint16(10, 0, true);
      directoryView.setUint16(12, dosTime, true);
      directoryView.setUint16(14, dosDate, true);
      directoryView.setUint32(16, checksum, true);
      directoryView.setUint32(20, file.data.length, true);
      directoryView.setUint32(24, file.data.length, true);
      directoryView.setUint16(28, nameBytes.length, true);
      directoryView.setUint16(30, 0, true);
      directoryView.setUint16(32, 0, true);
      directoryView.setUint16(34, 0, true);
      directoryView.setUint16(36, 0, true);
      directoryView.setUint32(38, 0, true);
      directoryView.setUint32(42, entryOffset, true);
      directoryParts.push(directoryHeader, nameBytes);
      directorySize += directoryHeader.length + nameBytes.length;

      // This lightweight writer intentionally stays within classic ZIP limits (ZIP64 is not needed for small carousels).
      if (localOffset > 0xFFFFFFFF || directorySize > 0xFFFFFFFF) throw new Error('This carousel is too large for a standard ZIP file.');
    }

    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    endView.setUint32(0, 0x06054B50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, directorySize, true);
    endView.setUint32(16, localOffset, true);
    endView.setUint16(20, 0, true);

    return new Blob([...localParts, ...directoryParts, endRecord], { type: 'application/zip' });
  }

  root.InkbackZip = Object.freeze({ createStoredZip });
})(typeof window === 'undefined' ? globalThis : window);
