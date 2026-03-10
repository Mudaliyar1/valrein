// Admin Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Add admin-page class to body to disable loading animations
  document.body.classList.add('admin-page');
  // Elements
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarClose = document.getElementById('sidebarClose');
  const sidebar = document.getElementById('adminSidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  // Initialize mobile sidebar
  function initMobileSidebar() {
    console.log('Initializing mobile sidebar');
    // Only remove the mobile sidebar, not the desktop one
    const existingSidebar = document.getElementById('adminSidebar');
    const existingOverlay = document.getElementById('sidebarOverlay');

    if (existingSidebar && existingSidebar.classList.contains('d-md-none')) {
      existingSidebar.parentNode.removeChild(existingSidebar);
    }

    if (existingOverlay) {
      existingOverlay.parentNode.removeChild(existingOverlay);
    }

    // Always create mobile sidebar elements
    // If we're on an admin page, create the sidebar
    if (document.querySelector('.admin-content')) {
      console.log('Creating sidebar container');
      // Create sidebar container
      const sidebarContainer = document.createElement('div');
      sidebarContainer.className = 'sidebar d-md-none';
      sidebarContainer.id = 'adminSidebar';
      sidebarContainer.style.display = 'block'; // Ensure it's displayed

      // Clone sidebar content from desktop version if available
      const desktopSidebar = document.getElementById('desktopSidebar');
      if (desktopSidebar) {
        sidebarContainer.innerHTML = desktopSidebar.innerHTML;
      } else {
        // If desktop sidebar not found, include admin-sidebar content directly
        sidebarContainer.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-4 px-3">
            <h4 class="mb-0">Admin Dashboard</h4>
            <button class="btn d-md-none" id="sidebarClose">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <ul class="nav flex-column">
            <li class="nav-item">
              <a class="nav-link" href="/admin/dashboard">
                <i class="fas fa-tachometer-alt"></i> Dashboard
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/products">
                <i class="fas fa-box"></i> Products
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/categories">
                <i class="fas fa-tags"></i> Categories
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/orders">
                <i class="fas fa-shopping-bag"></i> Orders
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/users">
                <i class="fas fa-users"></i> Users
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/deleted-users">
                <i class="fas fa-user-times"></i> Deleted Users
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/contacts">
                <i class="fas fa-envelope"></i> Messages
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/admin/payments">
                <i class="fas fa-credit-card"></i> Payments
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/">
                <i class="fas fa-home"></i> Back to Site
              </a>
            </li>
          </ul>
        `;
      }

      // Add close button if it doesn't exist
      if (!sidebarContainer.querySelector('#sidebarClose')) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn position-absolute top-0 end-0 m-2 text-white';
        closeBtn.id = 'sidebarClose';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        sidebarContainer.prepend(closeBtn);
      }

      document.body.appendChild(sidebarContainer);
    }

    // Create overlay if it doesn't exist
    if (!document.getElementById('sidebarOverlay') && document.querySelector('.admin-content')) {
      console.log('Creating sidebar overlay');
      const overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay d-md-none';
      overlay.id = 'sidebarOverlay';
      document.body.appendChild(overlay);
    }
  }

  // Call initialization
  initMobileSidebar();

  // Re-initialize elements after creating them if needed
  const sidebarElement = sidebar || document.getElementById('adminSidebar');
  const overlayElement = sidebarOverlay || document.getElementById('sidebarOverlay');
  const closeButton = sidebarClose || document.getElementById('sidebarClose');

  // Toggle sidebar on mobile
  function setupSidebarToggle() {
    console.log('Setting up sidebar toggle');
    // Get the toggle button again in case it was just added to the DOM
    const toggleBtn = document.getElementById('sidebarToggle');
    if (toggleBtn) {
      console.log('Found toggle button, adding click listener');
      // Remove existing listeners to prevent duplicates
      const newToggleBtn = toggleBtn.cloneNode(true);
      toggleBtn.parentNode.replaceChild(newToggleBtn, toggleBtn);

      // Add click listener
      newToggleBtn.addEventListener('click', function() {
        console.log('Toggle button clicked');
        // Get the sidebar element again in case it was just added to the DOM
        const sidebarEl = document.getElementById('adminSidebar');
        const overlayEl = document.getElementById('sidebarOverlay');

        // If sidebar doesn't exist, create it
        if (!sidebarEl) {
          console.log('Sidebar not found, initializing');
          initMobileSidebar();
          // Get the newly created sidebar
          const newSidebarEl = document.getElementById('adminSidebar');
          const newOverlayEl = document.getElementById('sidebarOverlay');

          if (newSidebarEl) {
            console.log('Showing newly created sidebar');
            newSidebarEl.classList.add('show');
            if (newOverlayEl) newOverlayEl.classList.add('show');
            document.body.style.overflow = 'hidden'; // Prevent scrolling when sidebar is open

            // Setup close button for the new sidebar
            setupCloseButton();
            setupOverlayClick();
          }
        } else {
          // Toggle sidebar visibility
          if (sidebarEl.classList.contains('show')) {
            console.log('Hiding sidebar');
            sidebarEl.classList.remove('show');
            if (overlayEl) overlayEl.classList.remove('show');
            document.body.style.overflow = ''; // Restore scrolling
          } else {
            console.log('Showing sidebar');
            sidebarEl.classList.add('show');
            if (overlayEl) overlayEl.classList.add('show');
            document.body.style.overflow = 'hidden'; // Prevent scrolling when sidebar is open
          }
        }
      });
    } else {
      console.log('Toggle button not found');
    }
  }

  // Call setup function
  setupSidebarToggle();

  // Close sidebar
  function setupCloseButton() {
    console.log('Setting up close button');
    // Get the close button again in case it was just added to the DOM
    const closeBtn = document.getElementById('sidebarClose');
    if (closeBtn) {
      console.log('Found close button, adding click listener');
      // Remove existing listeners to prevent duplicates
      const newCloseBtn = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);

      // Add click listener
      newCloseBtn.addEventListener('click', function() {
        console.log('Close button clicked');
        // Get the sidebar element again in case it was just added to the DOM
        const sidebarEl = document.getElementById('adminSidebar');
        const overlayEl = document.getElementById('sidebarOverlay');

        if (sidebarEl) {
          console.log('Hiding sidebar');
          sidebarEl.classList.remove('show');
          if (overlayEl) overlayEl.classList.remove('show');
          document.body.style.overflow = ''; // Restore scrolling
        }
      });
    }
  }

  // Call setup function
  setupCloseButton();

  // Close sidebar when clicking on overlay
  function setupOverlayClick() {
    console.log('Setting up overlay click');
    // Get the overlay again in case it was just added to the DOM
    const overlayEl = document.getElementById('sidebarOverlay');
    if (overlayEl) {
      console.log('Found overlay, adding click listener');
      // Remove existing listeners to prevent duplicates
      const newOverlayEl = overlayEl.cloneNode(true);
      overlayEl.parentNode.replaceChild(newOverlayEl, overlayEl);

      // Add click listener
      newOverlayEl.addEventListener('click', function() {
        console.log('Overlay clicked');
        // Get the sidebar element again in case it was just added to the DOM
        const sidebarEl = document.getElementById('adminSidebar');

        if (sidebarEl) {
          console.log('Hiding sidebar from overlay click');
          sidebarEl.classList.remove('show');
          newOverlayEl.classList.remove('show');
          document.body.style.overflow = ''; // Restore scrolling
        }
      });
    }
  }

  // Call setup function
  setupOverlayClick();

  // Close sidebar when window is resized to desktop size
  window.addEventListener('resize', function() {
    // Get the sidebar element again in case it was just added to the DOM
    const sidebarEl = document.getElementById('adminSidebar');
    const overlayEl = document.getElementById('sidebarOverlay');

    if (window.innerWidth >= 768 && sidebarEl && sidebarEl.classList.contains('show')) {
      sidebarEl.classList.remove('show');
      if (overlayEl) overlayEl.classList.remove('show');
      document.body.style.overflow = ''; // Restore scrolling
    }

    // Re-initialize mobile sidebar if needed
    initMobileSidebar();
    setupSidebarToggle();
    setupCloseButton();
    setupOverlayClick();
  });

  // Function to reinitialize everything
  function reinitializeAdminSidebar() {
    console.log('Reinitializing admin sidebar');
    initMobileSidebar();
    setupSidebarToggle();
    setupCloseButton();
    setupOverlayClick();
    setupSidebarLinkListeners();
  }

  // Call reinitialize after a short delay to ensure all elements are loaded
  setTimeout(reinitializeAdminSidebar, 500);

  // Close sidebar when clicking on a link (for mobile)
  function setupSidebarLinkListeners() {
    const sidebarLinks = document.querySelectorAll('.sidebar .nav-link');
    sidebarLinks.forEach(function(link) {
      // Remove existing listeners to prevent duplicates
      const newLink = link.cloneNode(true);
      link.parentNode.replaceChild(newLink, link);

      newLink.addEventListener('click', function() {
        if (window.innerWidth < 768 && sidebarElement && sidebarElement.classList.contains('show')) {
          sidebarElement.classList.remove('show');
          if (overlayElement) overlayElement.classList.remove('show');
          document.body.style.overflow = ''; // Restore scrolling
        }
      });
    });
  }

  // Setup link listeners
  setupSidebarLinkListeners();

  // Add responsive table handling
  const tables = document.querySelectorAll('.admin-content table');
  tables.forEach(function(table) {
    if (!table.parentElement.classList.contains('table-responsive')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-responsive';
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }
  });
});
