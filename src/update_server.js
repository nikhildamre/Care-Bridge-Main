// Script to append nurse routes to the main server file
// This would be run in Node.js to update the server file

const fs = require('fs');
const path = require('path');

const serverFilePath = '/supabase/functions/server/index.tsx';
const appendContent = `
// Initialize nurse-specific routes
console.log('🏥 Initializing nurse module routes...');
try {
  createNurseRoutes(app);
  console.log('✅ Nurse module routes initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize nurse routes:', error);
}

// Start the server
console.log('🚀 Starting CareBridge server...');
Deno.serve(app.fetch);
console.log('✅ CareBridge server started and listening for connections');
`;

// Read current content
const currentContent = fs.readFileSync(serverFilePath, 'utf8');

// Check if it already has the nurse routes initialization
if (!currentContent.includes('createNurseRoutes(app)')) {
  // Find the last meaningful line and add our content
  const lines = currentContent.split('\n');
  const lastLine = lines[lines.length - 1];
  
  // If the file doesn't end with server start, append our content
  if (!lastLine.includes('Deno.serve')) {
    fs.writeFileSync(serverFilePath, currentContent + appendContent);
    console.log('Added nurse routes to server file');
  }
}