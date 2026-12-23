// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntegrationPicker } from './IntegrationPicker';
import type { FalconConnectorConfig, Integration } from './types';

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

const config = (name: string, type: FalconConnectorConfig['type']): FalconConnectorConfig => ({
    key: name.toLowerCase(),
    name,
    type,
    configFields: [],
});

const configs: Record<string, FalconConnectorConfig> = {
    'workday-id': config('Workday', 'custom'),
    'workday-2-id': config('Workday', 'custom'),
    'bamboohr-id': config('BambooHR', 'custom'),
    'slack-id': config('Slack', 'oauth2'),
};

const api = vi.hoisted(() => ({
    getHubData: vi.fn(),
    getConnectorProfiles: vi.fn(),
    connectAccount: vi.fn(),
    createConnectionAttempt: vi.fn(),
    pollConnectionAttempt: vi.fn(),
    cancelConnectionAttempt: vi.fn(async () => null),
}));

vi.mock('./queries', () => ({
    getConnectorConfig: async (_baseUrl: string, _token: string, id: string) => ({
        config: configs[id],
        hub_settings: { configured_webhook_events: {}, project_settings: {} },
    }),
    getAccountData: async () => null,
    updateAccount: vi.fn(),
    ...api,
}));

const deferred = <T,>() => {
    let resolve!: (value: T) => void;
    let reject!: (error: Error) => void;
    const promise = new Promise<T>((onResolve, onReject) => {
        resolve = onResolve;
        reject = onReject;
    });
    return { promise, resolve, reject };
};

const pending = { status: 'pending', account: null, error: null };
const cancelled = { status: 'cancelled', account: null, error: null };
const authenticated = (id: string) => ({ status: 'authenticated', account: { id }, error: null });

let container: HTMLDivElement;
let root: Root;
let popups: Array<{ url: string; closed: boolean; close: () => void; focus: () => void }>;
let client: QueryClient;
const onSuccess = vi.fn();

const wait = (ms: number) =>
    act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });

const button = (text: string) => {
    const found = Array.from(container.querySelectorAll('button')).find((element) =>
        element.textContent?.includes(text),
    );
    if (!found) throw new Error(`no button "${text}" in: ${container.textContent}`);
    return found;
};

const click = async (text: string) => {
    act(() => button(text).click());
    await wait(0);
};

const cancel = async () => {
    await wait(5000);
    await click('Cancel and start over');
};

const attemptInUrl = (url: string) => new URL(url).searchParams.get('connection_attempt_id');

beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetAllMocks();
    api.getHubData.mockResolvedValue({
        integrations: [integration('Workday'), integration('BambooHR'), integration('Slack')],
    });
    api.getConnectorProfiles.mockResolvedValue({ profiles: [] });
    api.cancelConnectionAttempt.mockResolvedValue(null);
    api.pollConnectionAttempt.mockResolvedValue(pending);
    popups = [];
    vi.spyOn(window, 'open').mockImplementation((url) => {
        const popup = {
            url: String(url),
            closed: false,
            close: () => {
                popup.closed = true;
            },
            focus: vi.fn(),
        };
        popups.push(popup);
        return popup as unknown as Window;
    });
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    act(() =>
        root.render(
            <QueryClientProvider client={client}>
                <IntegrationPicker
                    token="t"
                    baseUrl="http://hub.test"
                    height="600px"
                    onSuccess={onSuccess}
                />
            </QueryClientProvider>,
        ),
    );
    await wait(0);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
});

describe('An OAuth connection attempt still being created', () => {
    it('opens no login window once the user has cancelled, and is cancelled on the server', async () => {
        const creation = deferred<{ id: string }>();
        api.createConnectionAttempt.mockReturnValueOnce(creation.promise);
        await click('Slack');
        await click('Connect');
        await cancel();

        creation.resolve({ id: 'first' });
        await wait(0);

        expect(popups).toEqual([]);
        expect(api.cancelConnectionAttempt).toHaveBeenCalledWith('http://hub.test', 't', 'first');
        await wait(4000);
        expect(api.pollConnectionAttempt).not.toHaveBeenCalled();
    });

    it('opens no login window once the hub is gone, and is cancelled on the server', async () => {
        const creation = deferred<{ id: string }>();
        api.createConnectionAttempt.mockReturnValueOnce(creation.promise);
        await click('Slack');
        await click('Connect');
        act(() => root.render(null));

        creation.resolve({ id: 'first' });
        await wait(4000);

        expect(popups).toEqual([]);
        expect(api.cancelConnectionAttempt).toHaveBeenCalledWith('http://hub.test', 't', 'first');
        expect(api.pollConnectionAttempt).not.toHaveBeenCalled();
    });

    it('shows no error when it fails after the user has cancelled', async () => {
        const creation = deferred<{ id: string }>();
        api.createConnectionAttempt.mockReturnValueOnce(creation.promise);
        await click('Slack');
        await click('Connect');
        await cancel();

        creation.reject(new Error('timeout'));
        await wait(0);

        expect(container.textContent).not.toContain('Could not create a connection attempt');
    });
});

describe('A late poll answer for a cancelled OAuth attempt', () => {
    const cancelThenConnectAgain = async () => {
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'second' });
        await cancel();
        await click('Connect');
        expect(attemptInUrl(popups[1].url)).toBe('second');
    };

    it('leaves the login window of the next attempt open and still completes it', async () => {
        const latePoll = deferred<typeof cancelled>();
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        api.pollConnectionAttempt.mockReturnValueOnce(latePoll.promise);
        await click('Slack');
        await click('Connect');
        await cancelThenConnectAgain();

        latePoll.resolve(cancelled);
        await wait(0);

        expect(popups[1].closed).toBe(false);
        expect(container.textContent).toContain('Connecting to Slack');

        api.pollConnectionAttempt.mockResolvedValue(authenticated('acc-2'));
        await wait(2000);
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-2', provider: 'slack' });
    });

    it('leaves it open when the answer comes from the check made as the first window closed', async () => {
        const closeCheck = deferred<ReturnType<typeof authenticated>>();
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        await click('Slack');
        await click('Connect');
        await wait(2500);
        api.pollConnectionAttempt.mockReturnValueOnce(closeCheck.promise);
        popups[0].closed = true;
        await wait(500);
        await cancelThenConnectAgain();

        closeCheck.resolve(authenticated('acc-1'));
        await wait(0);

        expect(popups[1].closed).toBe(false);
        expect(container.textContent).toContain('Connecting to Slack');
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'slack' });
    });

    it('is reported to the host when the login completed just before Cancel', async () => {
        const latePoll = deferred<ReturnType<typeof authenticated>>();
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        api.pollConnectionAttempt.mockReturnValueOnce(latePoll.promise);
        await click('Slack');
        await click('Connect');
        await cancel();

        latePoll.resolve(authenticated('acc-1'));
        await wait(0);

        expect(button('Connect')).toBeDefined();
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'slack' });
    });

    it('is reported once when the poll and the check of the closed window both see it', async () => {
        const poll = deferred<ReturnType<typeof authenticated>>();
        const closeCheck = deferred<ReturnType<typeof authenticated>>();
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        api.pollConnectionAttempt
            .mockReturnValueOnce(poll.promise)
            .mockReturnValueOnce(closeCheck.promise);
        await click('Slack');
        await click('Connect');
        await wait(2500);
        popups[0].closed = true;
        await wait(500);
        expect(api.pollConnectionAttempt).toHaveBeenCalledTimes(2);

        poll.resolve(authenticated('acc-1'));
        closeCheck.resolve(authenticated('acc-1'));
        await wait(0);

        expect(onSuccess).toHaveBeenCalledOnce();
    });
});

describe('A connect whose wait ended because the connector list failed to refresh', () => {
    const failRefresh = async () => {
        api.getHubData.mockRejectedValue(new Error('offline'));
        void client.refetchQueries({ queryKey: ['hubData'] });
        await wait(10_000);
    };

    it('is abandoned by Back', async () => {
        const creation = deferred<{ id: string }>();
        api.createConnectionAttempt.mockReturnValueOnce(creation.promise);
        await click('Slack');
        await click('Connect');
        await failRefresh();
        await click('Back');

        creation.resolve({ id: 'first' });
        await wait(0);

        expect(popups).toEqual([]);
        expect(api.cancelConnectionAttempt).toHaveBeenCalledWith('http://hub.test', 't', 'first');
    });

    it('has its login window closed by Back', async () => {
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        await click('Slack');
        await click('Connect');
        await failRefresh();
        await click('Back');

        expect(popups[0].closed).toBe(true);
        expect(api.cancelConnectionAttempt).toHaveBeenCalledWith('http://hub.test', 't', 'first');
    });

    it('is replaced by the next Connect before that one has an attempt', async () => {
        const latePoll = deferred<typeof cancelled>();
        const creation = deferred<{ id: string }>();
        api.createConnectionAttempt.mockResolvedValueOnce({ id: 'first' });
        api.pollConnectionAttempt.mockReturnValueOnce(latePoll.promise);
        await click('Slack');
        await click('Connect');
        await wait(2000);
        await failRefresh();
        api.createConnectionAttempt.mockReturnValueOnce(creation.promise);
        await click('Connect');

        expect(popups[0].closed).toBe(true);
        expect(api.cancelConnectionAttempt).toHaveBeenCalledWith('http://hub.test', 't', 'first');

        latePoll.resolve(cancelled);
        await wait(0);
        creation.resolve({ id: 'second' });
        await wait(0);
        expect(attemptInUrl(popups[1].url)).toBe('second');
        expect(popups[1].closed).toBe(false);
    });
});

describe('A late answer to submitted credentials', () => {
    const submitWorkdayAndCancel = async () => {
        const request = deferred<{ id: string }>();
        api.connectAccount.mockReturnValueOnce(request.promise);
        await click('Workday');
        await click('Connect');
        await cancel();
        return request;
    };

    it('is reported to the host but not shown as the success of another connector', async () => {
        const request = await submitWorkdayAndCancel();
        await click('Back');

        request.resolve({ id: 'acc-1' });
        await wait(0);
        await click('BambooHR');

        expect(container.textContent).not.toContain('Connection Successful');
        expect(button('Connect')).toBeDefined();
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'workday' });
    });

    it('is reported to the host but not shown on another profile', async () => {
        const profile = (id: string, name: string) => ({
            ...integration('Workday'),
            integration_id: id,
            profile_name: name,
            is_default: false,
            authentication_config_label: null,
        });
        api.getConnectorProfiles.mockResolvedValue({
            profiles: [profile('workday-id', 'Main'), profile('workday-2-id', 'Sandbox')],
        });
        const request = await submitWorkdayAndCancel();
        act(() =>
            container.querySelector<HTMLButtonElement>('button[aria-label="Profile"]')?.click(),
        );
        await wait(0);
        const option = Array.from(
            document.querySelectorAll<HTMLButtonElement>('[data-dropdown-option]'),
        ).find((element) => element.textContent?.includes('Sandbox'));
        expect(option).toBeDefined();
        act(() => option?.click());
        await wait(0);

        request.resolve({ id: 'acc-1' });
        await wait(0);

        expect(container.textContent).not.toContain('Connection Successful');
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'workday' });
    });

    it('is reported to the host after the hub is gone', async () => {
        const request = await submitWorkdayAndCancel();
        act(() => root.render(null));

        request.resolve({ id: 'acc-1' });
        await wait(0);

        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'workday' });
    });

    it('still shows success on the connector it was for', async () => {
        const request = await submitWorkdayAndCancel();

        request.resolve({ id: 'acc-1' });
        await wait(0);

        expect(container.textContent).toContain('successfully connected to Workday');
        expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ id: 'acc-1', provider: 'workday' });
    });

    it('shows no error on another connector', async () => {
        const request = await submitWorkdayAndCancel();
        await click('Back');
        await click('BambooHR');

        request.reject(new Error('Invalid Workday tenant'));
        await wait(0);

        expect(button('Connect')).toBeDefined();
        expect(container.textContent).not.toContain('Please try again later');
    });

    it('does not end the wait of the submission that replaced it', async () => {
        const request = await submitWorkdayAndCancel();
        api.connectAccount.mockReturnValueOnce(deferred().promise);
        await click('Connect');

        request.reject(new Error('Invalid Workday tenant'));
        await wait(0);

        expect(container.textContent).toContain('Connecting to Workday');
    });
});
