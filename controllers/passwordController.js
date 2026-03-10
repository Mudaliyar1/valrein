const User = require('../models/User');
const OTP = require('../models/OTP');
const PasswordAttempt = require('../models/PasswordAttempt');
const bcrypt = require('bcryptjs');
const { sendOTPEmail } = require('../utils/emailService');

// Maximum number of forgot password attempts per day
const MAX_DAILY_ATTEMPTS = 5;

// Generate a random 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Get forgot password page
exports.getForgotPassword = (req, res) => {
  res.render('forgot-password', {
    title: 'Forgot Password'
  });
};

// Send OTP to email
exports.sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Forgot password attempt for unregistered email: ${email}`);
      req.flash('error_msg', 'This email is not registered with our website. Please register first or try a different email.');
      return res.render('forgot-password', {
        title: 'Forgot Password',
        email: email
      });
    }

    // Check if the user has exceeded the maximum number of attempts
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    // Find or create attempt record
    let attempt = await PasswordAttempt.findOne({ email });

    if (attempt) {
      // Check if the user has exceeded the maximum number of attempts
      if (attempt.attempts >= MAX_DAILY_ATTEMPTS) {
        console.log(`Maximum forgot password attempts exceeded for email: ${email}`);
        req.flash('error_msg', 'You have reached the maximum number of password reset attempts for today. Please try again tomorrow.');
        return res.render('forgot-password', {
          title: 'Forgot Password',
          email: email
        });
      }

      // Increment attempt count
      attempt.attempts += 1;
      await attempt.save();
    } else {
      // Create new attempt record
      attempt = new PasswordAttempt({ email });
      await attempt.save();
    }

    // Generate OTP
    const otp = generateOTP();

    // Save OTP to database
    await OTP.findOneAndDelete({ email }); // Delete any existing OTP
    await new OTP({ email, otp }).save();

    // Send OTP to email
    const emailSent = await sendOTPEmail(email, otp);

    if (!emailSent) {
      req.flash('error_msg', 'Failed to send verification code. Please try again.');
      return res.redirect('/forgot-password');
    }

    req.flash('success_msg', 'Verification code sent to your email');
    res.render('forgot-password', {
      title: 'Verify OTP',
      step: 'verify',
      email
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'An error occurred. Please try again.');
    res.redirect('/forgot-password');
  }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Verify OTP attempt for unregistered email: ${email}`);
      req.flash('error_msg', 'This email is not registered with our website. Please register first or try a different email.');
      return res.render('forgot-password', {
        title: 'Forgot Password'
      });
    }

    // Check if OTP exists and is valid
    const otpRecord = await OTP.findOne({ email, otp });

    if (!otpRecord) {
      req.flash('error_msg', 'Invalid or expired verification code');
      return res.render('forgot-password', {
        title: 'Verify OTP',
        step: 'verify',
        email
      });
    }

    // OTP is valid, proceed to reset password
    res.render('forgot-password', {
      title: 'Reset Password',
      step: 'reset',
      email,
      token: otp // Use OTP as token for simplicity
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'An error occurred. Please try again.');
    res.redirect('/forgot-password');
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { email, token, password, confirmPassword } = req.body;

    // Validate password
    if (password !== confirmPassword) {
      req.flash('error_msg', 'Passwords do not match');
      return res.render('forgot-password', {
        title: 'Reset Password',
        step: 'reset',
        email,
        token
      });
    }

    // Check password requirements
    let passwordErrors = [];

    if (password.length < 8) {
      passwordErrors.push('Password must be at least 8 characters');
    }

    if (!/[A-Z]/.test(password)) {
      passwordErrors.push('Password must contain at least one uppercase letter');
    }

    if (!/[0-9]/.test(password)) {
      passwordErrors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      passwordErrors.push('Password must contain at least one special character');
    }

    if (passwordErrors.length > 0) {
      req.flash('error_msg', passwordErrors.join('. '));
      return res.render('forgot-password', {
        title: 'Reset Password',
        step: 'reset',
        email,
        token
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Reset password attempt for unregistered email: ${email}`);
      req.flash('error_msg', 'This email is not registered with our website. Please register first or try a different email.');
      return res.render('forgot-password', {
        title: 'Forgot Password'
      });
    }

    // Check if token is valid
    const otpRecord = await OTP.findOne({ email, otp: token });

    if (!otpRecord) {
      req.flash('error_msg', 'Invalid or expired verification code. Please request a new one.');
      return res.redirect('/forgot-password');
    }

    // Hash the password manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update user password directly in the database
    // Use findOne and save to ensure the password is properly updated
    const userToUpdate = await User.findOne({ email: email });
    userToUpdate.password = hashedPassword;
    const updatedUser = await userToUpdate.save();

    // Debug log
    console.log('Password reset:', {
      email,
      passwordReset: true,
      hashedPassword: hashedPassword.substring(0, 10) + '...',
      userPasswordInDB: updatedUser.password.substring(0, 10) + '...'
    });

    // Delete OTP record
    await OTP.findOneAndDelete({ email });

    req.flash('success_msg', 'Password reset successful. You can now log in with your new password.');
    res.redirect('/login');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'An error occurred. Please try again.');
    res.redirect('/forgot-password');
  }
};
