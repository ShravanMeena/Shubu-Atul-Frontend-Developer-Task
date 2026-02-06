import { useState, useMemo, useEffect } from 'react';
import { useDebounce } from '../useDebounce';
import type { Column } from '../../components/types';

export function useTableFilter<T>(
    data: T[],
    serverSide: boolean = false,
    columns: Column<T>[],
    onSearchProp?: (query: string) => void,
    enableColumnFilter?: boolean
) {
    const [internalSearch, setInternalSearch] = useState('');
    const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

    // Debounce Search
    const debouncedSearch = useDebounce(internalSearch, 300);

    useEffect(() => {
        if (onSearchProp) onSearchProp(debouncedSearch);
    }, [debouncedSearch, onSearchProp]);

    const filteredData = useMemo(() => {
        if (serverSide) return data; // Bypass client-side filtering

        let result = data;

        // Global Search
        if (internalSearch) {
            const lowerQuery = internalSearch.toLowerCase();
            result = result.filter(row =>
                columns.some(col => {
                    const val = (row as Record<string, any>)[col.key];
                    return String(val).toLowerCase().includes(lowerQuery);
                })
            );
        }

        // Column Filters
        if (enableColumnFilter && Object.keys(columnFilters).some(k => columnFilters[k])) {
            result = result.filter(row =>
                Object.entries(columnFilters).every(([key, filterVal]) => {
                    if (!filterVal) return true;
                    const val = String((row as Record<string, any>)[key] || '').toLowerCase();
                    return val.includes(filterVal.toLowerCase());
                })
            );
        }
        return result;
    }, [data, internalSearch, columns, columnFilters, enableColumnFilter, serverSide]);

    const handleSearch = (val: string) => setInternalSearch(val);

    const handleColumnFilterChange = (key: string, val: string) => {
        setColumnFilters(prev => ({ ...prev, [key]: val }));
    };

    return {
        internalSearch,
        debouncedSearch,
        columnFilters,
        setInternalSearch,
        setColumnFilters,
        handleSearch,
        handleColumnFilterChange,
        filteredData
    };
}
