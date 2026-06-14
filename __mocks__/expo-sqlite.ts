const getAllAsync = jest.fn(async () => []);
const connection = {
  execSync: jest.fn(),
  getAllAsync,
  withExclusiveTransactionAsync: async (run: (txn: { getAllAsync: typeof getAllAsync }) => Promise<void>) =>
    run({ getAllAsync }),
};

export const openDatabaseSync = jest.fn(() => connection);
