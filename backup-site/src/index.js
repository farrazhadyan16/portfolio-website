import manifest from '../build/manifest.json';
import { createHandler } from './handler.js';

export default { fetch: createHandler(manifest) };
