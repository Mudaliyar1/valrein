const Joi = require('joi');

const validateEnv = () => {
  const schema = Joi.object({
    NODE_ENV: Joi.string()
      .valid('development', 'production', 'test')
      .default('development'),
    MONGODB_URI: Joi.string()
      .required()
      .messages({ 'any.required': 'MONGODB_URI is required' }),
    PORT: Joi.number()
      .default(3000),
    SESSION_SECRET: Joi.string()
      .required()
      .messages({ 'any.required': 'SESSION_SECRET is required' }),
    RAZORPAY_KEY_ID: Joi.string()
      .required()
      .messages({ 'any.required': 'RAZORPAY_KEY_ID is required' }),
    RAZORPAY_KEY_SECRET: Joi.string()
      .required()
      .messages({ 'any.required': 'RAZORPAY_KEY_SECRET is required' }),
    BREVO_API_KEY: Joi.string()
      .optional(),
  }).unknown(true);

  const { value, error } = schema.validate(process.env);

  if (error) {
    console.error('❌ Environment validation failed:');
    console.error(error.details.map(d => `   • ${d.message}`).join('\n'));
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
  return value;
};

module.exports = validateEnv;
