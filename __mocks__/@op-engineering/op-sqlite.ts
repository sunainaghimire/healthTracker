// Jest stand-in for the native op-sqlite module, which cannot load outside a device.
const execute = jest.fn(async () => ({ rows: [] }));

export const open = jest.fn(() => ({
  execute,
  transaction: async (run: (tx: { execute: typeof execute }) => Promise<void>) =>
    run({ execute }),
}));
