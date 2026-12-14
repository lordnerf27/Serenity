import { isOffline } from '../offline';

describe('isOffline', () => {
  it('is false until the phone has said anything', () => {
    expect(isOffline({})).toBe(false);
    expect(isOffline({ isConnected: true })).toBe(false);
  });

  it('is true with no connection, or a connection with no internet behind it', () => {
    expect(isOffline({ isConnected: false })).toBe(true);
    expect(isOffline({ isConnected: true, isInternetReachable: false })).toBe(true);
  });

  it('is false when connected and reachable', () => {
    expect(isOffline({ isConnected: true, isInternetReachable: true })).toBe(false);
  });
});
