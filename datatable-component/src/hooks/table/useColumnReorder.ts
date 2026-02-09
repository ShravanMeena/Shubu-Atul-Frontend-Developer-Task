import { useState, useCallback } from 'react';

export function useColumnReorder(
    columnOrder: string[],
    setColumnOrder: (newOrder: string[]) => void
) {
    const [draggedCol, setDraggedCol] = useState<string | null>(null);

    const handleDragStart = useCallback((e: React.DragEvent, key: string) => {
        setDraggedCol(key);
        e.dataTransfer.effectAllowed = 'move';
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent, targetKey: string) => {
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
    }, [draggedCol, columnOrder, setColumnOrder]);

    const handleDragEnd = useCallback(() => setDraggedCol(null), []);

    return {
        draggedCol,
        handleDragStart,
        handleDragOver,
        handleDragEnd
    };
}
