import { useState, useRef, useCallback } from 'react';

export function useColumnResize() {
    const [columnWidths, setColumnWidths] = useState<Record<string, string | number>>({});
    const resizingRef = useRef<{ key: string, startX: number, startWidth: number } | null>(null);

    const handleResizeMove = useCallback((e: MouseEvent) => {
        if (!resizingRef.current) return;
        const { key, startX, startWidth } = resizingRef.current;
        const diff = e.clientX - startX;
        setColumnWidths(prev => ({ ...prev, [key]: Math.max(50, startWidth + diff) }));
    }, []);

    const handleResizeEnd = useCallback(() => {
        resizingRef.current = null;
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
    }, [handleResizeMove]);

    const startResize = useCallback((e: React.MouseEvent, key: string, currentWidth: number) => {
        e.preventDefault();
        resizingRef.current = { key, startX: e.clientX, startWidth: currentWidth };
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
    }, [handleResizeMove, handleResizeEnd]);

    return {
        columnWidths,
        setColumnWidths,
        startResize,
        resizingRef
    };
}
