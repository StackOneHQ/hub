export const buildOAuthPopupUrl = ({
    baseUrl,
    integrationId,
    redirectUri,
    token,
    connectionAttemptId,
    credentials,
    clearedCredentialKeys,
}: {
    baseUrl: string;
    integrationId: string;
    redirectUri: string;
    token: string;
    connectionAttemptId: string;
    credentials: Record<string, string>;
    clearedCredentialKeys: string[];
}): string =>
    [
        `${baseUrl}/connect/oauth2/${integrationId}?redirect_uri=${encodeURIComponent(redirectUri)}&token=${token}&connection_attempt_id=${connectionAttemptId}`,
        ...Object.entries(credentials).map(
            ([key, value]) => `&${key}=${encodeURIComponent(value)}`,
        ),
        clearedCredentialKeys.length > 0
            ? `&cleared_credential_keys=${encodeURIComponent(clearedCredentialKeys.join(','))}`
            : '',
    ].join('');
