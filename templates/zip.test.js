// Run from the project folder with: node templates/zip.test.js
const assert = require('node:assert/strict');
require('./zip.js');

function crc32(bytes) {
  let value = 0xFFFFFFFF;
  for (const byte of bytes) {
    value ^= byte;
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
  }
  return (value ^ 0xFFFFFFFF) >>> 0;
}

async function run() {
  const encoder = new TextEncoder();
  const expectedFiles = [
    { name: 'inkback-slide-01.png', data: encoder.encode('first image bytes') },
    { name: 'inkback-slide-02.png', data: encoder.encode('second image bytes') }
  ];
  const blob = globalThis.InkbackZip.createStoredZip(expectedFiles);
  const archive = Buffer.from(await blob.arrayBuffer());
  const endSignature = Buffer.from([0x50, 0x4B, 0x05, 0x06]);
  const endOffset = archive.lastIndexOf(endSignature);
  assert.notEqual(endOffset, -1, 'ZIP end record should be present');
  assert.equal(archive.readUInt16LE(endOffset + 10), expectedFiles.length, 'ZIP should list both slides');

  const centralOffset = archive.readUInt32LE(endOffset + 16);
  let cursor = centralOffset;
  for (const expected of expectedFiles) {
    assert.equal(archive.readUInt32LE(cursor), 0x02014B50, 'central directory entry signature');
    const checksum = archive.readUInt32LE(cursor + 16);
    const compressedSize = archive.readUInt32LE(cursor + 20);
    const uncompressedSize = archive.readUInt32LE(cursor + 24);
    const nameLength = archive.readUInt16LE(cursor + 28);
    const extraLength = archive.readUInt16LE(cursor + 30);
    const commentLength = archive.readUInt16LE(cursor + 32);
    const localOffset = archive.readUInt32LE(cursor + 42);
    const name = archive.toString('utf8', cursor + 46, cursor + 46 + nameLength);
    assert.equal(name, expected.name);
    assert.equal(compressedSize, expected.data.length, 'stored entries should keep their byte length');
    assert.equal(uncompressedSize, expected.data.length);

    assert.equal(archive.readUInt32LE(localOffset), 0x04034B50, 'local file header signature');
    assert.equal(checksum, crc32(expected.data), 'CRC-32 should match the slide payload');
    const localNameLength = archive.readUInt16LE(localOffset + 26);
    const localExtraLength = archive.readUInt16LE(localOffset + 28);
    const payloadStart = localOffset + 30 + localNameLength + localExtraLength;
    const payload = archive.subarray(payloadStart, payloadStart + uncompressedSize);
    assert.deepEqual(payload, Buffer.from(expected.data));
    cursor += 46 + nameLength + extraLength + commentLength;
  }

  assert.throws(() => globalThis.InkbackZip.createStoredZip([]), /at least one file/);
  console.log('ZIP writer checks passed: filenames, payloads, entry count, and CRC-32.');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
