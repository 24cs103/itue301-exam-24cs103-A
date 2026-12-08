require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const DEFAULT_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    code: 'AMD-01',
    isOperational: true,
  },
  {
    name: 'Anand Dispatch Hub',
    city: 'Anand',
    code: 'AND-01',
    isOperational: true,
  },
  {
    name: 'Mumbai Western Hub',
    city: 'Mumbai',
    code: 'BOM-01',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    code: 'STV-01',
    isOperational: false,
  },
];

async function seedHubsIfEmpty() {
  const count = await Hub.countDocuments();
  if (count > 0) {
    return { seeded: false, count };
  }

  await Hub.insertMany(DEFAULT_HUBS);
  return { seeded: true, count: DEFAULT_HUBS.length };
}

async function seedHubs() {
  await connectDB();
  const operations = DEFAULT_HUBS.map((hub) => ({
    updateOne: {
      filter: { code: hub.code },
      update: { $setOnInsert: hub },
      upsert: true,
    },
  }));
  const result = await Hub.bulkWrite(operations);
  console.log(
    `Hub seed complete. Upserted: ${result.upsertedCount}, Total hubs: ${await Hub.countDocuments()}`
  );
}

if (require.main === module) {
  seedHubs()
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(`Hub seed failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = {
  DEFAULT_HUBS,
  seedHubsIfEmpty,
  seedHubs,
};
