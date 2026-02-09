
import { useCallback } from 'react';
import type { Column } from '../../components/types';

export function useTableExport<T>(
    sortedData: T[],
    visibleColumnsList: Column<T>[],
    enableExport: boolean = false
) {
    const handleExportCSV = useCallback(() => {
        if (!enableExport) return;
        const headers = visibleColumnsList.map(c => c.label).join(',');
        const rows = sortedData.map(row =>
            visibleColumnsList.map(c => JSON.stringify((row as Record<string, any>)[c.key])).join(',')
        );
        const csvContent = [headers, ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'export_data.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [sortedData, visibleColumnsList, enableExport]);

    return { handleExportCSV };
}
