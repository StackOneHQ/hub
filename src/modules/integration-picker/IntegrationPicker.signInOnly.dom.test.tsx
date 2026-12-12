// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntegrationPicker } from './IntegrationPicker';
import type {
    AccountData,
    ConnectorConfigField,
    FalconConnectorConfig,
    Integration,
} from './types';

const integration = (name: string): Integration => ({
    active: true,
    name,
    provider: name.toLowerCase(),
    type: 'hris',
    version: '1.0.0',
    authentication_config_key: 'default',
    environment: 'production',
    integration_id: `${name.toLowerCase()}-id`,
    logo_url: '',
});

const okta = integration('Okta');
const workday = integration('Workday');

const textField = (key: string, label: string): ConnectorConfigField => ({
    key,
    label,
    type: 'text',
    required: false,
    readOnly: false,
    secret: false,
    placeholder: '',
});

const SIGN_IN_NOTICE =
    "Accounts for this app are linked automatically when you sign in to StackOne through your company's SSO, so there is nothing to connect here.";
const CONNECTOR_NOTICE = 'Only admins can see every employee.';

const signInOnlyConfig: FalconConnectorConfig = {
    key: 'okta',
    name: 'Okta',
    type: 'custom',
    linkedAtSignIn: true,
    configFields: [textField('subdomain', 'Subdomain')],
    configNotices: [
        { key: 'admins_only', type: 'warning', description: CONNECTOR_NOTICE },
        { key: 'xaa_sign_in_only', type: 'info', description: SIGN_IN_NOTICE },
    ],
};

const connectableConfig: FalconConnectorConfig = {
    key: 'workday',
    name: 'Workday',
    type: 'custom',
    configFields: [textField('tenant', 'Tenant')],
    configNotices: [{ key: 'admins_only', type: 'warning', description: CONNECTOR_NOTICE }],
};

const api = vi.hoisted(() => ({
    integrations: [] as unknown[],
    configs: {} as Record<string, unknown>,
    account: null as unknown,
    connectAccount: vi.fn(),
    updateAccount: vi.fn(),
    createConnectionAttempt: vi.fn(),
}));

vi.mock('./queries', () => ({
    getHubData: async () => ({ integrations: api.integrations }),
    getConnectorConfig: async (_baseUrl: string, _token: string, integrationId: string) => ({
        config: api.configs[integrationId],
        hub_settings: { configured_webhook_events: {}, project_settings: {} },
    }),
    getConnectorProfiles: async () => ({ profiles: [] }),
    getAccountData: async () => api.account,
    connectAccount: api.connectAccount,
    updateAccount: api.updateAccount,
    createConnectionAttempt: api.createConnectionAttempt,
    pollConnectionAttempt: vi.fn(),
    cancelConnectionAttempt: vi.fn(),
}));

let container: HTMLDivElement;
let root: Root;
const onClose = vi.fn();

const settle = async () => {
    for (let i = 0; i < 5; i++) {
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }
};

const mount = async (props: { accountId?: string } = {}) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    act(() =>
        root.render(
            <QueryClientProvider client={client}>
                <IntegrationPicker
                    token="t"
                    baseUrl="http://hub.test"
                    height="600px"
                    closable
                    onClose={onClose}
                    accountId={props.accountId}
                />
            </QueryClientProvider>,
        ),
    );
    await settle();
};

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    api.integrations = [okta, workday];
    api.configs = { [okta.integration_id]: signInOnlyConfig, 'workday-id': connectableConfig };
    api.account = null;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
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
const select = async (name: string) => {
    act(() => row(name)?.click());
    await settle();
};
const field = (name: string) => container.querySelector(`[name="${name}"]`);

const expectNothingToConnect = () => {
    expect(container.textContent).toContain(SIGN_IN_NOTICE);
    expect(container.textContent).toContain(CONNECTOR_NOTICE);
    expect(button('Connect')).toBeUndefined();
    expect(container.textContent).not.toContain('Press "Connect"');
    expect(field('subdomain')).toBeNull();
};

describe('IntegrationPicker on a method linked at sign-in', () => {
    it('shows the notices and no Connect button when picked from the list', async () => {
        await mount();
        await select('Okta');

        expectNothingToConnect();
        expect(button('Back')).toBeDefined();
    });

    it('still goes back to the list, where another connector can be connected', async () => {
        await mount();
        await select('Okta');

        act(() => button('Back')?.click());
        await settle();
        expect(row('Workday')).toBeDefined();

        await select('Workday');
        expect(button('Connect')).toBeDefined();
        expect(field('tenant')).not.toBeNull();
        expect(container.textContent).toContain(CONNECTOR_NOTICE);
        expect(container.textContent).not.toContain(SIGN_IN_NOTICE);
    });

    it('shows the notices and no Connect button when it is the only connector', async () => {
        api.integrations = [okta];
        await mount();

        expectNothingToConnect();
        expect(button('Back')).toBeUndefined();

        const close = container.querySelector<HTMLButtonElement>('button[aria-label="Close"]');
        act(() => close?.click());
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('shows the notices and no Connect button on an existing account', async () => {
        const account: AccountData = {
            secureId: 'acc-1',
            provider: okta.provider,
            setupInformation: { subdomain: 'acme' },
            version: '1.0.0',
            integrationId: okta.integration_id,
        };
        api.account = account;
        await mount({ accountId: 'acc-1' });

        expectNothingToConnect();
        expect(api.updateAccount).not.toHaveBeenCalled();
    });

    it('keeps the Connect button when the marker is absent or not true', async () => {
        api.configs[okta.integration_id] = { ...signInOnlyConfig, linkedAtSignIn: false };
        await mount();
        await select('Okta');

        expect(button('Connect')).toBeDefined();
        expect(field('subdomain')).not.toBeNull();
        expect(container.textContent).toContain(SIGN_IN_NOTICE);
    });
});
