/**
 * Loading Indicators
 * Handles loading states for buttons, forms, and pages
 * Only shows loading indicators when the connection is slow
 */
document.addEventListener('DOMContentLoaded', function() {
  // Check if we're on an admin page and disable loading if so
  const isAdminPage = window.location.pathname.includes('/admin/');
  if (isAdminPage) {
    // Don't show loading indicators on admin pages
    return;
  }
  // Create page loading overlay
  const pageLoadingOverlay = document.createElement('div');
  pageLoadingOverlay.className = 'page-loading';
  pageLoadingOverlay.innerHTML = '<div class="page-loading-spinner"></div>';
  document.body.appendChild(pageLoadingOverlay);

  // Network connection status
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  let isSlowConnection = false;

  // Check if connection is slow
  function checkConnectionSpeed() {
    if (connection) {
      // Check connection type
      const type = connection.type;
      const effectiveType = connection.effectiveType;

      // Consider slow if using 2G or slower
      isSlowConnection = (type === 'cellular' && effectiveType && ['slow-2g', '2g', '3g'].includes(effectiveType));

      // Also consider slow if downlink is less than 1 Mbps
      if (connection.downlink !== undefined && connection.downlink < 1) {
        isSlowConnection = true;
      }
    } else {
      // If Network Information API is not available, use a performance-based approach
      isSlowConnection = false;
    }

    return isSlowConnection;
  }

  // Initial check
  checkConnectionSpeed();

  // Update when connection changes
  if (connection) {
    connection.addEventListener('change', checkConnectionSpeed);
  }

  // Button loading state handler
  function handleButtonLoading() {
    // Add loading state to buttons in forms
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
      form.addEventListener('submit', function(e) {
        // Skip if the form has the no-loading attribute
        if (form.hasAttribute('data-no-loading')) {
          return;
        }

        // Get the submit button
        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');

        if (submitBtn) {
          // Store original text
          if (!submitBtn.hasAttribute('data-original-text')) {
            submitBtn.setAttribute('data-original-text', submitBtn.innerHTML);
          }

          // Disable the button immediately to prevent double submission
          submitBtn.disabled = true;

          // Use a delay to show loading state only if the request takes longer than expected
          // This prevents flickering for fast connections
          const loadingDelay = isSlowConnection ? 100 : 300; // Shorter delay for slow connections

          const loadingTimer = setTimeout(() => {
            // Add loading class to button
            submitBtn.classList.add('btn-loading');
            // Add loading class to form
            form.classList.add('form-loading');
          }, loadingDelay);

          // Store the timer on the form to clear it if needed
          form.loadingTimer = loadingTimer;
        }
      });
    });
  }

  // Page navigation loading
  function handlePageLoading() {
    // Show loading overlay on page navigation
    const links = document.querySelectorAll('a:not([target="_blank"]):not([download]):not([href^="#"]):not([href^="javascript:"]):not([data-no-loading])');

    links.forEach(link => {
      link.addEventListener('click', function(e) {
        // Skip if the link has the no-loading attribute
        if (link.hasAttribute('data-no-loading')) {
          return;
        }

        // Skip if the link is to the current page
        if (link.href === window.location.href) {
          return;
        }

        // Skip loading for admin pages
        if (link.href.includes('/admin/')) {
          // Add data-no-loading attribute to prevent loading overlay
          link.setAttribute('data-no-loading', 'true');
          return;
        }

        // Skip if the link is the theme toggle
        if (link.classList.contains('theme-toggle') || link.closest('.theme-toggle')) {
          e.preventDefault(); // Prevent default action
          return;
        }

        // Use a delay to show loading overlay only if navigation takes longer than expected
        // This prevents flickering for fast page loads
        const loadingDelay = isSlowConnection ? 100 : 800; // Longer delay for normal connections

        // Store the timer on window to be able to clear it
        window.navigationTimer = setTimeout(() => {
          pageLoadingOverlay.classList.add('active');
        }, loadingDelay);
      });
    });
  }

  // AJAX request loading indicator
  function handleAjaxLoading() {
    // Show loading overlay for AJAX requests
    const originalXHR = window.XMLHttpRequest;
    let activeRequests = 0;
    let ajaxLoadingTimer = null;

    // Override the XMLHttpRequest
    window.XMLHttpRequest = function() {
      const xhr = new originalXHR();

      // Track request start time
      let requestStartTime;

      // Count active requests
      xhr.addEventListener('loadstart', function() {
        activeRequests++;
        requestStartTime = Date.now();

        // Skip loading for admin pages
        const isAdminPage = window.location.pathname.includes('/admin/');
        if (isAdminPage) {
          return;
        }

        // Skip loading for theme toggle
        const isThemeToggle = document.activeElement &&
                             (document.activeElement.classList.contains('theme-toggle') ||
                              document.activeElement.closest('.theme-toggle'));
        if (isThemeToggle) {
          return;
        }

        // Clear any existing timer
        if (ajaxLoadingTimer) {
          clearTimeout(ajaxLoadingTimer);
        }

        // Use a delay to show loading overlay only if request takes longer than expected
        const loadingDelay = isSlowConnection ? 100 : 500; // Shorter delay for slow connections

        ajaxLoadingTimer = setTimeout(() => {
          if (activeRequests > 0) {
            pageLoadingOverlay.classList.add('active');
          }
        }, loadingDelay);
      });

      xhr.addEventListener('loadend', function() {
        activeRequests--;

        // Calculate request duration
        const requestDuration = Date.now() - requestStartTime;

        // If request was fast, clear the timer to prevent showing the loading overlay
        if (requestDuration < 300 && ajaxLoadingTimer) {
          clearTimeout(ajaxLoadingTimer);
        }

        if (activeRequests === 0) {
          // Clear any existing timer
          if (ajaxLoadingTimer) {
            clearTimeout(ajaxLoadingTimer);
            ajaxLoadingTimer = null;
          }

          pageLoadingOverlay.classList.remove('active');
        }
      });

      return xhr;
    };
  }

  // Initialize loading handlers
  handleButtonLoading();
  handlePageLoading();
  handleAjaxLoading();

  // Hide loading overlay when page is fully loaded
  window.addEventListener('load', function() {
    // Clear any pending navigation timer
    if (window.navigationTimer) {
      clearTimeout(window.navigationTimer);
      window.navigationTimer = null;
    }

    // Hide loading overlay
    pageLoadingOverlay.classList.remove('active');

    // Reset form buttons if page was loaded from back/forward cache
    document.querySelectorAll('.btn-loading').forEach(btn => {
      btn.classList.remove('btn-loading');
      btn.disabled = false;

      if (btn.hasAttribute('data-original-text')) {
        btn.innerHTML = btn.getAttribute('data-original-text');
      }
    });

    // Reset forms and clear any pending timers
    document.querySelectorAll('.form-loading').forEach(form => {
      form.classList.remove('form-loading');

      if (form.loadingTimer) {
        clearTimeout(form.loadingTimer);
        form.loadingTimer = null;
      }
    });

    // Add performance monitoring
    if (window.performance && window.performance.timing) {
      const timing = window.performance.timing;
      const pageLoadTime = timing.loadEventEnd - timing.navigationStart;

      // If page load was fast, update connection status
      if (pageLoadTime < 1000) {
        isSlowConnection = false;
      } else if (pageLoadTime > 3000) {
        isSlowConnection = true;
      }
    }
  });
});
