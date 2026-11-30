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

    describe('when an account edit cleared fields', () => {
        it('names them once, comma-separated and encoded, after the credentials', () => {
            const actual = buildOAuthPopupUrl({
                ...base,
                credentials: { region: null, subdomain: 'acme', 'team id': null },
            });

            expect(actual).toBe(
                'https://api.stackone.com/connect/oauth2/integration-1?redirect_uri=https%3A%2F%2Fapp.stackone.com%2Fembedded%2Faccounts%2Fcallback&token=session-token&connection_attempt_id=attempt-1&subdomain=acme&cleared_credential_keys=region%2Cteam%20id',
            );
        });

        it('never sends a cleared field as a value', () => {
            const actual = buildOAuthPopupUrl({
                ...base,
                credentials: { region: null, subdomain: 'acme' },
            });

            expect(actual).not.toContain('region=');
        });
    });

    describe('when no field was cleared', () => {
        it('leaves the cleared keys parameter out', () => {
            const actual = buildOAuthPopupUrl({ ...base, credentials: { subdomain: 'acme' } });

            expect(actual).not.toContain('cleared_credential_keys');
        });
    });
});
