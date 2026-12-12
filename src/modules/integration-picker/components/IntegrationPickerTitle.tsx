import { Flex, FlexAlign, FlexDirection, FlexJustify } from '@stackone/malachite';
import { ConnectorConfig, HubData } from '../types';
import CardTitle from './cardTitle';
import { HeaderCloseButton } from './headerCloseButton';
import { IntegrationListHeader } from './views/IntegrationListView';

interface IntegrationPickerTitleProps {
    connectorData: ConnectorConfig | null;
    accountData: unknown;
    onBack: () => void;
    onClose?: () => void;
    guide?: { supportLink?: string | null; description?: string | null };
    isLoading: boolean;
    hasError: boolean;
    hubData: HubData | null | undefined;
    selectedCategory: string | null;
    onCategoryChange: (category: string | null) => void;
    search: string;
    onSearchChange: (search: string) => void;
    hideBackButton?: boolean;
    showConnectionGuideLink?: boolean;
}

export const IntegrationPickerTitle: React.FC<IntegrationPickerTitleProps> = ({
    connectorData,
    accountData,
    onBack,
    onClose,
    guide,
    isLoading,
    hasError,
    hubData,
    selectedCategory,
    onCategoryChange,
    search,
    onSearchChange,
    hideBackButton,
    showConnectionGuideLink,
}) => {
    const loneClose = onClose ? (
        <Flex
            direction={FlexDirection.Horizontal}
            align={FlexAlign.Center}
            justify={FlexJustify.Right}
        >
            <HeaderCloseButton onClick={onClose} standalone />
        </Flex>
    ) : null;

    if (isLoading) {
        return loneClose;
    }

    if (connectorData) {
        return (
            <CardTitle
                connectorData={connectorData}
                onBack={accountData || hideBackButton ? undefined : onBack}
                onClose={onClose}
                guide={guide}
                showConnectionGuideLink={showConnectionGuideLink}
            />
        );
    }

    const shouldShowListHeader = !isLoading && !hasError && hubData?.integrations;

    if (!shouldShowListHeader) {
        return loneClose;
    }

    return (
        <IntegrationListHeader
            integrations={hubData.integrations}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            search={search}
            onSearchChange={onSearchChange}
            onClose={onClose}
        />
    );
};
