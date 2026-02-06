import { useState, useMemo } from 'react';
import type { SortConfig } from '../../components/types';

export function useTableSort<T>(data: T[], onSortProp?: (key: string, order: 'asc' | 'desc') => void) {
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.order === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, order: direction });
        if (onSortProp) onSortProp(key, direction);
    };

    const sortedData = useMemo(() => {
        if (!sortConfig) return data;
        return [...data].sort((a, b) => {
            const aVal = (a as Record<string, any>)[sortConfig.key];
            const bVal = (b as Record<string, any>)[sortConfig.key];

            if (aVal < bVal) return sortConfig.order === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.order === 'asc' ? 1 : -1;
            return 0;
        });
    }, [data, sortConfig]);

    return {
        sortConfig,
        setSortConfig,
        handleSort,
        sortedData
    };
}
