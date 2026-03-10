/**
 * Admin Loading Indicators
 * Minimal loading indicators for admin pages
 */
document.addEventListener('DOMContentLoaded', function() {
  // Only handle button loading states in admin pages
  // No page loading overlays or AJAX loading indicators
  
  // Button loading state handler
  function handleButtonLoading() {
    // Add loading state to buttons in forms
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
      // Skip if the form has the no-loading attribute
      if (form.hasAttribute('data-no-loading')) {
        return;
      }
      
      form.addEventListener('submit', function(e) {
        // Get the submit button
        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        
        if (submitBtn) {
          // Store original text
          if (!submitBtn.hasAttribute('data-original-text')) {
            submitBtn.setAttribute('data-original-text', submitBtn.innerHTML);
          }
          
          // Disable the button immediately to prevent double submission
          submitBtn.disabled = true;
          
          // Add loading class to button after a very short delay
          setTimeout(() => {
            submitBtn.classList.add('btn-loading');
          }, 50);
        }
      });
    });
  }
  
  // Initialize button loading
  handleButtonLoading();
  
  // Reset form buttons if page was loaded from back/forward cache
  window.addEventListener('load', function() {
    document.querySelectorAll('.btn-loading').forEach(btn => {
      btn.classList.remove('btn-loading');
      btn.disabled = false;
      
      if (btn.hasAttribute('data-original-text')) {
        btn.innerHTML = btn.getAttribute('data-original-text');
      }
    });
  });
});
