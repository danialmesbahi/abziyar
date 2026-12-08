/** After a restore from backup: a new sync epoch for every farm (DATABASE_OWNER_URL). */
import { rotateSyncEpochs } from '../src/restore';

const url = process.env.DATABASE_OWNER_URL;
if (!url) throw new Error('DATABASE_OWNER_URL is required');
console.log(`sync epoch rotated for ${await rotateSyncEpochs(url)} farms`);
