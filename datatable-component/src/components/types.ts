import React from 'react';

export interface Column<T> {
    key: string;
    label: string;
    sortable?: boolean;
    width?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    render?: (value: any, row: T) => React.ReactNode;
    filterable?: boolean;
}

export interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    keyField: string;
    pagination?: {
        pageSize: number;
        currentPage: number;
        totalItems: number;
        onPageChange: (page: number) => void;
        onPageSizeChange?: (pageSize: number) => void; // Kept as optional extension
    };
    sortable?: boolean;
    onSort?: (key: string, order: 'asc' | 'desc') => void;
    defaultSort?: { key: string; order: 'asc' | 'desc' };
    searchable?: boolean;
    searchPlaceholder?: string;
    onSearch?: (query: string) => void;
    selectable?: boolean;
    selectedRows?: string[];
    onSelectionChange?: (selectedIds: string[]) => void;
    loading?: boolean;
    emptyMessage?: string;
    actions?: (row: T) => React.ReactNode;
    serverSide?: boolean;

    // Bonus / Extension Props
    enableExport?: boolean;
    enableColumnFilter?: boolean;
    enableColumnVisibility?: boolean;
    resizableColumns?: boolean;
    enableDarkMode?: boolean;
    rowHeight?: number;
    renderExpandedRow?: (row: T) => React.ReactNode;
}

export interface SortConfig {
    key: string;
    order: 'asc' | 'desc';
}
