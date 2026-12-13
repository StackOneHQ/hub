import { ArrowUpRightIcon, CheckIcon, CopyIcon, KeyIcon, Popover } from '@stackone/malachite';
import type React from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { SupportRequirements } from '../types';

const COPY_RESET_MS = 2000;

type CopyStatus = 'idle' | 'copied' | 'error';

const CHIP_STYLES = `
.s1-req-wrap {
    width: 100%;
    font-family: inherit;
}
.s1-req-chip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 36px;
    padding: 7px 9px 7px 11px;
    background: var(--malachite-card-background, rgb(255, 255, 255));
    border: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    border-radius: var(--malachite-radius-10, 10px);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
    box-sizing: border-box;
}
.s1-req-chip-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1;
}
.s1-req-key-icon {
    color: var(--malachite-text-secondary, rgb(115, 115, 115));
    flex-shrink: 0;
}
.s1-req-copy {
    font-size: 12px;
    line-height: 1.4;
    min-width: 0;
    overflow-wrap: anywhere;
}
.s1-req-label {
    color: var(--malachite-text-secondary, rgb(115, 115, 115));
    font-weight: 500;
    margin-right: 4px;
}
.s1-req-role {
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
    font-weight: 600;
}
.s1-req-help-btn {
    width: 20px;
    height: 20px;
    border-radius: 999px;
    border: 1px solid var(--malachite-card-border, rgb(226, 226, 226));
    background: var(--malachite-card-sunken-background, rgb(250, 250, 250));
    color: var(--malachite-pillbutton-static-foreground, rgb(76, 75, 75));
    font-family: inherit;
    font-size: 11px;
    font-weight: 650;
    line-height: 1;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.s1-req-help-btn:hover {
    background: var(--malachite-pillbutton-background, rgb(241, 241, 241));
    border-color: var(--malachite-primary-border-hover, rgb(186, 186, 186));
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
}
.s1-req-help-btn[aria-expanded="true"] {
    background: var(--malachite-card-foreground, rgb(10, 10, 10));
    border-color: var(--malachite-card-foreground, rgb(10, 10, 10));
    color: var(--malachite-card-background, rgb(255, 255, 255));
}
.s1-req-help-btn:focus-visible {
    outline: 2px solid var(--malachite-card-foreground, rgb(10, 10, 10));
    outline-offset: 2px;
}
`;

const POPOVER_STYLES = `
.s1-req-pop-panel {
    width: 324px;
    max-width: calc(100vw - 16px);
    text-align: left;
    box-sizing: border-box;
    font-family: inherit;
}
.s1-req-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 13px 8px;
    border-bottom: 1px solid var(--malachite-card-subtle-divider, rgb(241, 241, 241));
}
.s1-req-pop-title {
    font-size: 12.5px;
    font-weight: 650;
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
    line-height: 1.3;
}
.s1-req-esc-btn {
    font-family: inherit;
    font-size: 10px;
    font-weight: 550;
    color: var(--malachite-text-secondary, rgb(115, 115, 115));
    border: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    background: var(--malachite-card-sunken-background, rgb(250, 250, 250));
    border-radius: 4px;
    padding: 1px 5px;
    line-height: 1.4;
    cursor: pointer;
    flex-shrink: 0;
}
.s1-req-esc-btn:hover {
    background: var(--malachite-pillbutton-background, rgb(241, 241, 241));
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
}
.s1-req-pop-body {
    padding: 10px 13px;
    display: flex;
    flex-direction: column;
    gap: 9px;
}
.s1-req-step {
    display: flex;
    align-items: flex-start;
    gap: 8px;
}
.s1-req-step-num {
    width: 18px;
    height: 18px;
    border-radius: 6px;
    background: var(--malachite-pillbutton-background, rgb(244, 244, 245));
    color: var(--malachite-pillbutton-static-foreground, rgb(63, 63, 70));
    font-size: 10px;
    font-weight: 650;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
}
.s1-req-step-content {
    min-width: 0;
    flex: 1;
}
.s1-req-kicker {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--malachite-text-secondary, rgb(115, 115, 115));
    text-transform: uppercase;
    letter-spacing: 0.03em;
    line-height: 1.3;
}
.s1-req-step-role {
    font-size: 12px;
    font-weight: 600;
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
    line-height: 1.35;
    overflow-wrap: anywhere;
    margin-top: 1px;
}
.s1-req-step-note {
    font-size: 11.5px;
    color: var(--malachite-pillbutton-static-foreground, rgb(76, 75, 75));
    line-height: 1.38;
    margin-top: 2px;
}
.s1-req-handoff {
    background: var(--malachite-card-sunken-background, rgb(250, 250, 250));
    border-top: 1px solid var(--malachite-card-subtle-divider, rgb(241, 241, 241));
    border-bottom-left-radius: 11px;
    border-bottom-right-radius: 11px;
    padding: 10px 13px 11px;
    display: flex;
    flex-direction: column;
    gap: 7px;
}
.s1-req-handoff-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
    line-height: 1.3;
}
.s1-req-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 1px;
}
.s1-req-copy-btn {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid var(--malachite-secondary-background, rgb(23, 23, 23));
    background: var(--malachite-secondary-background, rgb(23, 23, 23));
    color: var(--malachite-secondary-foreground, rgb(255, 255, 255));
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.3;
    cursor: pointer;
    transition: opacity 140ms ease, background-color 140ms ease, border-color 140ms ease;
}
.s1-req-copy-btn:hover {
    opacity: 0.9;
}
.s1-req-copy-btn[data-copy-state="copied"] {
    background: rgb(2, 122, 66);
    border-color: rgb(2, 122, 66);
    color: rgb(255, 255, 255);
}
.s1-req-copy-btn[data-copy-state="error"] {
    background: rgb(180, 35, 24);
    border-color: rgb(180, 35, 24);
    color: rgb(255, 255, 255);
}
.s1-req-guide-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 9px;
    border-radius: 8px;
    border: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    background: var(--malachite-card-background, rgb(255, 255, 255));
    color: var(--malachite-card-foreground, rgb(10, 10, 10));
    font-size: 11.5px;
    font-weight: 550;
    line-height: 1.3;
    text-decoration: none;
    white-space: nowrap;
}
.s1-req-guide-link:hover {
    background: var(--malachite-pillbutton-background, rgb(245, 245, 245));
}
.s1-req-esc-btn:focus-visible,
.s1-req-copy-btn:focus-visible,
.s1-req-guide-link:focus-visible {
    outline: 2px solid var(--malachite-card-foreground, rgb(10, 10, 10));
    outline-offset: 2px;
}
.s1-req-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
`;

export interface AuthRequirementsCalloutProps {
    requirements?: SupportRequirements | null;
    integrationName?: string;
    hasFields?: boolean;
    isOAuthFlow: boolean;
    guideUrl?: string | null;
}

export const trimmedConfigRequirement = (requirements?: SupportRequirements | null): string => {
    const config = requirements?.config;
    return typeof config === 'string' ? config.trim() : '';
};

export const safeHttpsUrl = (url?: string | null): string | null => {
    if (typeof url !== 'string') {
        return null;
    }
    const trimmed = url.trim();
    if (!trimmed) {
        return null;
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' ? parsed.toString() : null;
    } catch {
        return null;
    }
};

export const buildAdminHandoffMessage = ({
    config,
    integrationName,
    isOAuthFlow,
    guideUrl,
}: {
    config: string;
    integrationName?: string;
    isOAuthFlow: boolean;
    guideUrl?: string | null;
}): string => {
    const provider = typeof integrationName === 'string' ? integrationName.trim() : '';
    const subject = provider ? `our ${provider} account` : 'this account';
    const base = isOAuthFlow
        ? `Hi! Could you help connect ${subject}? It requires: ${config}.`
        : `Hi! Could you help connect ${subject}? Setting up the credentials requires: ${config}.`;
    return guideUrl ? `${base} Setup guide: ${guideUrl}` : base;
};

const getDeepActiveElement = (): HTMLElement | null => {
    if (typeof document === 'undefined') {
        return null;
    }
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
    }
    return active instanceof HTMLElement ? active : null;
};

const copyToClipboard = async (text: string): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Fall back to execCommand when Clipboard API is blocked (e.g. iframe / permissions)
        }
    }
    if (typeof document !== 'undefined') {
        const previousActive = getDeepActiveElement();
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            return document.execCommand('copy');
        } catch {
            return false;
        } finally {
            textarea.remove();
            previousActive?.focus({ preventScroll: true });
        }
    }
    return false;
};

const buildStep1Note = (isOAuthFlow: boolean, provider: string): string => {
    if (isOAuthFlow) {
        return 'Accounts without this access may be blocked during sign-in or fail to connect.';
    }
    return provider
        ? `You need this access in ${provider} to create or enter valid credentials.`
        : 'You need this access to create or enter valid credentials.';
};

const buildStep2Note = (isOAuthFlow: boolean, hasFields: boolean, provider: string): string => {
    if (!isOAuthFlow) {
        return hasFields
            ? 'Enter the credentials below and click Connect.'
            : 'Click Connect to continue.';
    }
    if (hasFields) {
        return provider
            ? `Enter the fields below, then click Connect to sign in to ${provider} and approve access.`
            : 'Enter the fields below, then click Connect to sign in and approve access.';
    }
    return provider
        ? `Click Connect to sign in to ${provider} and approve access in a popup.`
        : 'Click Connect to sign in and approve access in a popup.';
};

const copyButtonText = (copyStatus: CopyStatus): string => {
    switch (copyStatus) {
        case 'copied':
            return 'Copied!';
        case 'error':
            return "Couldn't copy";
        default:
            return 'Copy request message';
    }
};

const copyLiveAnnouncement = (copyStatus: CopyStatus): string => {
    switch (copyStatus) {
        case 'copied':
            return 'Request message copied to clipboard.';
        case 'error':
            return 'Could not copy request message.';
        default:
            return '';
    }
};

export const AuthRequirementsCallout: React.FC<AuthRequirementsCalloutProps> = ({
    requirements,
    integrationName,
    hasFields = false,
    isOAuthFlow,
    guideUrl,
}) => {
    const config = trimmedConfigRequirement(requirements);
    const safeGuideUrl = safeHttpsUrl(guideUrl);
    const provider = typeof integrationName === 'string' ? integrationName.trim() : '';

    const [isOpen, setIsOpen] = useState(false);
    const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

    const copyResetTimerRef = useRef<number | null>(null);
    const isMountedRef = useRef(false);
    const isOpenRef = useRef(isOpen);
    isOpenRef.current = isOpen;

    const contextKey = `${config}\0${provider}\0${String(hasFields)}\0${String(isOAuthFlow)}\0${safeGuideUrl ?? ''}`;
    const prevContextKeyRef = useRef(contextKey);
    const contextKeyRef = useRef(contextKey);
    contextKeyRef.current = contextKey;

    const headingId = useId();

    const clearCopyTimer = useCallback(() => {
        if (copyResetTimerRef.current !== null && typeof window !== 'undefined') {
            window.clearTimeout(copyResetTimerRef.current);
            copyResetTimerRef.current = null;
        }
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            clearCopyTimer();
        };
    }, [clearCopyTimer]);

    useEffect(() => {
        if (prevContextKeyRef.current !== contextKey) {
            prevContextKeyRef.current = contextKey;
            setIsOpen(false);
            setCopyStatus('idle');
            clearCopyTimer();
        }
    }, [contextKey, clearCopyTimer]);

    if (config === '') {
        return null;
    }

    const step1Note = buildStep1Note(isOAuthFlow, provider);
    const nextStepText = buildStep2Note(isOAuthFlow, hasFields, provider);

    const handleCopy = async () => {
        const copyContextKey = contextKey;
        const message = buildAdminHandoffMessage({
            config,
            integrationName: provider,
            isOAuthFlow,
            guideUrl: safeGuideUrl,
        });
        const didCopy = await copyToClipboard(message);
        if (
            !isMountedRef.current ||
            !isOpenRef.current ||
            contextKeyRef.current !== copyContextKey
        ) {
            return;
        }
        clearCopyTimer();
        setCopyStatus(didCopy ? 'copied' : 'error');
        if (typeof window !== 'undefined') {
            copyResetTimerRef.current = window.setTimeout(() => {
                if (!isMountedRef.current) {
                    return;
                }
                setCopyStatus('idle');
                copyResetTimerRef.current = null;
            }, COPY_RESET_MS);
        }
    };

    return (
        <div className="s1-req-wrap">
            <style>{CHIP_STYLES}</style>
            <div className="s1-req-chip">
                <div className="s1-req-chip-left">
                    <KeyIcon size={14} className="s1-req-key-icon" />
                    <div className="s1-req-copy">
                        <span className="s1-req-label">Requires</span>
                        <span className="s1-req-role">{config}</span>
                    </div>
                </div>
                <Popover
                    open={isOpen}
                    onOpenChange={setIsOpen}
                    placement="bottom-end"
                    padding="none"
                    elevation="raised"
                    offset="small"
                    role="dialog"
                    aria-labelledby={headingId}
                    trigger={
                        <button
                            type="button"
                            className="s1-req-help-btn"
                            aria-label="About access requirements"
                        >
                            ?
                        </button>
                    }
                >
                    <div className="s1-req-pop-panel">
                        <style>{POPOVER_STYLES}</style>
                        <div className="s1-req-pop-head">
                            <span id={headingId} className="s1-req-pop-title">
                                Check access before connecting
                            </span>
                            <button
                                type="button"
                                className="s1-req-esc-btn"
                                aria-label="Close (Esc)"
                                onClick={() => setIsOpen(false)}
                            >
                                Esc
                            </button>
                        </div>

                        <div className="s1-req-pop-body">
                            <div className="s1-req-step">
                                <span className="s1-req-step-num" aria-hidden="true">
                                    1
                                </span>
                                <div className="s1-req-step-content">
                                    <div className="s1-req-kicker">Required access</div>
                                    <div className="s1-req-step-role">{config}</div>
                                    <div className="s1-req-step-note">{step1Note}</div>
                                </div>
                            </div>

                            <div className="s1-req-step">
                                <span className="s1-req-step-num" aria-hidden="true">
                                    2
                                </span>
                                <div className="s1-req-step-content">
                                    <div className="s1-req-kicker">What happens next</div>
                                    <div className="s1-req-step-note">{nextStepText}</div>
                                </div>
                            </div>
                        </div>

                        <div className="s1-req-handoff">
                            <div className="s1-req-handoff-label">
                                Don&apos;t have this access? Ask someone who does
                            </div>
                            <div className="s1-req-actions">
                                <button
                                    type="button"
                                    className="s1-req-copy-btn"
                                    data-copy-state={copyStatus}
                                    onClick={handleCopy}
                                >
                                    {copyStatus === 'copied' ? (
                                        <CheckIcon size={13} />
                                    ) : (
                                        <CopyIcon size={13} />
                                    )}
                                    <span>{copyButtonText(copyStatus)}</span>
                                </button>
                                {safeGuideUrl && (
                                    <a
                                        href={safeGuideUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="s1-req-guide-link"
                                    >
                                        <span>Setup guide</span>
                                        <ArrowUpRightIcon size={12} />
                                    </a>
                                )}
                            </div>
                            <span className="s1-req-sr-only" aria-live="polite">
                                {copyLiveAnnouncement(copyStatus)}
                            </span>
                        </div>
                    </div>
                </Popover>
            </div>
        </div>
    );
};
