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
        guideUrl?: string | null;
    },
) => {
    act(() => {
        root.render(
            <AuthRequirementsCallout
                requirements={requirements}
                integrationName={props?.integrationName}
                hasFields={props?.hasFields}
                guideUrl={props?.guideUrl}
            />,
        );
    });
};

const helpButton = (rootNode: ParentNode = container) =>
    rootNode.querySelector<HTMLButtonElement>('button[aria-label="About role requirements"]');

const popover = (rootNode: ParentNode = container) =>
    rootNode.querySelector<HTMLElement>('[role="dialog"]');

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

    it('renders long 47-character role names cleanly without truncation', () => {
        expect(ENTRA_SETUP_ROLE.length).toBe(47);
        renderCallout({ config: ENTRA_SETUP_ROLE });

        const role = container.querySelector('.s1-req-role');
        expect(role?.textContent).toBe(ENTRA_SETUP_ROLE);
        expect(container.textContent).toContain(ENTRA_SETUP_ROLE);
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

    it('toggles the handoff popover on (?) click and closes on Escape or Esc button', () => {
        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            { integrationName: 'Microsoft Entra', hasFields: true },
        );

        expect(popover()).toBeNull();

        act(() => helpButton()?.click());

        const dialog = popover();
        expect(dialog).not.toBeNull();
        expect(helpButton()?.getAttribute('aria-expanded')).toBe('true');
        expect(dialog?.textContent).toContain('Check access before connecting');
        expect(dialog?.textContent).toContain('Required role');
        expect(dialog?.textContent).toContain(ENTRA_CONFIG_ROLE);
        expect(dialog?.textContent).toContain('Non-admin accounts are blocked during sign-in.');
        expect(dialog?.textContent).toContain('What happens next');
        expect(dialog?.textContent).toContain(
            'Enter the fields below, then sign in to approve access.',
        );
        expect(dialog?.textContent).toContain('Not an admin? Ask someone who is');

        act(() => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });
        expect(popover()).toBeNull();
        expect(helpButton()?.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(helpButton());

        // Reopen and close via the Esc close button
        act(() => helpButton()?.click());
        expect(popover()).not.toBeNull();

        const escButton = popover()?.querySelector<HTMLButtonElement>('button[aria-label="Close"]');
        expect(escButton).not.toBeNull();
        act(() => escButton?.click());
        expect(popover()).toBeNull();

        // Reopen and toggle shut via (?) trigger
        act(() => helpButton()?.click());
        expect(popover()).not.toBeNull();
        act(() => helpButton()?.click());
        expect(popover()).toBeNull();
    });

    it('derives Step 2 copy from hasFields and integrationName', () => {
        renderCallout(
            { config: 'Google Workspace admin' },
            { integrationName: 'Google Workspace', hasFields: false },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Sign in to Google Workspace and approve permissions in a popup.',
        );

        renderCallout({ config: 'Google Workspace admin' }, { hasFields: false });
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain('Sign in and approve permissions in a popup.');

        renderCallout(
            { config: ENTRA_CONFIG_ROLE },
            { integrationName: 'Microsoft Entra', hasFields: true },
        );
        act(() => helpButton()?.click());
        expect(popover()?.textContent).toContain(
            'Enter the fields below, then sign in to approve access.',
        );
    });

    it('handles Shadow DOM clicks via composedPath without closing on inner clicks and closes on outside clicks', () => {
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
                        guideUrl="https://docs.stackone.com/connectors/microsoftentra"
                    />,
                );
            });

            const trigger = helpButton(shadowRoot);
            expect(trigger).not.toBeNull();
            act(() => trigger?.click());

            const dialog = popover(shadowRoot);
            expect(dialog).not.toBeNull();

            // Click inside the popover inside Shadow DOM (e.g. step body) must keep it open
            const bodyEl = dialog?.querySelector<HTMLElement>('.s1-req-pop-body');
            expect(bodyEl).not.toBeNull();
            act(() => {
                bodyEl?.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true, composed: true }),
                );
                bodyEl?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
            });
            expect(popover(shadowRoot)).not.toBeNull();

            // Click outside the Shadow DOM host closes it
            act(() => {
                outsideButton.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true, composed: true }),
                );
                outsideButton.click();
            });
            expect(popover(shadowRoot)).toBeNull();
        } finally {
            act(() => shadowReactRoot.unmount());
            host.remove();
            outsideButton.remove();
        }
    });

    it('copies admin handoff message on click, shows Copied! for 2s, and supports execCommand fallback', async () => {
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
                guideUrl: 'https://docs.stackone.com/connectors/microsoftentra',
            },
        );

        act(() => helpButton()?.click());
        const copyButton = Array.from(popover()?.querySelectorAll('button') ?? []).find((btn) =>
            btn.textContent?.includes('Copy message for admin'),
        );
        expect(copyButton).toBeDefined();

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
        });

        expect(writeText).toHaveBeenCalledWith(
            `Hi! Could you help connect our Microsoft Entra account? It requires ${ENTRA_CONFIG_ROLE} access to approve permissions. Setup guide: https://docs.stackone.com/connectors/microsoftentra`,
        );
        expect(copyButton?.textContent).toContain('Copied!');

        act(() => {
            vi.advanceTimersByTime(2000);
        });
        expect(copyButton?.textContent).toContain('Copy message for admin');

        // Fallback when clipboard.writeText rejects
        writeText.mockRejectedValueOnce(new Error('Clipboard blocked'));
        const execCommand = vi.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', {
            configurable: true,
            value: execCommand,
        });

        await act(async () => {
            copyButton?.click();
            await Promise.resolve();
        });

        expect(execCommand).toHaveBeenCalledWith('copy');
        expect(copyButton?.textContent).toContain('Copied!');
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
