/**
 * Flash Messages Auto-Dismiss
 * Automatically dismisses flash messages after a specified timeout
 */
document.addEventListener('DOMContentLoaded', function() {
  // Global function to add flash messages programmatically
  window.showFlashMessage = function(message, type = 'info') {
    const container = document.getElementById('flash-messages-container');
    if (!container) return;

    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} custom-alert`;
    alert.innerHTML = message;

    // Add to container
    container.appendChild(alert);

    // The MutationObserver will handle the rest
  };
  // Function to handle flash messages
  function handleFlashMessages() {
    // Get all flash message alerts
    const flashMessages = document.querySelectorAll('.custom-alert');

    if (flashMessages.length === 0) return;

    console.log('Found', flashMessages.length, 'flash messages');

    // Set timeout duration in milliseconds (5 seconds)
    const timeout = 5000;

    // Auto-dismiss each flash message
    flashMessages.forEach(function(alert) {
      // Add close button
      const closeButton = document.createElement('button');
      closeButton.type = 'button';
      closeButton.className = 'btn-close';
      closeButton.setAttribute('aria-label', 'Close');
      alert.appendChild(closeButton);

      // Create progress bar for visual feedback
      const progressBar = document.createElement('div');
      progressBar.className = 'alert-progress';
      alert.appendChild(progressBar);

      // Make sure the alert is visible
      alert.style.display = 'block';
      alert.style.opacity = '1';

      // Animate progress bar
      setTimeout(() => {
        progressBar.style.width = '0%';
        progressBar.style.transition = `width ${timeout}ms linear`;
      }, 50);

      // Set a timeout to remove the alert
      const dismissTimer = setTimeout(function() {
        dismissAlert(alert);
      }, timeout);

      // Store the timer on the alert
      alert.dismissTimer = dismissTimer;

      // Allow manual dismissal by clicking the close button
      closeButton.addEventListener('click', function(e) {
        e.stopPropagation(); // Prevent event from bubbling to the alert
        clearTimeout(alert.dismissTimer);
        dismissAlert(alert);
      });
    });
  }

  // Function to dismiss an alert
  function dismissAlert(alert) {
    // Add fade-out animation
    alert.style.opacity = '0';

    // Remove the alert after animation completes
    setTimeout(function() {
      if (alert.parentNode) {
        alert.parentNode.removeChild(alert);
      }
    }, 300); // Fade animation duration
  }

  // Initial handling of flash messages
  handleFlashMessages();

  // Create a MutationObserver to watch for new flash messages
  const flashContainer = document.getElementById('flash-messages-container');

  if (flashContainer) {
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          // New nodes were added, check if they are flash messages
          handleFlashMessages();
        }
      });
    });

    // Start observing the container for changes
    observer.observe(flashContainer, { childList: true });
  }
});
