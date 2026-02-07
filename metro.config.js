const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Web shims for native-only packages that use codegenNativeComponent
// These packages rely on React Native's Fabric architecture which is unavailable in react-native-web
const webShims = {
  'react-native-maps': path.resolve(__dirname, 'shims/react-native-maps.tsx'),
  'react-native-webview': path.resolve(__dirname, 'shims/react-native-webview.tsx'),
  '@react-native-picker/picker': path.resolve(__dirname, 'shims/react-native-picker.tsx'),
};

// Disable minification for web builds
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    compress: false,
    mangle: false,
  },
};

// Add support for resolving modules
config.resolver = {
  ...config.resolver,
  nodeModulesPaths: [
    path.resolve(__dirname, 'node_modules'),
    path.resolve(__dirname),
  ],
  // Fix for react-native-svg module resolution
  sourceExts: [...(config.resolver.sourceExts || []), 'svg'],
  resolverMainFields: ['react-native', 'browser', 'main'],
  // Redirect native-only packages to web-compatible shims when building for web
  resolveRequest: (context, moduleName, platform) => {
    if (platform === 'web' && webShims[moduleName]) {
      return {
        type: 'sourceFile',
        filePath: webShims[moduleName],
      };
    }
    // Fall back to default resolution
    return context.resolveRequest(context, moduleName, platform);
  },
};

// Configure Metro for proxy deployment
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      // Check if we're being accessed through the proxy
      const proxyPath = req.headers['x-forwarded-prefix'];
      if (proxyPath) {
        // Inject base path into the HTML
        const originalSend = res.send;
        res.send = function(data) {
          if (typeof data === 'string' && data.includes('<head>')) {
            // Add base tag to make all relative URLs work
            data = data.replace(
              '<head>',
              `<head><base href="${proxyPath}/">`
            );
          }
          originalSend.call(this, data);
        };
      }
      return middleware(req, res, next);
    };
  },
};

module.exports = config;
