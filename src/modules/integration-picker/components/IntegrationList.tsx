import {
    Avatar,
    ButtonList,
    Divider,
    Flex,
    FlexAlign,
    FlexDirection,
    FlexGapSize,
    FlexJustify,
    Input,
    Padded,
    PillButton,
    Spacer,
    TruncatedTooltip,
    Typography,
} from '@stackone/malachite';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { formatConnectorCategoryLabel, getConnectorCategoryKey } from '../../../shared/categories';
import { Integration } from '../types';
import { domOverflowY, findScrollParent } from '../utils/scrollParent';
import { HeaderCloseButton } from './headerCloseButton';

// The list renders only these, so the filter chips must be built from the same set:
// a category carried only by inactive connectors would otherwise offer an empty filter.
const isSelectable = (integration: Integration): boolean =>
    Boolean(integration.active && integration.name);

export const getSelectableCategories = (integrations: Integration[]): string[] =>
    Array.from(
        new Set(
            integrations
                .filter(isSelectable)
                .map((integration) => getConnectorCategoryKey(integration.type)),
        ),
    );

// The filter outlives a visit to a connector, and a data refresh meanwhile can remove the last
// connector of that category; the list then falls back to all rather than showing nothing.
export const getListedCategory = (
    category: string | null,
    integrations: Integration[],
): string | null =>
    category && getSelectableCategories(integrations).includes(category) ? category : null;

// Restoring the scroll offset before paint keeps the list from flashing at the top on Back;
// the server has no layout to run it against.
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface IntegrationRowProps {
    integration: Integration;
}

const IntegrationRow: React.FC<IntegrationRowProps> = ({ integration }) => {
    return (
        <Flex
            direction={FlexDirection.Horizontal}
            align={FlexAlign.Center}
            gapSize={FlexGapSize.Small}
            justify={FlexJustify.SpaceBetween}
            width="100%"
        >
            <Flex
                direction={FlexDirection.Horizontal}
                align={FlexAlign.Center}
                gapSize={FlexGapSize.Small}
                justify={FlexJustify.Left}
                width="100%"
            >
                <Avatar
                    src={integration.logo_url}
                    name={integration.provider}
                    size={24}
                    fallback="placeholder"
                />
                <Typography.Text textAlign="left">{integration.name ?? 'N/A'}</Typography.Text>
            </Flex>
            {/* Capped because a provider-defined category can be arbitrarily long. The
                dimmed colour sits outside the tooltip so the ellipsis inherits it too. */}
            <Typography.SecondaryText size="xsmall" style={{ maxWidth: '45%', flexShrink: 0 }}>
                <TruncatedTooltip text={formatConnectorCategoryLabel(integration.type)}>
                    {formatConnectorCategoryLabel(integration.type)}
                </TruncatedTooltip>
            </Typography.SecondaryText>
        </Flex>
    );
};

export const IntegrationListHeader: React.FC<{
    integrations: Integration[];
    selectedCategory: string | null;
    onCategoryChange: (category: string | null) => void;
    search: string;
    onSearchChange: (search: string) => void;
    onClose?: () => void;
}> = ({ integrations, selectedCategory, onCategoryChange, search, onSearchChange, onClose }) => {
    const handleCategoryClick = useCallback(
        (category: string) => {
            if (selectedCategory === category) {
                onCategoryChange(null);
            } else {
                onCategoryChange(category);
            }
        },
        [selectedCategory, onCategoryChange],
    );

    const availableCategories = useMemo(
        () => getSelectableCategories(integrations),
        [integrations],
    );

    const pillRowRef = useRef<HTMLDivElement>(null);

    // Back remounts the header with the filter kept, and the pill row starts scrolled to the left,
    // so a pill picked further along would otherwise come back out of view.
    useIsomorphicLayoutEffect(() => {
        const row = pillRowRef.current;
        const index = selectedCategory ? availableCategories.indexOf(selectedCategory) : -1;
        const pill = row?.firstElementChild?.children[index];
        if (!row || !pill) return;
        const hiddenBy = pill.getBoundingClientRect().right - row.getBoundingClientRect().right;
        if (hiddenBy > 0) row.scrollLeft += hiddenBy + 7;
    }, []);

    return (
        <>
            <Flex direction={FlexDirection.Horizontal} align={FlexAlign.Center}>
                <Flex grow direction={FlexDirection.Vertical} align={FlexAlign.Stretch}>
                    <Input
                        name="search"
                        placeholder="Search connectors"
                        variant="ghost"
                        size="large"
                        value={search}
                        onChange={onSearchChange}
                    />
                </Flex>
                {onClose && <HeaderCloseButton onClick={onClose} standalone />}
            </Flex>
            {availableCategories.length > 1 && (
                <>
                    <Divider />
                    <Padded vertical="small" horizontal="none" fullHeight={false}>
                        <div
                            style={{
                                overflowX: 'auto',
                                overflowY: 'hidden',
                                backgroundColor: 'var(--malachite-card-background)',
                                scrollbarWidth: 'none',
                                msOverflowStyle: 'none',
                            }}
                            className="hide-scrollbar"
                            ref={pillRowRef}
                        >
                            {/* 7px is malachite's small Padded, the inset the rows below use. */}
                            <div
                                style={{
                                    display: 'flex',
                                    gap: '4px',
                                    padding: '0 7px',
                                    minWidth: 'max-content',
                                }}
                            >
                                {availableCategories.map((category) => (
                                    <PillButton
                                        key={category}
                                        size="xsmall"
                                        label={formatConnectorCategoryLabel(category)}
                                        selected={selectedCategory === category}
                                        onClick={() => handleCategoryClick(category)}
                                    />
                                ))}
                            </div>
                        </div>
                    </Padded>
                </>
            )}
        </>
    );
};

export const IntegrationList: React.FC<{
    integrations: Integration[];
    onSelect: (integration: Integration) => void;
    selectedCategory: string | null;
    search: string;
    initialScrollTop?: number;
    onScrollTopChange?: (scrollTop: number | undefined) => void;
}> = ({
    integrations,
    onSelect,
    selectedCategory,
    search,
    initialScrollTop,
    onScrollTopChange,
}) => {
    const listRef = useRef<HTMLDivElement>(null);

    const availableIntegrations = useMemo(() => {
        return integrations.filter(
            (integration) =>
                isSelectable(integration) &&
                (selectedCategory
                    ? getConnectorCategoryKey(integration.type) === selectedCategory
                    : true) &&
                (search ? integration.name.toLowerCase().includes(search.toLowerCase()) : true),
        );
    }, [integrations, selectedCategory, search]);

    // Mount only, so a filter or search change afterwards does not apply it again. Zero is
    // restored too, since the card body that scrolls is the one the connector form just scrolled.
    useIsomorphicLayoutEffect(() => {
        if (initialScrollTop === undefined) return;
        const scrollParent = findScrollParent(listRef.current, domOverflowY);
        if (scrollParent) scrollParent.scrollTop = initialScrollTop;
        // Spent once used, so a later remount (a reload, a retry) does not jump back to it.
        onScrollTopChange?.(undefined);
    }, []);

    const handleSelect = useCallback(
        (integration: Integration) => {
            const scrollParent = findScrollParent(listRef.current, domOverflowY);
            onScrollTopChange?.(scrollParent?.scrollTop);
            onSelect(integration);
        },
        [onScrollTopChange, onSelect],
    );

    return (
        <>
            {availableIntegrations.length > 0 ? (
                <div ref={listRef}>
                    <Padded vertical="small" horizontal="small" fullHeight={false}>
                        <Spacer direction="vertical" size={10} align="start">
                            <ButtonList
                                buttons={availableIntegrations.map((integration) => ({
                                    key: `${integration.provider}@${integration.version}`,
                                    children: <IntegrationRow integration={integration} />,
                                    onClick: () => handleSelect(integration),
                                }))}
                            />
                        </Spacer>
                    </Padded>
                </div>
            ) : (
                <Flex justify={FlexJustify.Center} align={FlexAlign.Center} fullHeight={true}>
                    <Typography.SecondaryText>No connectors found</Typography.SecondaryText>
                </Flex>
            )}
        </>
    );
};
