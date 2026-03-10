require('dotenv').config();
const SibApiV3Sdk = require('sib-api-v3-sdk');

// Initialize Brevo API client
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

// Create API instance
const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

async function sendTestEmail() {
  try {
    console.log('Starting email test with Brevo...');

    // Create a send email request
    const sendSmtpEmail = {
      sender: { email: 'vijaymudaliyar224@gmail.com', name: 'Valrein Test' },
      to: [{ email: 'vijaymudaliyar224@gmail.com' }], // Using the same email for testing
      subject: 'Test Email from Brevo',
      htmlContent: '<p>This is a test email from Brevo API.</p>'
    };

    console.log('Sending email...');
    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log('✅ Email sent successfully. Response:', data);
  } catch (error) {
    console.error('❌ Error sending email:', error);
  }
}

sendTestEmail();
