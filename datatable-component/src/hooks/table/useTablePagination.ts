
import { useState, useEffect, useMemo } from 'react';

type Pagination = {
    pageSize: number;
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
};

export function useTablePagination<T>(
    sortedData: T[],
    pagination?: Pagination,
    serverSide: boolean = false
) {
    const [jumpPage, setJumpPage] = useState(pagination?.currentPage || 1);

    // Sync Jump Page with current page
    useEffect(() => {
        if (pagination) setJumpPage(pagination.currentPage);
    }, [pagination?.currentPage]);

    const displayData = useMemo(() => {
        // If serverSide is enabled, assume executed data is already paginated
        if (serverSide || !pagination) return sortedData;

        if (sortedData.length > pagination.pageSize) {
            const start = (pagination.currentPage - 1) * pagination.pageSize;
            return sortedData.slice(start, start + pagination.pageSize);
        }
        return sortedData;
    }, [sortedData, pagination, serverSide]);

    const handleJumpPage = () => {
        if (!pagination) return;
        const page = Number(jumpPage);
        const maxPage = Math.ceil(pagination.totalItems / pagination.pageSize);
        if (page >= 1 && page <= maxPage) pagination.onPageChange(page);
        else setJumpPage(pagination.currentPage);
    };

    return {
        displayData,
        jumpPage,
        setJumpPage,
        handleJumpPage
    };
}
