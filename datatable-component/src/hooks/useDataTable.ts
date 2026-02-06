import { useState, useMemo, useEffect } from 'react';
import type { Column } from '../components/types';
import { useTableColumns } from './table/useTableColumns';
import { useTableSort } from './table/useTableSort';
import { useTableFilter } from './table/useTableFilter';
import { useTableSelection } from './table/useTableSelection';

interface UseDataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    keyField: string;
    pagination?: {
        pageSize: number;
        currentPage: number;
        totalItems: number;
        onPageChange: (page: number) => void;
        onPageSizeChange?: (size: number) => void;
    };
    serverSide?: boolean;
    onSearch?: (query: string) => void;
    enableColumnFilter?: boolean;
    onSort?: (key: string, order: 'asc' | 'desc') => void;
    enableDarkMode?: boolean;
    onSelectionChange?: (selectedIds: string[]) => void;
    selectable?: boolean;
    renderExpandedRow?: (row: T) => React.ReactNode;
    actions?: (row: T) => React.ReactNode;
    enableExport?: boolean;
}

export function useDataTable<T>({
    columns: initialColumns,
    data,
    keyField,
    pagination,
    onSearch,
    enableColumnFilter,
    onSort,
    onSelectionChange,
    selectable,
    renderExpandedRow,
    actions,
    enableExport,
    serverSide
}: UseDataTableProps<T>) {

    // --- 1. Columns Management ---
    const {
        columnVisibility,
        columnOrder,
        columnWidths,
        configOpen,
        draggedCol,
        visibleColumnsList,
        setConfigOpen,
        toggleColumnVisibility,
        setColumnVisibility,
        setColumnOrder,
        startResize,
        handleDragStart,
        handleDragOver,
        handleDragEnd,
        setColumnWidths,
        resetColumns,
        resizingRef
    } = useTableColumns(initialColumns);


    // --- 2. Filtering & Search ---
    const {
        internalSearch,

        columnFilters,
        setInternalSearch,
        setColumnFilters,
        handleSearch,
        handleColumnFilterChange,
        filteredData
    } = useTableFilter(data, !!serverSide, initialColumns, onSearch, enableColumnFilter);


    // --- 3. Sorting ---
    const {
        sortConfig,
        setSortConfig, // Exposed if needed
        handleSort,
        sortedData
    } = useTableSort(filteredData, onSort);


    // --- 4. Selection ---
    const {
        localSelected,
        handleSelectAll,
        handleSelectRow
    } = useTableSelection(sortedData, keyField, onSelectionChange);


    // --- 5. Pagination (Slice) ---
    const displayData = useMemo(() => {
        // If serverSide is enabled, we assume 'sortedData' (which comes from 'data') is ALREADY the correct page.
        // So we return it as-is without slicing.
        if (serverSide || !pagination) return sortedData;

        if (sortedData.length > pagination.pageSize) {
            const start = (pagination.currentPage - 1) * pagination.pageSize;
            return sortedData.slice(start, start + pagination.pageSize);
        }
        return sortedData;
    }, [sortedData, pagination, serverSide]);


    // --- 6. Expansion State ---
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const toggleRowExpansion = (id: string) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    // --- 7. Jump Page State ---
    const [jumpPage, setJumpPage] = useState(pagination?.currentPage || 1);

    // Sync Jump Page
    useEffect(() => {
        if (pagination) setJumpPage(pagination.currentPage);
    }, [pagination?.currentPage]);

    const handleJumpPage = () => {
        if (!pagination) return;
        const page = Number(jumpPage);
        const maxPage = Math.ceil(pagination.totalItems / pagination.pageSize);
        if (page >= 1 && page <= maxPage) pagination.onPageChange(page);
        else setJumpPage(pagination.currentPage);
    };


    // --- 8. Export Helpers ---
    const handleExportCSV = () => {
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
    };

    // --- 9. Total Width Calculation ---
    const totalTableWidth = useMemo(() => {
        const colsWidth = visibleColumnsList.reduce((acc, col) => {
            const w = columnWidths[col.key] || col.width || 150;
            return acc + (typeof w === 'number' ? w : parseInt(String(w)));
        }, 0);
        const selectionWidth = selectable ? 40 : 0;
        const expansionWidth = renderExpandedRow ? 40 : 0;
        const actionsWidth = actions ? 100 : 0;
        return colsWidth + selectionWidth + expansionWidth + actionsWidth;
    }, [visibleColumnsList, columnWidths, selectable, renderExpandedRow, actions]);


    return {
        state: {
            internalSearch,
            sortConfig,
            localSelected,
            columnVisibility,
            columnOrder,
            columnFilters,
            columnWidths,
            expandedRows,
            configOpen,
            draggedCol,
            jumpPage
        },
        setters: {
            setInternalSearch,
            setSortConfig,
            setColumnVisibility,
            setColumnOrder,
            setColumnFilters,
            setColumnWidths,
            setConfigOpen,
            setJumpPage
        },
        computed: {
            visibleColumnsList,
            sortedData,
            displayData,
            totalTableWidth
        },
        handlers: {
            handleSearch,
            handleSort,
            handleColumnFilterChange,
            toggleColumnVisibility,
            toggleRowExpansion,
            handleSelectAll,
            handleSelectRow,
            startResize,
            resizingRef,
            handleDragStart,
            handleDragOver,
            handleDragEnd,
            handleJumpPage,
            handleExportCSV,
            resetColumns
        }
    };
}
