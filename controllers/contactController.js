const Contact = require('../models/Contact');

// Get contact page
exports.getContactPage = (req, res) => {
  res.render('contact', {
    title: 'Contact Us'
  });
};

// Submit contact form
exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    // Validate required fields
    if (!name || !email || !subject || !message) {
      req.flash('error_msg', 'Please fill in all fields');
      return res.redirect('/contact');
    }
    
    // Create new contact
    const contact = new Contact({
      name,
      email,
      subject,
      message
    });
    
    await contact.save();
    
    req.flash('success_msg', 'Your message has been sent. We will get back to you soon!');
    res.redirect('/contact');
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error submitting contact form');
    res.redirect('/contact');
  }
};
