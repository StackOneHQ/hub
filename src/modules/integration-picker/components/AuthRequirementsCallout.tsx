import { Alert } from '@stackone/malachite';
import type React from 'react';
import type { SupportRequirements } from '../types';

interface AuthRequirementsCalloutProps {
    requirements?: SupportRequirements | null;
}

export const trimmedConfigRequirement = (requirements?: SupportRequirements | null): string => {
    const config = requirements?.config;
    return typeof config === 'string' ? config.trim() : '';
};

export const AuthRequirementsCallout: React.FC<AuthRequirementsCalloutProps> = ({
    requirements,
}) => {
    const config = trimmedConfigRequirement(requirements);

    if (config === '') {
        return null;
    }

    return (
        <Alert type="info" hasMargin={false} lead="Account linking requires:" message={config} />
    );
};
