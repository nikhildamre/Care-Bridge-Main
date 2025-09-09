// This file contains the integration code to be added to the main server file

// Add after all existing routes but before server start:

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