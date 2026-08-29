const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Force Metro to resolve react-i18next using its CommonJS build
// instead of the ES module build (which uses .js extensions Metro can't resolve)
const originalResolver = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-i18next') {
    return {
      filePath: path.resolve(__dirname, 'node_modules/react-i18next/dist/commonjs/index.js'),
      type: 'sourceFile',
    };
  }

  // Fix: socket.io-client / engine.io-client try to import Node.js-specific
  // transports that don't exist in React Native. Redirect them to browser versions.
  if (moduleName.endsWith('.node.js')) {
    return context.resolveRequest(
      context,
      moduleName.replace('.node.js', '.js'),
      platform
    );
  }

  if (originalResolver) {
    return originalResolver(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Resolve engine.io-client to its browser ESM build explicitly
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
};

// Ensure Metro looks inside node_modules for ESM files
config.resolver.unstable_enablePackageExports = true;
config.resolver.unstable_conditionNames = ['browser', 'require', 'default'];

module.exports = config;

