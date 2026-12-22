// script to benchmark parsers
const path = require('path');
const fs = require('fs');
const ParserFactory = require('./server/src/modules/document-processing/parser.factory.js').default;

const mimeMap = {
  '.csv': 'text/csv',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.txt': 'text/plain'
};

function getInfo(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
    originalFileName: path.basename(filePath),
    mimeType: mimeMap[ext] || 'application/octet-stream',
    fileExtension: ext,
    storagePath: filePath
  };
}

async function measure(filePath) {
  const doc = getInfo(filePath);
  const parser = ParserFactory.getParser(doc.mimeType, doc.fileExtension);
  if (!parser) return {file: doc.originalFileName, error: 'no parser'};
  const start = Date.now();
  await parser.parse(doc.storagePath);
  return {file: doc.originalFileName, ms: Date.now() - start};
}

(async () => {
  const testDir = path.resolve('C:/Users/DELL/Desktop/SupplyMind_AI_version8/test files');
  const files = fs.readdirSync(testDir).filter(f => !f.startsWith('.'));
  const results = [];
  for (const f of files) {
    results.push(await measure(path.join(testDir, f)));
  }
  console.log('Performance results (ms):');
  console.table(results);
})();
