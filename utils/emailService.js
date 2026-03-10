const SibApiV3Sdk = require('sib-api-v3-sdk');

// Initialize Brevo API client
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

// Create API instances
const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

// Send OTP email
const sendOTPEmail = async (email, otp) => {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #6a11cb;">Valrein</h2>
        </div>
        <div style="margin-bottom: 30px;">
          <h3>Password Reset Verification Code</h3>
          <p>You requested to reset your password. Please use the verification code below to complete the process:</p>
          <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${otp}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
        </div>
        <div style="text-align: center; font-size: 12px; color: #777; margin-top: 30px;">
          <p>© ${new Date().getFullYear()} Valrein. All rights reserved.</p>
        </div>
      </div>
    `;

    // Create a send email request
    const sendSmtpEmail = {
      sender: { email: 'vijaymudaliyar224@gmail.com', name: 'Valrein' },
      to: [{ email: email }],
      subject: 'Password Reset Verification Code',
      htmlContent: htmlContent
    };

    // Send the email
    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log('Email sent successfully. Response:', data);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

// Send order confirmation email
const sendOrderConfirmationEmail = async (email, order) => {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #6a11cb;">Valrein</h2>
        </div>
        <div style="margin-bottom: 30px;">
          <h3>Thank You for Your Order!</h3>
          <p>Hello ${order.user.name},</p>
          <p>Your order has been successfully placed. Here's a summary of your purchase:</p>

          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0;">Order Summary</h4>
            <p><strong>Order ID:</strong> ${order._id}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod === 'razorpay' ? 'Online Payment' : 'Cash on Delivery'}</p>
            <p><strong>Order Status:</strong> ${order.status}</p>

            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
              <thead>
                <tr style="background-color: #f0f0f0;">
                  <th style="padding: 8px; text-align: left; border-bottom: 1px solid #ddd;">Product</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">Quantity</th>
                  <th style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${order.orderItems.map(item => `
                  <tr>
                    <td style="padding: 8px; text-align: left; border-bottom: 1px solid #ddd;">${item.name}</td>
                    <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">${item.quantity}</td>
                    <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">₹${item.price.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>Subtotal:</strong></td>
                  <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">₹${order.itemsPrice.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>Tax:</strong></td>
                  <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">₹${order.taxPrice.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>Shipping:</strong></td>
                  <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;">₹${order.shippingPrice.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd;"><strong>Total:</strong></td>
                  <td style="padding: 8px; text-align: right; border-bottom: 1px solid #ddd; font-weight: bold;">₹${order.totalPrice.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0;">Shipping Address</h4>
            <p>${order.shippingAddress.address}</p>
            <p>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}</p>
            <p>${order.shippingAddress.country}</p>
            <p>Phone: ${order.shippingAddress.phone || 'N/A'}</p>
          </div>

          <p>We'll notify you when your order ships. You can also check your order status by visiting your account.</p>
          <p>Thank you for shopping with Valrein!</p>
        </div>
        <div style="text-align: center; font-size: 12px; color: #777; margin-top: 30px;">
          <p>© ${new Date().getFullYear()} Valrein. All rights reserved.</p>
          <p>If you have any questions, please contact our customer support.</p>
        </div>
      </div>
    `;

    // Create a send email request
    const sendSmtpEmail = {
      sender: { email: 'vijaymudaliyar224@gmail.com', name: 'Valrein' },
      to: [{ email: email }],
      subject: `Order Confirmation #${order._id}`,
      htmlContent: htmlContent
    };

    // Send the email
    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log('Order confirmation email sent successfully. Response:', data);
    return true;
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    return false;
  }
};

module.exports = {
  sendOTPEmail,
  sendOrderConfirmationEmail
};
