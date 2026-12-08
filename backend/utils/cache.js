const NodeCache = require('node-cache');

const HUB_CACHE_KEY = 'hubs:all';
const HUB_CACHE_TTL_SECONDS = 60;

const appCache = new NodeCache({
  stdTTL: HUB_CACHE_TTL_SECONDS,
  checkperiod: 120,
});

module.exports = {
  appCache,
  HUB_CACHE_KEY,
  HUB_CACHE_TTL_SECONDS,
};
