// @vitest-environment happy-dom
import { act } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupportRequirements } from '../types';
import { AuthRequirementsCallout } from './AuthRequirementsCallout';

const ENTRA_SETUP_ROLE = 'Microsoft Entra Cloud Application Administrator';
const ENTRA_CONFIG_ROLE = 'Microsoft Entra Privileged Role Administrator';

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    act(() => root.unmount());
    container.remove();
});

const renderCallout = (
    requirements?: SupportRequirements | null,
    props?: {
        integrationName?: string;
        hasFields?: boolean;
        isOAuthFlow?: boolean;
        guideUrl?: string | null;
    },
) => {
    act(() => {
        root.render(
            <AuthRequirementsCallout
                requirements={requirements}
                integrationName={props?.integrationName}
                hasFields={props?.hasFields}
                isOAuthFlow={props?.isOAuthFlow ?? true}
                guideUrl={props?.guideUrl}
            />,
        );
    });
};

const helpButton = (rootNode: ParentNode = container) =>
    rootNode.querySelector<HTMLButtonElement>('button[aria-label="About access requirements"]');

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

const deepActiveElement = (): Element | null => {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
    }
    return active;
};

describe('AuthRequirementsCallout', () => {
    it('renders the neutral hairline chip when requirements.config is present and avoids alert banners', () => {
        renderCallout({ config: 'Okta admin' });

        expect(container.querySelector('.alert-info')).toBeNull();
        expect(container.querySelector('.alert-warning')).toBeNull();
        expect(container.textContent).not.toContain('Account linking requires:');
        expect(container.querySelector('.s1-req-label')?.textContent).toBe('Requires');
        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Okta admin');
        expect(container.querySelector('svg')).not.toBeNull();

        const trigger = helpButton();
        expect(trigger).not.toBeNull();
        expect(trigger?.getAttribute('aria-expanded')).toBe('false');
        expect(trigger?.getAttribute('aria-haspopup')).toBe('dialog');
    });

    it('renders long 47-character role names and non-admin granular permissions cleanly without truncation', () => {
        expect(ENTRA_SETUP_ROLE.length).toBe(47);
        renderCallout({ config: ENTRA_SETUP_ROLE });

        const role = container.querySelector('.s1-req-role');
        expect(role?.textContent).toBe(ENTRA_SETUP_ROLE);
        expect(container.textContent).toContain(ENTRA_SETUP_ROLE);

        renderCallout(
            { config: 'Edit Organization permission' },
            { integrationName: 'Asana', hasFields: true, isOAuthFlow: false },
        );
        expect(container.querySelector('.s1-req-role')?.textContent).toBe(
            'Edit Organization permission',
        );
        act(() => helpButton()?.click());
        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(dialog?.textContent).toContain('Required access');
        expect(dialog?.textContent).toContain('Edit Organization permission');
        expect(dialog?.textContent).toContain(
            'You need this access in Asana to create or enter valid credentials.',
        );
        expect(dialog?.textContent).toContain('Enter the credentials below and click Connect.');
        expect(dialog?.textContent).toContain("Don't have this access? Ask someone who does");
        const visibleText = [
            dialog?.querySelector('.s1-req-pop-head')?.textContent,
            dialog?.querySelector('.s1-req-pop-body')?.textContent,
            dialog?.querySelector('.s1-req-handoff')?.textContent,
        ].join(' ');
        expect(visibleText).not.toMatch(/sign-in/i);
        expect(visibleText).not.toMatch(/\badmin\b/i);
        expect(visibleText).not.toMatch(/\brole\b/i);
    });

    it('trims surrounding whitespace around requirements.config', () => {
        renderCallout({ config: '  Google Workspace admin  \n' });

        expect(container.querySelector('.s1-req-role')?.textContent).toBe('Google Workspace admin');
    });

    it('surfaces only requirements.config and strictly omits requirements.setup', () => {
        renderCallout({
            setup: ENTRA_SETUP_ROLE,
            config: ENTRA_CONFIG_ROLE,
        });

        expect(container.querySelector('.s1-req-role')?.textContent).toBe(ENTRA_CONFIG_ROLE);
        expect(container.textContent).not.toContain('Profile setup requires:');
        expect(container.textContent).not.toContain(ENTRA_SETUP_ROLE);

        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(ENTRA_CONFIG_ROLE);
        expect(popover()?.textContent).not.toContain(ENTRA_SETUP_ROLE);
    });

    it('renders nothing when requirements is missing, null, or empty', () => {
        renderCallout(undefined);
        expect(container.firstChild).toBeNull();

        renderCallout(null);
        expect(container.firstChild).toBeNull();

        renderCallout({});
        expect(container.firstChild).toBeNull();
    });

    it('renders nothing when requirements.config is empty or whitespace-only', () => {
        renderCallout({ config: '' });
        expect(container.firstChild).toBeNull();

        renderCallout({ config: '   \t\n  ' });
        expect(container.firstChild).toBeNull();

        renderCallout({ config: null });
        expect(container.firstChild).toBeNull();
    });

    it('renders nothing when only requirements.setup is set', () => {
        renderCallout({ setup: ENTRA_SETUP_ROLE });

        expect(container.firstChild).toBeNull();
    });

    it('toggles the handoff popover on (?) click and closes on Escape or Close (Esc) button', () => {
        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            { integrationName: 'Microsoft Entra', hasFields: true, isOAuthFlow: true },
        );

        expect(popover()).toBeNull();

        act(() => helpButton()?.click());

        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(helpButton()?.getAttribute('aria-expanded')).toBe('true');
        expect(dialog?.textContent).toContain('Check access before connecting');
        expect(dialog?.textContent).toContain('Required access');
        expect(dialog?.textContent).toContain(ENTRA_CONFIG_ROLE);
        expect(dialog?.textContent).toContain(
            'Accounts without this access may be blocked during sign-in or fail to connect.',
        );
        expect(dialog?.textContent).toContain('What happens next');
        expect(dialog?.textContent).toContain(
            'Enter the fields below, then click Connect to sign in to Microsoft Entra and approve access.',
        );
        expect(dialog?.textContent).toContain("Don't have this access? Ask someone who does");

        act(() => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
        expect(popover()).toBeNull();
        expect(helpButton()?.getAttribute('aria-expanded')).toBe('false');
        expect(deepActiveElement()).toBe(helpButton());

        // Reopen and close via the Close (Esc) button
        act(() => helpButton()?.click());
        expect(popover()).not.toBeNull();

        const escButton = popover()?.querySelector<HTMLButtonElement>(
            'button[aria-label="Close (Esc)"]',
        );
        expect(escButton).not.toBeNull();
        act(() => escButton?.click());
        expect(popover()).toBeNull();
        expect(deepActiveElement()).toBe(helpButton());

        // Reopen and toggle shut via (?) trigger
        act(() => helpButton()?.click());
        expect(popover()).not.toBeNull();
        act(() => helpButton()?.click());
        expect(popover()).toBeNull();
    });

    it('derives Step 1 & Step 2 copy from isOAuthFlow, hasFields, and integrationName', () => {
        // OAuth + no fields + provider
        renderCallout(
            { config: 'Google Workspace admin' },
            { integrationName: 'Google Workspace', hasFields: false, isOAuthFlow: true },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Accounts without this access may be blocked during sign-in or fail to connect.',
        );
        expect(popover()?.textContent).toContain(
            'Click Connect to sign in to Google Workspace and approve access in a popup.',
        );

        // OAuth + no fields + no provider fallback
        renderCallout(
            { config: 'Google Workspace admin' },
            { hasFields: false, isOAuthFlow: true },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Click Connect to sign in and approve access in a popup.',
        );

        // OAuth + fields + provider
        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            { integrationName: 'Microsoft Entra', hasFields: true, isOAuthFlow: true },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Enter the fields below, then click Connect to sign in to Microsoft Entra and approve access.',
        );

        // OAuth + fields + no provider fallback
        renderCallout({ config: ENTRA_CONFIG_ROLE }, { hasFields: true, isOAuthFlow: true });
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Enter the fields below, then click Connect to sign in and approve access.',
        );

        // Non-OAuth + fields + provider (API Key / token / client credentials)
        renderCallout(
            { config: 'Edit Organization permission' },
            { integrationName: 'HubSpot', hasFields: true, isOAuthFlow: false },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'You need this access in HubSpot to create or enter valid credentials.',
        );
        expect(popover()?.textContent).toContain('Enter the credentials below and click Connect.');
        expect(popover()?.textContent).not.toContain('sign-in');

        // Non-OAuth + no provider fallback
        renderCallout(
            { config: 'Edit Organization permission' },
            { hasFields: true, isOAuthFlow: false },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'You need this access to create or enter valid credentials.',
        );

        // Non-OAuth + no fields -> "Click Connect to continue." (no "below")
        renderCallout(
            { config: 'Edit Organization permission' },
            { integrationName: 'Asana', hasFields: false, isOAuthFlow: false },
        );
        act(() => helpButton()?.click());
        const step2Note = popover()?.querySelectorAll('.s1-req-step-note')[1]?.textContent;
        expect(step2Note).toBe('Click Connect to continue.');
        expect(step2Note).not.toContain('below');
    });

    it('handles Shadow DOM clicks via composedPath without closing on inner clicks and closes on outside mousedown', () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const shadowRoot = host.attachShadow({ mode: 'open' });
        const shadowMount = document.createElement('div');
        shadowRoot.appendChild(shadowMount);
        const shadowReactRoot = createRoot(shadowMount);

        const outsideButton = document.createElement('button');
        outsideButton.textContent = 'Outside page button';
        document.body.appendChild(outsideButton);

        try {
            act(() => {
                shadowReactRoot.render(
                    <AuthRequirementsCallout
                        requirements={{ config: ENTRA_CONFIG_ROLE }}
                        integrationName="Microsoft Entra"
                        hasFields={false}
                        isOAuthFlow={true}
                        guideUrl="https://docs.stackone.com/connectors/microsoftentra"
                    />,
                );
            });

            const trigger = helpButton(shadowRoot);
            expect(trigger).not.toBeNull();
            act(() => trigger?.click());

            const dialog = popover();
            expect(dialog).not.toBeNull();

            // Mousedown inside the portaled popover must keep it open
            const bodyEl = dialog?.querySelector<HTMLElement>('.s1-req-pop-body');
            expect(bodyEl).not.toBeNull();
            act(() => {
                bodyEl?.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true, composed: true }),
                );
                bodyEl?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
            });
            expect(popover()).not.toBeNull();

            // Mousedown outside both the trigger ShadowRoot and popover ShadowRoot closes it
            act(() => {
                outsideButton.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true, composed: true }),
                );
                outsideButton.click();
            });
            expect(popover()).toBeNull();
        } finally {
            act(() => shadowReactRoot.unmount());
            host.remove();
            outsideButton.remove();
        }
    });

    it('copies OAuth and non-OAuth request messages, announces aria-live status, resets after 2s, and preserves focus in execCommand fallback', async () => {
        vi.useFakeTimers();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });

        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            {
                integrationName: 'Microsoft Entra',
                hasFields: true,
                isOAuthFlow: true,
                guideUrl: 'https://docs.stackone.com/connectors/microsoftentra',
            },
        );

        act(() => helpButton()?.click());
        const findCopyButton = () =>
            Array.from(popover()?.querySelectorAll('button') ?? []).find(
                (btn) =>
                    btn.textContent?.includes('Copy request message') ||
                    btn.textContent?.includes('Copied!') ||
                    btn.textContent?.includes("Couldn't copy"),
            );
        const copyButton = findCopyButton();
        expect(copyButton).toBeDefined();

        const liveRegion = popover()?.querySelector<HTMLElement>('[aria-live="polite"]');
        expect(liveRegion?.textContent).toBe('');

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
        });

        expect(writeText).toHaveBeenCalledWith(
            `Hi! Could you help connect our Microsoft Entra account? It requires: ${ENTRA_CONFIG_ROLE}. Setup guide: https://docs.stackone.com/connectors/microsoftentra`,
        );
        expect(copyButton?.textContent).toContain('Copied!');
        expect(liveRegion?.textContent).toBe('Request message copied to clipboard.');

        act(() => {
            vi.advanceTimersByTime(2000);
        });
        expect(copyButton?.textContent).toContain('Copy request message');
        expect(liveRegion?.textContent).toBe('');

        // Fallback when clipboard.writeText rejects: execCommand steals focus via textarea,
        // and finally must restore focus to copyButton so Malachite Popover stays open.
        writeText.mockRejectedValueOnce(new Error('Clipboard blocked'));
        const execCommand = vi.fn(() => true);
        Object.defineProperty(document, 'execCommand', {
            configurable: true,
            value: execCommand,
        });

        act(() => {
            copyButton?.focus();
        });
        expect(deepActiveElement()).toBe(copyButton);

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
            await Promise.resolve();
        });

        expect(execCommand).toHaveBeenCalledWith('copy');
        expect(popover()).not.toBeNull();
        expect(findCopyButton()?.textContent).toContain('Copied!');
        expect(deepActiveElement()).toBe(copyButton);

        // Non-OAuth copy message phrasing
        renderCallout(
            { config: 'Edit Organization permission' },
            {
                integrationName: 'Asana',
                hasFields: true,
                isOAuthFlow: false,
            },
        );
        act(() => helpButton()?.click());
        const nonOAuthCopyButton = findCopyButton();
        expect(nonOAuthCopyButton).toBeDefined();

        await act(async () => {
            nonOAuthCopyButton?.click();
            await Promise.resolve();
        });

        expect(writeText).toHaveBeenLastCalledWith(
            'Hi! Could you help connect our Asana account? Setting up the credentials requires: Edit Organization permission.',
        );
    });

    it("surfaces Couldn't copy state and aria-live announcement for 2s when both clipboard paths fail", async () => {
        vi.useFakeTimers();
        const writeText = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });
        const execCommand = vi.fn(() => false);
        Object.defineProperty(document, 'execCommand', {
            configurable: true,
            value: execCommand,
        });

        renderCallout(
            { config: 'Edit Organization permission' },
            { integrationName: 'Asana', hasFields: true, isOAuthFlow: false },
        );

        act(() => helpButton()?.click());
        const copyButton = Array.from(popover()?.querySelectorAll('button') ?? []).find((btn) =>
            btn.textContent?.includes('Copy request message'),
        );
        expect(copyButton).toBeDefined();
        const liveRegion = popover()?.querySelector<HTMLElement>('[aria-live="polite"]');

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
            await Promise.resolve();
        });

        expect(copyButton?.getAttribute('data-copy-state')).toBe('error');
        expect(copyButton?.textContent).toContain("Couldn't copy");
        expect(liveRegion?.textContent).toBe('Could not copy request message.');

        act(() => {
            vi.advanceTimersByTime(2000);
        });

        expect(copyButton?.getAttribute('data-copy-state')).toBe('idle');
        expect(copyButton?.textContent).toContain('Copy request message');
        expect(liveRegion?.textContent).toBe('');
    });

    it('guards async clipboard resolution against closing or context changes before writeText settles', async () => {
        let resolveCopy!: () => void;
        const writeText = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    resolveCopy = resolve;
                }),
        );
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: { writeText },
        });

        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            { integrationName: 'Microsoft Entra', hasFields: true },
        );

        act(() => helpButton()?.click());
        const copyButton = Array.from(popover()?.querySelectorAll('button') ?? []).find((btn) =>
            btn.textContent?.includes('Copy request message'),
        );
        expect(copyButton).toBeDefined();

        act(() => {
            copyButton?.click();
        });

        // Switch connector before clipboard promise resolves -> closes popover and invalidates copy
        renderCallout(
            { config: 'Google Workspace admin' },
            { integrationName: 'Google Workspace', hasFields: false },
        );

        await act(async () => {
            resolveCopy();
            await Promise.resolve();
        });

        act(() => helpButton()?.click());
        const newCopyButton = Array.from(popover()?.querySelectorAll('button') ?? []).find((btn) =>
            btn.textContent?.includes('Copy request message'),
        );
        expect(newCopyButton?.textContent).toContain('Copy request message');
    });

    it('renders Setup guide external link only when guideUrl is a valid https:// URL', () => {
        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            {
                integrationName: 'Microsoft Entra',
                guideUrl: 'https://docs.stackone.com/connectors/microsoftentra',
            },
        );
        act(() => helpButton()?.click());

        const link = popover()?.querySelector<HTMLAnchorElement>('a.s1-req-guide-link');
        expect(link).not.toBeNull();
        expect(link?.getAttribute('href')).toBe(
            'https://docs.stackone.com/connectors/microsoftentra',
        );
        expect(link?.getAttribute('target')).toBe('_blank');
        expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
        expect(link?.textContent).toContain('Setup guide');

        for (const unsafeUrl of [
            undefined,
            null,
            '',
            'http://docs.stackone.com/insecure',
            'javascript:alert(1)',
            'data:text/html,<script>alert(1)</script>',
            '/relative/path',
        ]) {
            renderCallout(
                { config: ENTRA_CONFIG_ROLE },
                { integrationName: 'Microsoft Entra', guideUrl: unsafeUrl },
            );
            if (!popover()) {
                act(() => helpButton()?.click());
            }
            const dialog = popover();
            expect(dialog).not.toBeNull();
            expect(dialog?.querySelector('a.s1-req-guide-link')).toBeNull();
        }
    });
});
