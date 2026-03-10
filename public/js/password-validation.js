/**
 * Password Validation
 * Provides live validation for password requirements
 */
document.addEventListener('DOMContentLoaded', function() {
  // Initialize password validation for any form with password-validation class
  initPasswordValidation();
});

function initPasswordValidation() {
  const passwordForms = document.querySelectorAll('.password-validation');

  passwordForms.forEach(form => {
    const passwordInput = form.querySelector('input[name="password"]');
    const confirmInput = form.querySelector('input[name="password2"], input[name="confirmPassword"]');
    const submitButton = form.querySelector('button[type="submit"]');

    if (!passwordInput) return;

    // Create password validation container if it doesn't exist
    let validationContainer = form.querySelector('.password-validation-container');
    if (!validationContainer) {
      validationContainer = document.createElement('div');
      validationContainer.className = 'password-validation-container mt-2';

      // Insert after the small text description
      const smallText = passwordInput.parentNode.parentNode.querySelector('small');
      if (smallText) {
        smallText.after(validationContainer);
      } else {
        // Fallback: insert after the input group
        const inputGroup = passwordInput.closest('.input-group');
        if (inputGroup) {
          inputGroup.after(validationContainer);
        } else {
          // Last resort: insert after the input itself
          passwordInput.after(validationContainer);
        }
      }

      // Add validation criteria
      validationContainer.innerHTML = `
        <div class="validation-item" data-requirement="length">
          <i class="fas fa-times-circle text-danger"></i>
          <i class="fas fa-check-circle text-success d-none"></i>
          <span>At least 8 characters</span>
        </div>
        <div class="validation-item" data-requirement="uppercase">
          <i class="fas fa-times-circle text-danger"></i>
          <i class="fas fa-check-circle text-success d-none"></i>
          <span>At least one uppercase letter</span>
        </div>
        <div class="validation-item" data-requirement="number">
          <i class="fas fa-times-circle text-danger"></i>
          <i class="fas fa-check-circle text-success d-none"></i>
          <span>At least one number</span>
        </div>
        <div class="validation-item" data-requirement="symbol">
          <i class="fas fa-times-circle text-danger"></i>
          <i class="fas fa-check-circle text-success d-none"></i>
          <span>At least one special character</span>
        </div>
      `;
    }

    // Create confirm password validation container if it doesn't exist
    if (confirmInput) {
      let confirmValidationContainer = form.querySelector('.confirm-validation-container');
      if (!confirmValidationContainer) {
        confirmValidationContainer = document.createElement('div');
        confirmValidationContainer.className = 'password-validation-container confirm-validation-container mt-2';

        // Insert after the confirm password input group
        const confirmInputGroup = confirmInput.closest('.input-group');
        if (confirmInputGroup) {
          confirmInputGroup.after(confirmValidationContainer);
        } else {
          // Fallback: insert after the input itself
          confirmInput.after(confirmValidationContainer);
        }

        // Add match criteria
        confirmValidationContainer.innerHTML = `
          <div class="validation-item" data-requirement="match">
            <i class="fas fa-times-circle text-danger"></i>
            <i class="fas fa-check-circle text-success d-none"></i>
            <span>Passwords match</span>
          </div>
        `;
      }
    }

    // Validate password on input
    passwordInput.addEventListener('input', function() {
      validatePassword(passwordInput.value, confirmInput ? confirmInput.value : null, validationContainer);
      updateSubmitButton(validationContainer, submitButton);
    });

    // Validate confirm password on input
    if (confirmInput) {
      confirmInput.addEventListener('input', function() {
        validatePassword(passwordInput.value, confirmInput.value, validationContainer);
        updateSubmitButton(validationContainer, submitButton);
      });
    }
  });
}

function validatePassword(password, confirmPassword, container) {
  // Length validation
  const lengthValid = password.length >= 8;
  updateValidationItem(container, 'length', lengthValid);

  // Uppercase validation
  const uppercaseValid = /[A-Z]/.test(password);
  updateValidationItem(container, 'uppercase', uppercaseValid);

  // Number validation
  const numberValid = /[0-9]/.test(password);
  updateValidationItem(container, 'number', numberValid);

  // Symbol validation
  const symbolValid = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  updateValidationItem(container, 'symbol', symbolValid);

  // Match validation
  if (confirmPassword !== null) {
    const matchValid = password === confirmPassword && password !== '';
    // Find the confirm validation container
    const confirmContainer = document.querySelector('.confirm-validation-container');
    if (confirmContainer) {
      updateValidationItem(confirmContainer, 'match', matchValid);
    } else {
      // Fallback to the main container if confirm container doesn't exist
      updateValidationItem(container, 'match', matchValid);
    }
  }
}

function updateValidationItem(container, requirement, isValid) {
  const item = container.querySelector(`[data-requirement="${requirement}"]`);
  if (!item) return;

  const failIcon = item.querySelector('.fa-times-circle');
  const passIcon = item.querySelector('.fa-check-circle');

  if (isValid) {
    failIcon.classList.add('d-none');
    passIcon.classList.remove('d-none');
    item.classList.add('valid');
    item.classList.remove('invalid');
  } else {
    failIcon.classList.remove('d-none');
    passIcon.classList.add('d-none');
    item.classList.remove('valid');
    item.classList.add('invalid');
  }
}

function updateSubmitButton(container, button) {
  if (!button) return;

  // Check main password validation container
  const mainValid = Array.from(container.querySelectorAll('.validation-item')).every(item =>
    item.classList.contains('valid')
  );

  // Check confirm password validation container if it exists
  const confirmContainer = document.querySelector('.confirm-validation-container');
  let confirmValid = true;
  if (confirmContainer) {
    confirmValid = Array.from(confirmContainer.querySelectorAll('.validation-item')).every(item =>
      item.classList.contains('valid')
    );
  }

  // Check terms checkbox if it exists
  let termsValid = true;
  const termsCheck = document.getElementById('termsCheck');
  if (termsCheck) {
    termsValid = termsCheck.checked;
  }

  // Only enable button if all validations pass
  button.disabled = !(mainValid && confirmValid && termsValid);
}

// Function to check if a password meets all requirements
function isPasswordValid(password) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  );
}
