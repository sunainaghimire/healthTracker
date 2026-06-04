module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation ships ES modules, which Jest must transform like React Native's own packages.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
};
