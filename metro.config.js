const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { wrapWithReanimatedMetroConfig } = require('react-native-reanimated/metro-config');

const config = getDefaultConfig(__dirname, { isCSSEnabled: true });
config.resolver.sourceExts.push('cjs', 'mjs');

// Get jose browser build path
const joseDir = path.dirname(require.resolve('jose/package.json'));
const joseBrowserPath = path.join(joseDir, 'dist', 'browser', 'index.js');

// Custom resolution function for tslib and jose
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
    // Redirect tslib to the root node_modules
    if (moduleName === 'tslib' || moduleName.endsWith('/tslib')) {
        return {
            filePath: path.resolve(__dirname, './node_modules/tslib/tslib.js'),
            type: 'sourceFile',
        };
    }

    // Redirect jose to browser build
    if (moduleName === 'jose') {
        return {
            filePath: joseBrowserPath,
            type: 'sourceFile',
        };
    }

    if (originalResolveRequest) return originalResolveRequest(context, moduleName, platform);
    return context.resolveRequest(context, moduleName, platform);
};

module.exports = wrapWithReanimatedMetroConfig(config);
