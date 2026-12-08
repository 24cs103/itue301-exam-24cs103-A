const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

function toSafeCustomer(customerDoc) {
  return {
    _id: customerDoc._id,
    id: customerDoc._id,
    name: customerDoc.name,
    email: customerDoc.email,
    phone: customerDoc.phone,
    role: customerDoc.role,
    createdAt: customerDoc.createdAt,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and phone are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // Always enforce customer role; ignore any client-supplied role.
    const customer = await Customer.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: String(phone).trim(),
      role: 'customer',
    });

    return res.status(201).json({
      success: true,
      customer: toSafeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const customer = await Customer.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      customer.password
    );
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server authentication configuration error.',
      });
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      secret,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      token,
      customer: toSafeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
};
