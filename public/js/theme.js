// Theme Toggle Functionality

// Immediately apply theme before page loads to prevent flicker
(function() {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem('theme');

  // Apply saved theme or default to light
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark-theme');
    document.body.classList.add('dark-mode');
  }
})();

document.addEventListener('DOMContentLoaded', function() {
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleMobile = document.querySelector('.theme-toggle-mobile');
  const body = document.body;
  const html = document.documentElement;

  // Add data-no-loading attribute to theme toggles to prevent loading overlay
  if (themeToggle) {
    themeToggle.setAttribute('data-no-loading', 'true');
  }

  if (themeToggleMobile) {
    themeToggleMobile.setAttribute('data-no-loading', 'true');
  }

  // Find all theme toggle elements and add data-no-loading attribute
  document.querySelectorAll('.theme-toggle').forEach(toggle => {
    toggle.setAttribute('data-no-loading', 'true');
  });

  // Check for saved theme preference
  const savedTheme = localStorage.getItem('theme');

  // Apply saved theme or default to light
  if (savedTheme === 'dark') {
    body.classList.add('dark-mode');
  }

  // Remove preload class after everything is loaded - use requestAnimationFrame for better performance
  requestAnimationFrame(() => {
    html.classList.remove('theme-preload');
  });

  // Function to toggle theme
  function toggleTheme() {
    // Toggle dark mode class
    body.classList.toggle('dark-mode');

    // Save preference to localStorage
    if (body.classList.contains('dark-mode')) {
      localStorage.setItem('theme', 'dark');
    } else {
      localStorage.setItem('theme', 'light');
    }

    // Dispatch a custom event for other scripts to listen for
    const themeChangeEvent = new CustomEvent('themeChanged', {
      detail: { isDark: body.classList.contains('dark-mode') }
    });
    document.dispatchEvent(themeChangeEvent);
  }

  // Toggle theme when desktop button is clicked
  if (themeToggle) {
    themeToggle.addEventListener('click', function(e) {
      e.preventDefault(); // Prevent default action
      e.stopPropagation(); // Stop event propagation
      console.log('Theme toggle clicked');
      toggleTheme();
    });
  }

  // Toggle theme when mobile button is clicked
  if (themeToggleMobile) {
    themeToggleMobile.addEventListener('click', function(e) {
      e.preventDefault(); // Prevent default action
      e.stopPropagation(); // Stop event propagation
      console.log('Mobile theme toggle clicked');
      toggleTheme();
    });
  }

  // Add click event to all theme toggle elements
  document.querySelectorAll('.theme-toggle').forEach(toggle => {
    if (toggle !== themeToggle && toggle !== themeToggleMobile) {
      toggle.addEventListener('click', function(e) {
        e.preventDefault(); // Prevent default action
        e.stopPropagation(); // Stop event propagation
        console.log('Other theme toggle clicked');
        toggleTheme();
      });
    }
  });
});
