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
    credentials: Record<string, string>;
}): string =>
    [
        `${baseUrl}/connect/oauth2/${integrationId}?redirect_uri=${encodeURIComponent(redirectUri)}&token=${token}&connection_attempt_id=${connectionAttemptId}`,
        ...Object.entries(credentials).map(
            ([key, value]) => `&${key}=${encodeURIComponent(value)}`,
        ),
    ].join('');
