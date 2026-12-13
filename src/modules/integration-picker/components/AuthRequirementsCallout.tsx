import { ArrowUpRightIcon, CheckIcon, CopyIcon, KeyIcon } from '@stackone/malachite';
import type React from 'react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { SupportRequirements } from '../types';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const POPOVER_WIDTH_PX = 324;
const VIEWPORT_PADDING_PX = 8;
const POPOVER_GAP_PX = 7;
const COPY_RESET_MS = 2000;

interface PopoverGeometry {
    position: 'fixed' | 'absolute';
    top?: number | string;
    left?: number;
    right?: number;
    width: number | string;
    placement: 'bottom' | 'top';
    arrowRight: number;
}

const DEFAULT_GEOMETRY: PopoverGeometry = {
    position: 'absolute',
    top: `calc(100% + ${POPOVER_GAP_PX}px)`,
    right: 0,
    width: POPOVER_WIDTH_PX,
    placement: 'bottom',
    arrowRight: 15,
};

const CALLOUT_STYLES = `
.s1-req-wrap {
    position: relative;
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
.s1-req-help-btn:focus-visible,
.s1-req-esc-btn:focus-visible,
.s1-req-copy-btn:focus-visible,
.s1-req-guide-link:focus-visible {
    outline: 2px solid var(--malachite-card-foreground, rgb(10, 10, 10));
    outline-offset: 2px;
}
.s1-req-popover {
    z-index: 1000;
    max-width: calc(100vw - 16px);
    background: var(--malachite-card-background, rgb(255, 255, 255));
    border: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    border-radius: var(--malachite-radius-xl, 12px);
    box-shadow: var(--malachite-shadow-lg, 0 12px 28px -4px rgba(0, 0, 0, 0.14), 0 4px 10px -2px rgba(0, 0, 0, 0.06));
    text-align: left;
    box-sizing: border-box;
    overflow: visible;
}
.s1-req-popover[data-placement="bottom"]::before {
    content: "";
    position: absolute;
    top: -6px;
    right: var(--s1-req-arrow-right, 15px);
    width: 10px;
    height: 10px;
    background: var(--malachite-card-background, rgb(255, 255, 255));
    border-left: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    border-top: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    transform: rotate(45deg);
    border-top-left-radius: 2px;
}
.s1-req-popover[data-placement="top"]::before {
    content: "";
    position: absolute;
    bottom: -6px;
    right: var(--s1-req-arrow-right, 15px);
    width: 10px;
    height: 10px;
    background: var(--malachite-card-sunken-background, rgb(250, 250, 250));
    border-right: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    border-bottom: 1px solid var(--malachite-card-border, rgb(232, 232, 232));
    transform: rotate(45deg);
    border-bottom-right-radius: 2px;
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
.s1-req-copy-btn[data-copied="true"] {
    background: var(--malachite-success-foreground, rgb(2, 122, 66));
    border-color: var(--malachite-success-foreground, rgb(2, 122, 66));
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
`;

export interface AuthRequirementsCalloutProps {
    requirements?: SupportRequirements | null;
    integrationName?: string;
    hasFields?: boolean;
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
    guideUrl,
}: {
    config: string;
    integrationName?: string;
    guideUrl?: string | null;
}): string => {
    const provider = typeof integrationName === 'string' ? integrationName.trim() : '';
    const subject = provider ? `our ${provider} account` : 'this account';
    const base = `Hi! Could you help connect ${subject}? It requires ${config} access to approve permissions.`;
    return guideUrl ? `${base} Setup guide: ${guideUrl}` : base;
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
        }
    }
    return false;
};

export const AuthRequirementsCallout: React.FC<AuthRequirementsCalloutProps> = ({
    requirements,
    integrationName,
    hasFields = false,
    guideUrl,
}) => {
    const config = trimmedConfigRequirement(requirements);
    const safeGuideUrl = safeHttpsUrl(guideUrl);
    const provider = typeof integrationName === 'string' ? integrationName.trim() : '';

    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [geometry, setGeometry] = useState<PopoverGeometry>(DEFAULT_GEOMETRY);

    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);
    const copyResetTimerRef = useRef<number | null>(null);

    const popoverId = useId();
    const headingId = useId();

    const clearCopyTimer = useCallback(() => {
        if (copyResetTimerRef.current !== null && typeof window !== 'undefined') {
            window.clearTimeout(copyResetTimerRef.current);
            copyResetTimerRef.current = null;
        }
    }, []);

    useEffect(() => clearCopyTimer, [clearCopyTimer]);

    const contextKey = `${config}\0${provider}\0${String(hasFields)}\0${safeGuideUrl ?? ''}`;
    const prevContextKeyRef = useRef(contextKey);

    useEffect(() => {
        if (prevContextKeyRef.current !== contextKey) {
            prevContextKeyRef.current = contextKey;
            setIsOpen(false);
            setCopied(false);
            clearCopyTimer();
        }
    }, [contextKey, clearCopyTimer]);

    const updateGeometry = useCallback(() => {
        if (typeof window === 'undefined' || !triggerRef.current || !popoverRef.current) {
            return;
        }
        const triggerRect = triggerRef.current.getBoundingClientRect();
        if (triggerRect.width === 0 && triggerRect.height === 0) {
            setGeometry(DEFAULT_GEOMETRY);
            return;
        }

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const panelWidth = Math.min(
            POPOVER_WIDTH_PX,
            Math.max(240, viewportWidth - VIEWPORT_PADDING_PX * 2),
        );
        const panelHeight = popoverRef.current.getBoundingClientRect().height || 260;

        let left = triggerRect.right - panelWidth;
        left = Math.max(
            VIEWPORT_PADDING_PX,
            Math.min(left, viewportWidth - panelWidth - VIEWPORT_PADDING_PX),
        );

        const spaceBelow =
            viewportHeight - triggerRect.bottom - POPOVER_GAP_PX - VIEWPORT_PADDING_PX;
        const spaceAbove = triggerRect.top - POPOVER_GAP_PX - VIEWPORT_PADDING_PX;
        const openAbove = spaceBelow < panelHeight && spaceAbove > spaceBelow;
        const top = openAbove
            ? Math.max(VIEWPORT_PADDING_PX, triggerRect.top - POPOVER_GAP_PX - panelHeight)
            : Math.min(
                  triggerRect.bottom + POPOVER_GAP_PX,
                  Math.max(VIEWPORT_PADDING_PX, viewportHeight - panelHeight - VIEWPORT_PADDING_PX),
              );

        const triggerCenterX = triggerRect.left + triggerRect.width / 2;
        const arrowRight = Math.max(
            12,
            Math.min(panelWidth - 22, left + panelWidth - triggerCenterX - 5),
        );

        setGeometry({
            position: 'fixed',
            top,
            left,
            width: panelWidth,
            placement: openAbove ? 'top' : 'bottom',
            arrowRight,
        });
    }, []);

    useIsomorphicLayoutEffect(() => {
        if (!isOpen || typeof window === 'undefined') {
            return;
        }
        updateGeometry();
        window.addEventListener('resize', updateGeometry);
        window.addEventListener('scroll', updateGeometry, true);
        return () => {
            window.removeEventListener('resize', updateGeometry);
            window.removeEventListener('scroll', updateGeometry, true);
        };
    }, [isOpen, updateGeometry]);

    useEffect(() => {
        if (!isOpen || typeof document === 'undefined') {
            return;
        }

        const handleOutsidePress = (event: MouseEvent) => {
            const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
            if (path.length > 0) {
                if (wrapperRef.current && path.includes(wrapperRef.current)) {
                    return;
                }
            } else if (
                wrapperRef.current &&
                event.target instanceof Node &&
                wrapperRef.current.contains(event.target)
            ) {
                return;
            }
            setIsOpen(false);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', handleOutsidePress, true);
        document.addEventListener('click', handleOutsidePress, true);
        document.addEventListener('keydown', handleKeyDown, true);
        return () => {
            document.removeEventListener('mousedown', handleOutsidePress, true);
            document.removeEventListener('click', handleOutsidePress, true);
            document.removeEventListener('keydown', handleKeyDown, true);
        };
    }, [isOpen]);

    if (config === '') {
        return null;
    }

    const nextStepText = hasFields
        ? 'Enter the fields below, then sign in to approve access.'
        : provider
          ? `Sign in to ${provider} and approve permissions in a popup.`
          : 'Sign in and approve permissions in a popup.';

    const handleCopy = async () => {
        const message = buildAdminHandoffMessage({
            config,
            integrationName: provider,
            guideUrl: safeGuideUrl,
        });
        const didCopy = await copyToClipboard(message);
        if (!didCopy) {
            return;
        }
        clearCopyTimer();
        setCopied(true);
        if (typeof window !== 'undefined') {
            copyResetTimerRef.current = window.setTimeout(() => {
                setCopied(false);
                copyResetTimerRef.current = null;
            }, COPY_RESET_MS);
        }
    };

    const popoverStyle = {
        position: geometry.position,
        top: geometry.top,
        left: geometry.left,
        right: geometry.right,
        width: geometry.width,
        '--s1-req-arrow-right': `${geometry.arrowRight}px`,
    } as React.CSSProperties;

    return (
        <div ref={wrapperRef} className="s1-req-wrap">
            <style>{CALLOUT_STYLES}</style>
            <div className="s1-req-chip">
                <div className="s1-req-chip-left">
                    <KeyIcon size={14} className="s1-req-key-icon" />
                    <div className="s1-req-copy">
                        <span className="s1-req-label">Requires</span>
                        <span className="s1-req-role">{config}</span>
                    </div>
                </div>
                <button
                    ref={triggerRef}
                    type="button"
                    className="s1-req-help-btn"
                    aria-label="About role requirements"
                    aria-expanded={isOpen}
                    aria-haspopup="dialog"
                    aria-controls={isOpen ? popoverId : undefined}
                    onClick={() => setIsOpen((prev) => !prev)}
                >
                    ?
                </button>
            </div>

            {isOpen && (
                <div
                    ref={popoverRef}
                    id={popoverId}
                    role="dialog"
                    aria-labelledby={headingId}
                    data-placement={geometry.placement}
                    className="s1-req-popover"
                    style={popoverStyle}
                >
                    <div className="s1-req-pop-head">
                        <span id={headingId} className="s1-req-pop-title">
                            Check access before connecting
                        </span>
                        <button
                            type="button"
                            className="s1-req-esc-btn"
                            aria-label="Close"
                            onClick={() => {
                                setIsOpen(false);
                                triggerRef.current?.focus();
                            }}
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
                                <div className="s1-req-kicker">Required role</div>
                                <div className="s1-req-step-role">{config}</div>
                                <div className="s1-req-step-note">
                                    Non-admin accounts are blocked during sign-in.
                                </div>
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
                        <div className="s1-req-handoff-label">Not an admin? Ask someone who is</div>
                        <div className="s1-req-actions">
                            <button
                                type="button"
                                className="s1-req-copy-btn"
                                data-copied={copied ? 'true' : 'false'}
                                onClick={handleCopy}
                            >
                                {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                                <span>{copied ? 'Copied!' : 'Copy message for admin'}</span>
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
                    </div>
                </div>
            )}
        </div>
    );
};
