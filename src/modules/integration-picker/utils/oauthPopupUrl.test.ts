import { describe, expect, it } from 'vitest';
import { buildOAuthPopupUrl } from './oauthPopupUrl';

const base = {
    baseUrl: 'https://api.stackone.com',
    integrationId: 'integration-1',
    redirectUri: 'https://app.stackone.com/embedded/accounts/callback',
    token: 'session-token',
    connectionAttemptId: 'attempt-1',
};

describe('buildOAuthPopupUrl', () => {
    it('points at the integration OAuth route with the encoded redirect, token and attempt', () => {
        const actual = buildOAuthPopupUrl({ ...base, credentials: {} });

        expect(actual).toBe(
            'https://api.stackone.com/connect/oauth2/integration-1?redirect_uri=https%3A%2F%2Fapp.stackone.com%2Fembedded%2Faccounts%2Fcallback&token=session-token&connection_attempt_id=attempt-1',
        );
    });

    it('appends each credential in form order with its value encoded', () => {
        const actual = buildOAuthPopupUrl({
            ...base,
            credentials: { subdomain: 'acme corp', region: 'eu&us' },
        });

        expect(actual).toBe(
            'https://api.stackone.com/connect/oauth2/integration-1?redirect_uri=https%3A%2F%2Fapp.stackone.com%2Fembedded%2Faccounts%2Fcallback&token=session-token&connection_attempt_id=attempt-1&subdomain=acme%20corp&region=eu%26us',
        );
    });
});
