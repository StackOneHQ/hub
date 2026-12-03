import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Integration } from '../types';
import { IntegrationList, IntegrationListHeader, getListedCategory } from './IntegrationList';

const integration = (name: string, type: string): Integration => ({
    active: true,
    name,
    provider: name.toLowerCase(),
    type,
    version: '1.0.0',
    authentication_config_key: 'default',
    environment: 'production',
    integration_id: `${name.toLowerCase()}-id`,
    logo_url: '',
});

const integrations = [integration('Figma', 'design'), integration('Workday', 'hris')];
const noop = () => undefined;

const renderHeader = (search: string) =>
    renderToStaticMarkup(
        <IntegrationListHeader
            integrations={integrations}
            selectedCategory={null}
            onCategoryChange={noop}
            search={search}
            onSearchChange={noop}
        />,
    );

describe('IntegrationListHeader', () => {
    it('calls them connectors in the search placeholder', () => {
        const html = renderHeader('');

        expect(html).toContain('placeholder="Search connectors"');
        expect(html).not.toMatch(/integrations/i);
    });

    it('shows the search kept from before Back', () => {
        expect(renderHeader('fig')).toContain('value="fig"');
    });

    it('spaces the category pills 4px apart', () => {
        expect(renderHeader('')).toContain('gap:4px');
    });
});

describe('IntegrationList', () => {
    it('calls them connectors when nothing matches', () => {
        const html = renderToStaticMarkup(
            <IntegrationList
                integrations={integrations}
                onSelect={noop}
                selectedCategory={null}
                search="no such connector"
            />,
        );

        expect(html).toContain('No connectors found');
    });
});

describe('getListedCategory', () => {
    it('keeps a category that still has a connector', () => {
        expect(getListedCategory('hris', integrations)).toBe('hris');
    });

    it('drops a category whose last connector went away', () => {
        const withoutWorkday = [
            integration('Figma', 'design'),
            { ...integration('Workday', 'hris'), active: false },
        ];

        expect(getListedCategory('hris', withoutWorkday)).toBeNull();
    });

    it('keeps no filter as no filter', () => {
        expect(getListedCategory(null, integrations)).toBeNull();
    });
});
