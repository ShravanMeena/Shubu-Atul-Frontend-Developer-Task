import { useState, useEffect } from 'react';
import { useLocalStorage } from '../useLocalStorage';
import type { Column } from '../../components/types';
import { useColumnResize } from './useColumnResize';
import { useColumnReorder } from './useColumnReorder';

export function useTableColumns<T>(initialColumns: Column<T>[]) {
    // Persistent State
    const [columnVisibility, setColumnVisibility] = useLocalStorage<Record<string, boolean>>(
        'datatable-column-visibility',
        initialColumns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
    );
    const [columnOrder, setColumnOrder] = useLocalStorage<string[]>(
        'datatable-column-order',
        initialColumns.map(c => c.key)
    );

    // Initial resize state (moved to hook)
    const {
        columnWidths,
        setColumnWidths,
        startResize,
        resizingRef
    } = useColumnResize();

    // Reorder state (moved to hook)
    const {
        draggedCol,
        handleDragStart,
        handleDragOver,
        handleDragEnd
    } = useColumnReorder(columnOrder, setColumnOrder);

    // UI State
    const [configOpen, setConfigOpen] = useState(false);

    // Load / Validate Preferences
    useEffect(() => {
        // Validation: Ensure all initialColumns are in columnOrder
        const validKeys = columnOrder.filter(k => initialColumns.some(c => c.key === k));
        const newKeys = initialColumns.map(c => c.key).filter(k => !validKeys.includes(k));
        if (newKeys.length > 0 || validKeys.length !== columnOrder.length) {
            setColumnOrder([...validKeys, ...newKeys]);
        }

        // Validation: Ensure visibility covers all columns
        const newVisibility = { ...columnVisibility };
        let hasChanges = false;
        initialColumns.forEach(col => {
            if (newVisibility[col.key] === undefined) {
                newVisibility[col.key] = true;
                hasChanges = true;
            }
        });
        if (hasChanges) setColumnVisibility(newVisibility);
    }, []);

    const toggleColumnVisibility = (key: string) => {
        setColumnVisibility(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // Computed
    const visibleColumnsList = columnOrder
        .map(key => initialColumns.find(c => c.key === key))
        .filter((col): col is typeof initialColumns[0] => !!col && columnVisibility[col.key]);

    return {
        columnVisibility,
        originalColumnOrder: columnOrder, // Renamed to avoid confusion with the setColumnOrder function if exposed directly
        columnOrder,
        columnWidths,
        configOpen,
        draggedCol,
        setConfigOpen,
        toggleColumnVisibility,
        setColumnOrder,
        startResize,
        handleDragStart,
        handleDragOver,
        handleDragEnd,
        visibleColumnsList,
        setColumnVisibility,
        setColumnWidths, // Exposed for reset logic if needed
        resetColumns: () => {
            setColumnOrder(initialColumns.map(c => c.key));
            setColumnVisibility(initialColumns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {}));
            setColumnWidths({});
            // Clear persistence
            if (typeof window !== 'undefined') {
                window.localStorage.removeItem('datatable-column-order');
                window.localStorage.removeItem('datatable-column-visibility');
            }
        },
        resizingRef
    };
}
