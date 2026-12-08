const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const { appCache, HUB_CACHE_KEY } = require('../utils/cache');

async function getHubs(_req, res, next) {
  try {
    const cachedHubs = appCache.get(HUB_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      console.log(`[CACHE HIT] ${HUB_CACHE_KEY}`);
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    appCache.set(HUB_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    console.log(`[CACHE MISS] ${HUB_CACHE_KEY}`);

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

async function toggleHubOperational(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub id format.',
      });
    }

    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    appCache.del(HUB_CACHE_KEY);
    console.log(`[CACHE INVALIDATED] ${HUB_CACHE_KEY}`);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHubs,
  toggleHubOperational,
};
