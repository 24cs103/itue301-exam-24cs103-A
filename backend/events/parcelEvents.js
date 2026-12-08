const EventEmitter = require('events');

const parcelEvents = new EventEmitter();

let listenersRegistered = false;

function registerParcelEventListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  parcelEvents.on('parcel:booked', ({ trackingId, customerId, destinationCity, charge, serviceType }) => {
    // Non-blocking simulated notification dispatch so API response returns first.
    setTimeout(() => {
      try {
        console.log(
          `[EVENT COMPLETE] [parcel:booked] [${new Date().toISOString()}] Tracking=${trackingId} Customer=${customerId} Destination=${destinationCity} Service=${serviceType} Charge=₹${charge}`
        );
      } catch (err) {
        parcelEvents.emit('error', err);
      }
    }, 1500);
  });

  parcelEvents.on('parcel:statusUpdated', ({ trackingId, customerId, previousStatus, status }) => {
    setTimeout(() => {
      try {
        console.log(
          `[EVENT COMPLETE] [parcel:statusUpdated] [${new Date().toISOString()}] Tracking=${trackingId} Customer=${customerId} ${previousStatus} -> ${status}`
        );
      } catch (err) {
        parcelEvents.emit('error', err);
      }
    }, 1500);
  });

  parcelEvents.on('parcel:cancelled', ({ trackingId, customerId }) => {
    setTimeout(() => {
      try {
        console.log(
          `[EVENT COMPLETE] [parcel:cancelled] [${new Date().toISOString()}] Tracking=${trackingId} Customer=${customerId} Status=cancelled`
        );
      } catch (err) {
        parcelEvents.emit('error', err);
      }
    }, 1500);
  });

  parcelEvents.on('error', (err) => {
    console.error(
      `[EVENT ERROR] [${new Date().toISOString()}] ${err?.message || 'Unknown event listener error'}`
    );
  });
}

module.exports = {
  parcelEvents,
  registerParcelEventListeners,
};
