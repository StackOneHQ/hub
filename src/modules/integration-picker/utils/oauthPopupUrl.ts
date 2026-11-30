import {
    type CredentialsPayload,
    clearedFieldKeys,
    withoutClearedFields,
} from './credentialsPayload';

const clearedFieldsParam = (keys: string[]): string =>
    keys.length > 0 ? `&cleared_credential_keys=${encodeURIComponent(keys.join(','))}` : '';

export const buildOAuthPopupUrl = ({
    baseUrl,
    integrationId,
    redirectUri,
    token,
    connectionAttemptId,
    credentials,
}: {
    baseUrl: string;
    integrationId: string;
    redirectUri: string;
    token: string;
    connectionAttemptId: string;
    credentials: CredentialsPayload;
}): string =>
    [
        `${baseUrl}/connect/oauth2/${integrationId}?redirect_uri=${encodeURIComponent(redirectUri)}&token=${token}&connection_attempt_id=${connectionAttemptId}`,
        ...Object.entries(withoutClearedFields(credentials)).map(
            ([key, value]) => `&${key}=${encodeURIComponent(value)}`,
        ),
        clearedFieldsParam(clearedFieldKeys(credentials)),
    ].join('');
