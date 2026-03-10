/**
 * Admin Theme Handler
 * Prevents theme flicker in admin dashboard
 */

// Immediately apply theme before page loads to prevent flicker
(function() {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem('theme');

  // Apply saved theme or default to light
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark-theme');
    document.body.classList.add('dark-mode');

    // Apply dark mode to admin-specific elements
    document.documentElement.classList.add('admin-dark-theme');
  }
})();

// Add specific styles for admin dark theme
document.addEventListener('DOMContentLoaded', function() {
  // Function to update admin-specific elements when theme changes
  function updateAdminTheme(isDark) {
    const adminElements = document.querySelectorAll('.admin-card, .sidebar, .admin-header');

    if (isDark) {
      document.documentElement.classList.add('admin-dark-theme');
      adminElements.forEach(el => {
        el.classList.add('dark-theme');
      });
    } else {
      document.documentElement.classList.remove('admin-dark-theme');
      adminElements.forEach(el => {
        el.classList.remove('dark-theme');
      });
    }
  }

  // Initial update based on current theme
  updateAdminTheme(document.body.classList.contains('dark-mode'));

  // Listen for theme changes - use a custom event for better performance
  document.addEventListener('themeChanged', function(e) {
    // Update admin theme based on the event data
    updateAdminTheme(e.detail.isDark);
  });

  // Remove preload class to enable transitions after page load
  // Use requestAnimationFrame for better performance
  requestAnimationFrame(function() {
    document.documentElement.classList.remove('theme-preload');
  });
});
