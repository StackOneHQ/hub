import React from 'react';
import { Integration } from '../../types';
import { IntegrationList, IntegrationListHeader } from '../IntegrationList';

interface IntegrationListViewProps {
    integrations: Integration[];
    onSelect: (integration: Integration) => void;
    selectedCategory: string | null;
    search: string;
    initialScrollTop?: number;
    onScrollTopChange?: (scrollTop: number | undefined) => void;
}

export const IntegrationListView: React.FC<IntegrationListViewProps> = ({
    integrations,
    onSelect,
    selectedCategory,
    search,
    initialScrollTop,
    onScrollTopChange,
}) => {
    if (!integrations.length) {
        return <div>No connectors found.</div>;
    }

    return (
        <IntegrationList
            integrations={integrations}
            onSelect={onSelect}
            selectedCategory={selectedCategory}
            search={search}
            initialScrollTop={initialScrollTop}
            onScrollTopChange={onScrollTopChange}
        />
    );
};

export { IntegrationListHeader };
