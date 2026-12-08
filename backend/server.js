require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { registerParcelEventListeners } = require('./events/parcelEvents');
const { seedHubsIfEmpty } = require('./seed/seedHubs');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

mongoose.set('bufferTimeoutMS', 3000);
registerParcelEventListeners();

// 1. requestLogger
app.use(requestLogger);

// 2. express.json()
app.use(express.json());

// 3. cors()
app.use(cors());

// 4. API routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 5. 404 handler
app.use(notFoundHandler);

// 6. Global error handler
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    const seedResult = await seedHubsIfEmpty();
    if (seedResult.seeded) {
      console.log(`Seeded ${seedResult.count} default hubs.`);
    }
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
  }

  app.listen(PORT, () => {
    console.log(`SwiftParcel API server listening on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
