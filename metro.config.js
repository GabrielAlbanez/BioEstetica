// metro.config.js
// Necessário para que o Metro (bundler do Expo) resolva corretamente os
// "subpath exports" de pacotes modernos como zustand/middleware.
// Sem isso, importações como `import { persist } from 'zustand/middleware'`
// falham com ReferenceError em tempo de execução.

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Habilita o suporte a "exports" do package.json (Node ESM subpath exports)
config.resolver.unstable_enablePackageExports = true;

module.exports = config;