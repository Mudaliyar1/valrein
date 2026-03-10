const fs = require('fs');
const path = require('path');

// Path to admin views
const adminViewsPath = path.join(__dirname, 'views', 'admin');

// Old layout pattern to replace
const oldLayoutPattern = `<div class="container-fluid">
  <div class="row">
    <div class="col-md-3 col-lg-2 p-0">
      <%- include('../partials/admin-sidebar') %>
    </div>
    <div class="col-md-9 col-lg-10 admin-content">`;

// New responsive layout
const newLayoutPattern = `<div class="container-fluid">
  <!-- Mobile Navbar -->
  <div class="d-md-none bg-gradient-primary text-white p-3 mb-3">
    <div class="d-flex justify-content-between align-items-center">
      <h4 class="mb-0">Admin Dashboard</h4>
      <button class="btn text-white" id="sidebarToggle">
        <i class="fas fa-bars"></i>
      </button>
    </div>
  </div>

  <div class="row">
    <!-- Sidebar -->
    <div class="col-md-3 col-lg-2 p-0 d-none d-md-block sidebar-container">
      <%- include('../partials/admin-sidebar') %>
    </div>
    
    <!-- Overlay for mobile -->
    <div class="sidebar-overlay d-md-none" id="sidebarOverlay"></div>
    
    <!-- Main Content -->
    <div class="col-md-9 col-lg-10 admin-content">`;

// Get all admin EJS files
const adminFiles = fs.readdirSync(adminViewsPath).filter(file => file.endsWith('.ejs'));

// Update each file
adminFiles.forEach(file => {
  const filePath = path.join(adminViewsPath, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Skip files that have already been updated
  if (content.includes('sidebar-overlay')) {
    console.log(`Skipping ${file} - already updated`);
    return;
  }
  
  // Replace the old layout with the new responsive layout
  const updatedContent = content.replace(oldLayoutPattern, newLayoutPattern);
  
  // Write the updated content back to the file
  fs.writeFileSync(filePath, updatedContent, 'utf8');
  
  console.log(`Updated ${file}`);
});

console.log('All admin pages have been updated with responsive layout!');
