import { useState, useCallback, useEffect } from 'react';
import { patientService, type Patient } from '../services/patientService';
import { Logger } from '../utils/logger';

export function usePatients() {
    const [data, setData] = useState<Patient[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchPatients = useCallback(async () => {
        setLoading(true);
        try {
            const response = await patientService.getPatients(page, pageSize, searchQuery);
            setData(response.data);
            setTotal(response.total);
        } catch (err) {
            Logger.error('Failed to fetch patients:', err);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, searchQuery]);

    useEffect(() => {
        fetchPatients();
    }, [fetchPatients]);

    const handleSearch = useCallback((query: string) => {
        setSearchQuery(query);
        setPage(1); // Reset to page 1 on new search
    }, []);

    const handlePageChange = useCallback((newPage: number) => {
        setPage(newPage);
    }, []);

    const handlePageSizeChange = useCallback((newSize: number) => {
        setPageSize(newSize);
        setPage(1); // Reset to page 1
    }, []);

    return {
        data,
        total,
        loading,
        pagination: {
            currentPage: page,
            pageSize,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
            totalItems: total,
        },
        search: {
            query: searchQuery,
            onSearch: handleSearch,
        },
        refresh: fetchPatients,
        setData, // Exposed for optimistic updates (e.g. delete)
    };
}
