// Main JavaScript file

// Razorpay Payment Integration
function processPayment(orderId, amount, name, email, phone) {
  const options = {
    key: 'rzp_live_EcyCHFYkMgWCAM', // Razorpay Key ID
    amount: amount, // Amount in paise
    currency: 'INR',
    name: 'Rapira',
    description: 'Purchase from Rapira',
    image: '/logo.png', // Replace with your logo
    order_id: orderId,
    handler: function (response) {
      // Send payment verification to server
      verifyPayment(response, orderId);
    },
    prefill: {
      name: name,
      email: email,
      contact: phone
    },
    theme: {
      color: '#6a11cb'
    }
  };

  const rzp = new Razorpay(options);
  rzp.open();
}

// Verify payment with server
function verifyPayment(response, orderId) {
  fetch('/order/verify-payment', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_order_id: response.razorpay_order_id,
      razorpay_signature: response.razorpay_signature,
      orderId: orderId
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        window.location.href = `/order/success/${orderId}`;
      } else {
        alert('Payment verification failed. Please contact support.');
      }
    })
    .catch(err => {
      console.error('Error:', err);
      alert('An error occurred during payment verification.');
    });
}

// Handle checkout form submission
document.addEventListener('DOMContentLoaded', function () {
  const checkoutForm = document.getElementById('checkout-form');

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const formData = new FormData(checkoutForm);
      const paymentMethod = formData.get('paymentMethod');

      // Convert FormData to JSON
      const data = {};
      formData.forEach((value, key) => {
        data[key] = value;
      });

      // Send order data to server
      fetch('/order/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            if (data.paymentMethod === 'razorpay') {
              // Process Razorpay payment
              processPayment(
                data.razorpayOrderId,
                data.amount,
                data.name,
                data.email,
                data.phone
              );
            } else if (data.paymentMethod === 'cash') {
              // Redirect to success page for cash on delivery
              window.location.href = `/order/success/${data.orderId}`;
            }
          } else {
            alert(data.error || 'An error occurred. Please try again.');
          }
        })
        .catch(err => {
          console.error('Error:', err);
          alert('An error occurred. Please try again.');
        });
    });
  }

  // Quantity input controls
  const quantityInputs = document.querySelectorAll('.quantity-input');

  quantityInputs.forEach(input => {
    const minusBtn = input.previousElementSibling;
    const plusBtn = input.nextElementSibling;

    if (minusBtn && plusBtn) {
      minusBtn.addEventListener('click', () => {
        const currentValue = parseInt(input.value);
        if (currentValue > 1) {
          input.value = currentValue - 1;
        }
      });

      plusBtn.addEventListener('click', () => {
        const currentValue = parseInt(input.value);
        const max = parseInt(input.getAttribute('max') || 100);
        if (currentValue < max) {
          input.value = currentValue + 1;
        }
      });
    }
  });
});
