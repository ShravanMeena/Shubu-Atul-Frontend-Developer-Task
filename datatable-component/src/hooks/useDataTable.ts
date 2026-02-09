
import { useMemo } from 'react';
import type { Column } from '../components/types';
import { useTableColumns } from './table/useTableColumns';
import { useTableSort } from './table/useTableSort';
import { useTableFilter } from './table/useTableFilter';
import { useTableSelection } from './table/useTableSelection';
import { useTablePagination } from './table/useTablePagination';
import { useTableExport } from './table/useTableExport';
import { useTableExpansion } from './table/useTableExpansion';

const COLUMN_WIDTH_DEFAULT = 150;
const SELECTION_WIDTH = 40;
const EXPANSION_WIDTH = 40;
const ACTIONS_WIDTH = 100;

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
        setSortConfig,
        handleSort,
        sortedData
    } = useTableSort(filteredData, onSort);

    // --- 4. Selection ---
    const {
        localSelected,
        handleSelectAll,
        handleSelectRow
    } = useTableSelection(sortedData, keyField, onSelectionChange);

    // --- 5. Pagination ---
    const {
        displayData,
        jumpPage,
        setJumpPage,
        handleJumpPage
    } = useTablePagination(sortedData, pagination, serverSide);

    // --- 6. Expansion ---
    const {
        expandedRows,
        toggleRowExpansion
    } = useTableExpansion();

    // --- 7. Export ---
    const {
        handleExportCSV
    } = useTableExport(sortedData, visibleColumnsList, enableExport);

    // --- 8. Total Width Calculation ---
    const totalTableWidth = useMemo(() => {
        const colsWidth = visibleColumnsList.reduce((acc, col) => {
            const w = columnWidths[col.key] || col.width || COLUMN_WIDTH_DEFAULT;
            return acc + (typeof w === 'number' ? w : parseInt(String(w)));
        }, 0);
        const selectionWidth = selectable ? SELECTION_WIDTH : 0;
        const expansionWidth = renderExpandedRow ? EXPANSION_WIDTH : 0;
        const actionsWidth = actions ? ACTIONS_WIDTH : 0;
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
