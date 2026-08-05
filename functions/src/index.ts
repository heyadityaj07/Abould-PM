/**
 * Entry point for Firebase Cloud Functions.
 *
 * Feature-specific exports will be added here.
 */

import { initializeApp } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';

initializeApp();

setGlobalOptions({
  region: 'us-central1',
  maxInstances: 10
});

export { createExpense, archiveExpense } from './expenses';
export { createIncome, archiveIncome } from './income';
