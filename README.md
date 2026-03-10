# Valrein E-Commerce Website

A full-featured e-commerce website built with Node.js, Express, MongoDB, and Razorpay.

## Features

- User authentication and authorization
- Product browsing and filtering
- Shopping cart functionality
- Secure checkout with Razorpay
- Order tracking
- Admin dashboard
- Product and category management
- User management
- Order management
- Payment management
- Contact form

## Tech Stack

- **Frontend**: EJS, Bootstrap 5, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: Passport.js
- **Payment Gateway**: Razorpay
- **File Upload**: Multer
- **Session Management**: express-session, connect-mongo

## Installation

1. Clone the repository
```
git clone https://github.com/yourusername/valrein.git
cd valrein
```

2. Install dependencies
```
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```
MONGODB_URI=your_mongodb_uri
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
SESSION_SECRET=your_session_secret
PORT=3000
```

4. Start the server
```
npm start
```

For development with auto-restart:
```
npm run dev
```

## Usage

- Visit `http://localhost:3000` to access the website
- Register a new account or login with existing credentials
- Browse products, add to cart, and checkout
- Admin dashboard is available at `http://localhost:3000/admin` (admin account required)

## Admin Account Setup

To create an admin account:
1. Register a regular account
2. Access MongoDB and change the user's role to 'admin'

## License

This project is licensed under the ISC License.

## Acknowledgements

- Bootstrap for the UI components
- Razorpay for payment processing
- MongoDB for database services
