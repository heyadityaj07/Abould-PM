/**
 * Entry point for Firebase Cloud Functions.
 *
 * Feature-specific exports will be added here.
 */

import { setGlobalOptions } from 'firebase-functions/v2';

setGlobalOptions({
  region: '',
  maxInstances: 10
});

export {};
