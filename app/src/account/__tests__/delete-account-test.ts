import { NOT_CONFIGURED_PROBLEM } from '@/auth/auth-errors';

const mockRpc = jest.fn();
const mockCancelReminder = jest.fn(() => Promise.resolve());
const mockForgetAnswers = jest.fn((_userId: string) => Promise.resolve());

let mockClient: { rpc: typeof mockRpc } | null = { rpc: mockRpc };

jest.mock('@/lib/supabase', () => ({
  get supabase() {
    return mockClient;
  },
}));
jest.mock('@/reminders/reminder-schedule', () => ({
  cancelDailyReminder: () => mockCancelReminder(),
}));
jest.mock('@/onboarding/onboarding-store', () => ({
  forgetAnswers: (userId: string) => mockForgetAnswers(userId),
}));

// Imported after the mocks so it binds to them.
// eslint-disable-next-line import/first
import { deleteAccount, DELETE_FAILED_PROBLEM } from '../delete-account';

beforeEach(() => {
  mockClient = { rpc: mockRpc };
  mockRpc.mockReset();
  mockCancelReminder.mockClear();
  mockForgetAnswers.mockClear();
});

describe('deleteAccount', () => {
  it('calls the database function, then clears what the phone kept for that account', async () => {
    mockRpc.mockResolvedValue({ error: null });

    await expect(deleteAccount('user-1')).resolves.toBeNull();

    expect(mockRpc).toHaveBeenCalledWith('delete_my_account');
    expect(mockCancelReminder).toHaveBeenCalledTimes(1);
    expect(mockForgetAnswers).toHaveBeenCalledWith('user-1');
  });

  it('leaves the phone untouched when the server refuses', async () => {
    mockRpc.mockResolvedValue({ error: { message: 'permission denied' } });

    await expect(deleteAccount('user-1')).resolves.toBe(DELETE_FAILED_PROBLEM);

    expect(mockCancelReminder).not.toHaveBeenCalled();
    expect(mockForgetAnswers).not.toHaveBeenCalled();
  });

  it('leaves the phone untouched when the request never arrives', async () => {
    mockRpc.mockRejectedValue(new TypeError('Network request failed'));

    await expect(deleteAccount('user-1')).resolves.toBe(DELETE_FAILED_PROBLEM);

    expect(mockCancelReminder).not.toHaveBeenCalled();
    expect(mockForgetAnswers).not.toHaveBeenCalled();
  });

  it('says signing in is not set up in a build without keys', async () => {
    mockClient = null;

    await expect(deleteAccount('user-1')).resolves.toBe(NOT_CONFIGURED_PROBLEM);
    expect(mockRpc).not.toHaveBeenCalled();
  });
});
