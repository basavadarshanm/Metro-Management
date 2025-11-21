// ===== METRO MANAGEMENT - CLIENT-SIDE ENHANCEMENTS =====

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
  initFormValidation();
  initDynamicFare();
});

// ===== FORM VALIDATION =====
function initFormValidation() {
  const forms = document.querySelectorAll('form');
  
  forms.forEach(form => {
    const inputs = form.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
      input.addEventListener('blur', function() {
        validateField(input);
      });
      
      input.addEventListener('input', function() {
        if (input.classList.contains('invalid')) {
          validateField(input);
        }
      });
    });
    
    form.addEventListener('submit', function(e) {
      let isValid = true;
      
      inputs.forEach(input => {
        if (!validateField(input)) {
          isValid = false;
        }
      });
      
      if (!isValid) {
        e.preventDefault();
      }
    });
  });
}

function validateField(field) {
  const value = field.value.trim();
  let isValid = true;
  let errorMsg = '';
  
  removeFieldError(field);
  
  if (field.hasAttribute('required') && !value) {
    isValid = false;
    errorMsg = 'This field is required';
  } else if (field.name === 'mobile' && value) {
    if (!/^[0-9]{10}$/.test(value)) {
      isValid = false;
      errorMsg = 'Please enter a valid 10-digit mobile number';
    }
  } else if (field.type === 'email' && value) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      isValid = false;
      errorMsg = 'Please enter a valid email address';
    }
  } else if (field.name === 'amount' && value) {
    if (isNaN(value) || parseFloat(value) <= 0) {
      isValid = false;
      errorMsg = 'Please enter a valid amount';
    }
  }
  
  if (!isValid) {
    field.classList.add('invalid');
    showFieldError(field, errorMsg);
  } else {
    field.classList.remove('invalid');
    field.classList.add('valid');
  }
  
  return isValid;
}

function showFieldError(field, message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'field-error';
  errorDiv.textContent = message;
  errorDiv.style.cssText = 'color: #fca5a5; font-size: 13px; margin-top: 4px;';
  
  field.parentElement.appendChild(errorDiv);
  field.style.borderColor = '#ef4444';
}

function removeFieldError(field) {
  const error = field.parentElement.querySelector('.field-error');
  if (error) error.remove();
  field.style.borderColor = '';
}

// ===== DYNAMIC FARE CALCULATION =====
function initDynamicFare() {
  const startStation = document.querySelector('select[name="start_station"]');
  const endStation = document.querySelector('select[name="end_station"]');
  
  if (startStation && endStation) {
    const fareDisplay = document.createElement('div');
    fareDisplay.className = 'fare-display';
    fareDisplay.style.cssText = `
      margin-top: 16px;
      padding: 16px;
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.3);
      border-radius: 8px;
      font-size: 18px;
      font-weight: 600;
      color: #22d3ee;
      text-align: center;
      opacity: 0;
    `;
    
    const form = startStation.closest('form');
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton && submitButton.parentElement) {
      submitButton.parentElement.insertBefore(fareDisplay, submitButton);
    }
    
    function calculateAndDisplayFare() {
      const startIdx = startStation.selectedIndex;
      const endIdx = endStation.selectedIndex;
      
      if (startIdx > 0 && endIdx > 0 && startIdx !== endIdx) {
        const distance = Math.abs(startIdx - endIdx);
        const numStations = distance + 1;
        let fare = 0;
        
        if (numStations <= 3) {
          fare = numStations * 10;
        } else {
          fare = numStations * 8;
        }
        
        fareDisplay.innerHTML = `
          <div style="font-size: 14px; font-weight: 400; color: #94a3b8; margin-bottom: 4px;">Estimated Fare</div>
          <div style="font-size: 24px;">₹${fare}</div>
          <div style="font-size: 13px; font-weight: 400; color: #94a3b8; margin-top: 4px;">${numStations} station${numStations > 1 ? 's' : ''}</div>
        `;
        fareDisplay.style.opacity = '1';
      } else {
        fareDisplay.style.opacity = '0';
      }
    }
    
    startStation.addEventListener('change', calculateAndDisplayFare);
    endStation.addEventListener('change', calculateAndDisplayFare);
  }
}

// Add CSS for validation states
if (!document.getElementById('validation-style')) {
  const style = document.createElement('style');
  style.id = 'validation-style';
  style.textContent = `
    .invalid {
      border-color: #ef4444 !important;
    }
    .valid {
      border-color: #10b981 !important;
    }
    .fare-display {
      transition: opacity 0.3s;
    }
  `;
  document.head.appendChild(style);
}
