// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

// Necessário para expo-router (require.context)
config.transformer = {
  ...config.transformer,
  unstable_allowRequireContext: true,
};

// Garante que .cjs é resolvido também
if (!config.resolver.sourceExts.includes('cjs')) {
  config.resolver = {
    ...config.resolver,
    sourceExts: [...config.resolver.sourceExts, 'cjs'],
  };
}

module.exports = config;
