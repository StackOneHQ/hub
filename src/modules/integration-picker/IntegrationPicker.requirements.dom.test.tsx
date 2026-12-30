// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntegrationPicker } from './IntegrationPicker';
import type {
    ConnectorConfig,
    ConnectorConfigField,
    ConnectorProfile,
    FalconConnectorConfig,
    Integration,
    LegacyConnectorConfig,
} from './types';

const ENTRA_SETUP_ROLE = 'Microsoft Entra Cloud Application Administrator';
const ENTRA_CONFIG_ROLE = 'Microsoft Entra Privileged Role Administrator';

const integration = (name: string, overrides: Partial<Integration> = {}): Integration => ({
    active: true,
    name,
    provider: name.toLowerCase(),
    type: 'iam',
    version: '1.0.0',
    authentication_config_key: 'oauth2',
    environment: 'production',
    integration_id: `${name.toLowerCase()}-id`,
    logo_url: '',
    ...overrides,
});

const textField = (key: string, label: string): ConnectorConfigField => ({
    key,
    label,
    type: 'text',
    required: false,
    readOnly: false,
    secret: false,
    placeholder: '',
});

const entra = integration('Microsoft Entra', {
    provider: 'microsoftentra',
    integration_id: 'entra-oauth-id',
});
const okta = integration('Okta', {
    provider: 'okta',
    integration_id: 'okta-id',
    authentication_config_key: 'oauth2',
});
const bamboo = integration('BambooHR', {
    provider: 'bamboohr',
    integration_id: 'bamboo-id',
    authentication_config_key: 'api_key',
});
const hubspot = integration('HubSpot', {
    provider: 'hubspot',
    integration_id: 'hubspot-id',
    authentication_config_key: 'api_key',
});

const entraOAuthFalconConfig: FalconConnectorConfig = {
    key: 'microsoftentra',
    name: 'Microsoft Entra',
    type: 'oauth2',
    grantType: 'authorization_code',
    configFields: [],
    support: {
        link: 'https://docs.stackone.com/connectors/microsoftentra',
        description: 'Connect Microsoft Entra',
        requirements: {
            setup: ENTRA_SETUP_ROLE,
            config: `  ${ENTRA_CONFIG_ROLE}  `,
        },
    },
};

const entraApiKeyFalconConfig: FalconConnectorConfig = {
    key: 'microsoftentra',
    name: 'Microsoft Entra',
    type: 'custom',
    configFields: [textField('api_key', 'API Key')],
    support: {
        description: 'Connect with API Key',
        requirements: {
            setup: ENTRA_SETUP_ROLE,
        },
    },
};

const oktaLegacyConfig: LegacyConnectorConfig = {
    key: 'okta',
    name: 'Okta',
    authentication: {
        oauth2: {
            default: {
                fields: [],
                type: 'oauth2',
                guide: {
                    description: 'Okta guide',
                    requirements: {
                        setup: 'Okta Super Admin',
                        config: 'Okta admin',
                    },
                },
            },
            production: {
                fields: [textField('domain', 'Domain')],
                type: 'oauth2',
            },
        },
    },
};

const bambooNoRequirementsConfig: FalconConnectorConfig = {
    key: 'bamboohr',
    name: 'BambooHR',
    type: 'custom',
    configFields: [textField('subdomain', 'Subdomain')],
    support: {
        requirements: {
            setup: 'BambooHR Admin',
            config: '   ',
        },
    },
};

const hubspotCustomTokenConfig: FalconConnectorConfig = {
    key: 'hubspot',
    name: 'HubSpot',
    type: 'custom',
    configFields: [textField('access_token', 'Private App Access Token')],
    support: {
        requirements: {
            config: 'Edit Organization permission',
        },
    },
};

const api = vi.hoisted(() => ({
    integrations: [] as Integration[],
    configs: {} as Record<string, ConnectorConfig>,
    profiles: {} as Record<string, ConnectorProfile[]>,
}));

vi.mock('./queries', () => ({
    getHubData: async () => ({ integrations: api.integrations }),
    getConnectorConfig: async (_baseUrl: string, _token: string, integrationId: string) => ({
        config: api.configs[integrationId],
        hub_settings: { configured_webhook_events: {}, project_settings: {} },
    }),
    getConnectorProfiles: async (_baseUrl: string, _token: string, integrationId: string) => ({
        profiles: api.profiles[integrationId] ?? [],
    }),
    getAccountData: async () => null,
    connectAccount: vi.fn(),
    updateAccount: vi.fn(),
    createConnectionAttempt: vi.fn(),
    pollConnectionAttempt: vi.fn(),
    cancelConnectionAttempt: vi.fn(),
}));

let container: HTMLDivElement;
let root: Root;

const settle = async () => {
    for (let i = 0; i < 6; i++) {
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }
};

const mount = async (props?: { showConnectionGuideLink?: boolean }) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    act(() =>
        root.render(
            <QueryClientProvider client={client}>
                <IntegrationPicker
                    token="t"
                    baseUrl="http://hub.test"
                    height="600px"
                    showConnectionGuideLink={props?.showConnectionGuideLink}
                />
            </QueryClientProvider>,
        ),
    );
    await settle();
};

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    api.integrations = [entra, okta, bamboo, hubspot];
    api.configs = {
        'entra-oauth-id': entraOAuthFalconConfig,
        'entra-apikey-id': entraApiKeyFalconConfig,
        'okta-id': oktaLegacyConfig,
        'bamboo-id': bambooNoRequirementsConfig,
        'hubspot-id': hubspotCustomTokenConfig,
    };
    api.profiles = {
        'entra-oauth-id': [
            {
                ...entra,
                profile_name: 'Entra OAuth',
                is_default: true,
                authentication_config_label: 'OAuth 2.0',
            },
            {
                ...entra,
                integration_id: 'entra-apikey-id',
                authentication_config_key: 'api_key',
                profile_name: 'Entra API Key',
                is_default: false,
                authentication_config_label: 'API Key',
            },
        ],
    };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
    vi.clearAllMocks();
});

const buttons = () => Array.from(container.querySelectorAll('button'));
const button = (text: string) => buttons().find((element) => element.textContent?.trim() === text);
const row = (name: string) =>
    buttons().find(
        (element) => element.textContent?.includes(name) && element.textContent !== name,
    );
const selectConnector = async (name: string) => {
    act(() => row(name)?.click());
    await settle();
};
const helpButton = () =>
    container.querySelector<HTMLButtonElement>('button[aria-label="About access requirements"]');
const popover = (): HTMLElement | null => {
    const hosts = document.body.querySelectorAll('[data-malachite-overlay="popover"]');
    for (const host of Array.from(hosts)) {
        const dialog = host.shadowRoot?.querySelector<HTMLElement>('[role="dialog"]');
        if (dialog) {
            return dialog;
        }
    }
    return document.body.querySelector<HTMLElement>('[role="dialog"]');
};

describe('IntegrationPicker auth requirements callout', () => {
    it('renders trimmed requirements.config chip from Falcon support.requirements, hides setup, and opens handoff popover with guide link', async () => {
        await mount();
        await selectConnector('Microsoft Entra');

        expect(container.querySelector('.alert-info')).toBeNull();
        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);

        act(() => helpButton()?.click());
        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(dialog?.textContent).toContain(
            'Accounts without this access may be blocked during sign-in or fail to connect.',
        );
        expect(dialog?.textContent).toContain(
            'Click Connect to sign in to Microsoft Entra and approve access in a popup.',
        );
        expect(dialog?.querySelector('a.s1-req-guide-link')?.getAttribute('href')).toBe(
            'https://docs.stackone.com/connectors/microsoftentra',
        );
    });

    it('derives isOAuthFlow=false for custom API key / token connectors and omits sign-in copy', async () => {
        await mount();
        await selectConnector('HubSpot');

        expect(container.querySelector('.s1-req-role')?.textContent).toBe(
            'Edit Organization permission',
        );

        act(() => helpButton()?.click());
        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(dialog?.textContent).toContain(
            'You need this access in HubSpot to create or enter valid credentials.',
        );
        expect(dialog?.textContent).toContain('Enter the credentials below and click Connect.');
        expect(dialog?.textContent).not.toMatch(/sign-in/i);
    });

    it('omits Setup guide link and clipboard URL suffix when showConnectionGuideLink is false', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });

        await mount({ showConnectionGuideLink: false });
        await selectConnector('Microsoft Entra');

        act(() => helpButton()?.click());
        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(dialog?.querySelector('a.s1-req-guide-link')).toBeNull();

        const copyButton = Array.from(dialog?.querySelectorAll('button') ?? []).find((btn) =>
            btn.textContent?.includes('Copy request message'),
        );
        expect(copyButton).toBeDefined();

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
        });

        expect(writeText).toHaveBeenCalledWith(
            `Hi! Could you help connect our Microsoft Entra account? It requires: ${ENTRA_CONFIG_ROLE}.`,
        );
    });

    it('reads requirements.config from Legacy/V2 authentication guide.requirements and sets hasFields copy', async () => {
        await mount();
        await selectConnector('Okta');

        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Okta admin');
        expect(container.textContent).not.toContain('Okta Super Admin');

        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Enter the fields below, then click Connect to sign in to Okta and approve access.',
        );
    });

    it('updates dynamically when switching profiles or connectors with setup-only/empty config', async () => {
        await mount();
        await selectConnector('Microsoft Entra');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_CONFIG_ROLE);

        // Open Profile dropdown and switch to the API Key profile (setup-only requirements)
        const profileLabel = Array.from(container.querySelectorAll('label')).find(
            (label) => label.textContent === 'Connection profile',
        );
        const profileTrigger = profileLabel
            ? container.querySelector<HTMLButtonElement>(`[id="${profileLabel.htmlFor}"]`)
            : null;
        expect(profileTrigger).not.toBeNull();
        act(() => profileTrigger?.click());
        await settle();

        const apiKeyOption = Array.from(
            document.body.querySelectorAll<HTMLButtonElement>('[data-dropdown-option]'),
        ).find((option) => option.textContent?.includes('Entra API Key'));
        expect(apiKeyOption).toBeDefined();
        act(() => apiKeyOption?.click());
        await settle();

        expect(container.querySelector('[name="api_key"]')).not.toBeNull();
        expect(container.querySelector('.s1-req-chip')).toBeNull();
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);

        // Go back to list and select BambooHR (whitespace-only config, setup-only)
        expect(button('Back')).toBeDefined();
        act(() => button('Back')?.click());
        await settle();
        await selectConnector('BambooHR');

        expect(container.querySelector('[name="subdomain"]')).not.toBeNull();
        expect(container.querySelector('.s1-req-chip')).toBeNull();
        expect(container.textContent).not.toContain('BambooHR Admin');
    });

    it('reads requirements.config from merged Legacy/V2 environment guide.requirements', async () => {
        api.configs['okta-id'] = {
            key: 'okta',
            name: 'Okta',
            authentication: {
                oauth2: {
                    production: {
                        fields: [],
                        type: 'oauth2',
                        guide: {
                            description: 'Okta guide',
                            requirements: {
                                setup: 'Okta Super Admin',
                                config: '  Google Workspace admin  ',
                            },
                        },
                    },
                },
            },
        };

        await mount();
        await selectConnector('Okta');

        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Google Workspace admin');
        expect(container.textContent).not.toContain('Okta Super Admin');
    });
});
