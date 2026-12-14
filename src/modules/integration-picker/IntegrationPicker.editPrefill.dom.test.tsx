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
    LegacyConnectorConfig,
} from './types';

const workday: Integration = {
    active: true,
    name: 'Workday',
    provider: 'workday',
    type: 'hris',
    version: '1.0.0',
    authentication_config_key: 'default',
    environment: 'production',
    integration_id: 'workday-id',
    logo_url: '',
};

const field = (
    key: string,
    type: ConnectorConfigField['type'],
    value?: string | number,
): ConnectorConfigField => ({
    key,
    label: key,
    type,
    required: false,
    readOnly: false,
    secret: false,
    placeholder: '',
    value,
});

const fieldsWithDefaults = [
    field('page_size', 'number', 100),
    field('region', 'text', 'eu'),
    field('tenant', 'text'),
];

const falconConfig: FalconConnectorConfig = {
    key: 'workday',
    name: 'Workday',
    type: 'custom',
    configFields: fieldsWithDefaults,
};

const legacyConfig: LegacyConnectorConfig = {
    key: 'workday',
    name: 'Workday',
    authentication: {
        default: { production: { type: 'custom', fields: fieldsWithDefaults } },
    },
};

const api = vi.hoisted(() => ({
    config: null as unknown,
    account: null as unknown,
    updateAccount: vi.fn(async () => ({ id: 'acc-1' })),
}));

vi.mock('./queries', () => ({
    getHubData: async () => ({ integrations: [workday] }),
    getConnectorConfig: async () => ({
        config: api.config,
        hub_settings: { configured_webhook_events: {}, project_settings: {} },
    }),
    getConnectorProfiles: async () => ({ profiles: [] }),
    getAccountData: async () => api.account,
    connectAccount: vi.fn(),
    updateAccount: api.updateAccount,
    createConnectionAttempt: vi.fn(),
    pollConnectionAttempt: vi.fn(),
    cancelConnectionAttempt: vi.fn(),
}));

let container: HTMLDivElement;
let root: Root;

const settle = async () => {
    for (let i = 0; i < 5; i++) {
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }
};

const mount = async (accountId?: string) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    act(() =>
        root.render(
            <QueryClientProvider client={client}>
                <IntegrationPicker
                    token="t"
                    baseUrl="http://hub.test"
                    height="600px"
                    accountId={accountId}
                />
            </QueryClientProvider>,
        ),
    );
    await settle();
};

const editAccount = async (setupInformation: Record<string, unknown>) => {
    const account: AccountData = {
        secureId: 'acc-1',
        provider: workday.provider,
        setupInformation: setupInformation as AccountData['setupInformation'],
        version: '1.0.0',
        integrationId: workday.integration_id,
    };
    api.account = account;
    await mount('acc-1');
};

const shown = (name: string) =>
    container.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value;

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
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

describe.each([
    ['Falcon', falconConfig],
    ['legacy', legacyConfig],
])('Editing an account on a %s connector', (_kind, config) => {
    beforeEach(() => {
        api.config = config;
    });

    it('shows a stored 0 instead of the connector default', async () => {
        await editAccount({ page_size: 0 });

        expect(shown('page_size')).toBe('0');
    });

    it('shows a stored empty value instead of the connector default', async () => {
        await editAccount({ region: '' });

        expect(shown('region')).toBe('');
    });

    it('shows a stored value', async () => {
        await editAccount({ page_size: 25, region: 'us', tenant: 'acme' });

        expect(shown('page_size')).toBe('25');
        expect(shown('region')).toBe('us');
        expect(shown('tenant')).toBe('acme');
    });

    it('shows the connector default for a field the account never stored', async () => {
        await editAccount({ tenant: 'acme' });

        expect(shown('page_size')).toBe('100');
        expect(shown('region')).toBe('eu');
    });

    it('saves an untouched edit without replacing the stored 0 or empty value', async () => {
        await editAccount({ page_size: 0, region: '', tenant: 'acme' });

        const connect = Array.from(container.querySelectorAll('button')).find(
            (element) => element.textContent?.trim() === 'Connect',
        );
        act(() => connect?.click());
        await settle();

        expect(api.updateAccount).toHaveBeenCalledWith(
            expect.objectContaining({ credentials: { page_size: '0', tenant: 'acme' } }),
        );
    });

    it('shows the connector default for a stored null', async () => {
        await editAccount({ region: null });

        expect(shown('region')).toBe('eu');
    });
});

describe('Editing an account whose fields the user cannot change', () => {
    beforeEach(() => {
        api.config = {
            ...falconConfig,
            configFields: [
                { ...field('webhook', 'text', 'https://hooks.test/default'), readOnly: true },
                { ...field('scope', 'text', 'all'), readOnly: true, required: true },
                { ...field('api_version', 'text', 'v2'), display: false },
                { ...field('region_code', 'text', 'eu-1'), display: false, required: true },
            ],
        };
    });

    it('shows and saves the connector value over a stored empty value', async () => {
        await editAccount({ webhook: '', scope: '', api_version: '', region_code: '' });

        expect(shown('webhook')).toBe('https://hooks.test/default');
        expect(shown('scope')).toBe('all');

        const connect = Array.from(container.querySelectorAll('button')).find(
            (element) => element.textContent?.trim() === 'Connect',
        );
        act(() => connect?.click());
        await settle();

        expect(api.updateAccount).toHaveBeenCalledWith(
            expect.objectContaining({
                credentials: {
                    webhook: 'https://hooks.test/default',
                    scope: 'all',
                    api_version: 'v2',
                    region_code: 'eu-1',
                },
            }),
        );
    });
});
