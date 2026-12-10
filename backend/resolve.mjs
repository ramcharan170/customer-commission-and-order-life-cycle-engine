import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const sharedParent = pathToFileURL(path.join(import.meta.dirname, 'package.json')).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (err) {
      if (
        err.code === 'ERR_MODULE_NOT_FOUND' &&
        !specifier.startsWith('.') &&
        !specifier.startsWith('/') &&
        !specifier.startsWith('node:')
      ) {
        return nextResolve(specifier, { ...context, parentURL: sharedParent });
      }
      throw err;
    }
  },
});
