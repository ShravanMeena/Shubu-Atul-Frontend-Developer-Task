import { useState, useRef, useEffect } from 'react';
import { useLocalStorage } from '../useLocalStorage';
import type { Column } from '../../components/types';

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
    const [columnWidths, setColumnWidths] = useState<Record<string, string | number>>({});

    // UI State
    const [configOpen, setConfigOpen] = useState(false);
    const [draggedCol, setDraggedCol] = useState<string | null>(null);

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

    // Resize Logic
    const resizingRef = useRef<{ key: string, startX: number, startWidth: number } | null>(null);

    const startResize = (e: React.MouseEvent, key: string, currentWidth: number) => {
        e.preventDefault();
        resizingRef.current = { key, startX: e.clientX, startWidth: currentWidth };
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
    };

    const handleResizeMove = (e: MouseEvent) => {
        if (!resizingRef.current) return;
        const { key, startX, startWidth } = resizingRef.current;
        const diff = e.clientX - startX;
        setColumnWidths(prev => ({ ...prev, [key]: Math.max(50, startWidth + diff) }));
    };

    const handleResizeEnd = () => {
        resizingRef.current = null;
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
    };

    // Drag & Drop Logic
    const handleDragStart = (e: React.DragEvent, key: string) => {
        setDraggedCol(key);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, targetKey: string) => {
        e.preventDefault();
        if (!draggedCol || draggedCol === targetKey) return;

        const newOrder = [...columnOrder];
        const draggedIdx = newOrder.indexOf(draggedCol);
        const targetIdx = newOrder.indexOf(targetKey);

        if (draggedIdx > -1 && targetIdx > -1) {
            newOrder.splice(draggedIdx, 1);
            newOrder.splice(targetIdx, 0, draggedCol);
            setColumnOrder(newOrder);
        }
    };

    const handleDragEnd = () => setDraggedCol(null);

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
