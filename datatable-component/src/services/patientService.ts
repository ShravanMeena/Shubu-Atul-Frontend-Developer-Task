export interface Patient {
    id: string;
    name: string;
    dateOfBirth: string;
    status: 'active' | 'inactive' | 'pending' | 'discharged';
    department: string;
    lastVisit: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const patientService = {
    getPatients: async (page: number, limit: number, search: string = ''): Promise<PaginatedResponse<Patient>> => {
        const queryParams = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            search
        });
        const response = await fetch(`${API_BASE_URL}/patients?${queryParams}`);
        if (!response.ok) {
            throw new Error('Failed to fetch patients');
        }
        return response.json();
    },

    deletePatient: async (id: string): Promise<void> => {
        // Placeholder for future DELETE endpoint
        // await fetch(`${API_BASE_URL}/patients/${id}`, { method: 'DELETE' });
        console.log(`Deleting patient ${id} (simulated)`);
    }
};
