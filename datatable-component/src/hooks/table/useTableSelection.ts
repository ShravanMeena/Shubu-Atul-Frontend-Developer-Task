import { useState } from 'react';

export function useTableSelection(
    data: any[], // Using any[] here as specific T is hard to enforce generically without passed keyField accessor
    keyField: string,
    onSelectionChange?: (selectedIds: string[]) => void
) {
    const [localSelected, setLocalSelected] = useState<Set<string>>(new Set());

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allIds = data.map(d => String(d[keyField]));
            setLocalSelected(new Set(allIds));
            if (onSelectionChange) onSelectionChange(allIds);
        } else {
            setLocalSelected(new Set());
            if (onSelectionChange) onSelectionChange([]);
        }
    };

    const handleSelectRow = (id: string) => {
        const newCtx = new Set(localSelected);
        if (newCtx.has(id)) newCtx.delete(id);
        else newCtx.add(id);
        setLocalSelected(newCtx);
        if (onSelectionChange) onSelectionChange(Array.from(newCtx));
    };

    return {
        localSelected,
        setLocalSelected,
        handleSelectAll,
        handleSelectRow
    };
}
