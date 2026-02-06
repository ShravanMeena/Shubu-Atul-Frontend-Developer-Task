export interface Patient {
    id: string;
    name: string;
    dateOfBirth: string;
    status: 'active' | 'inactive' | 'pending' | 'discharged';
    department: string;
    lastVisit: string;
}

const STATUSES: Patient['status'][] = ['active', 'inactive', 'pending', 'discharged'];
const DEPARTMENTS = ['Cardiology', 'Neurology', 'Pediatrics', 'Oncology', 'Orthopedics'];

export const generateMockData = (count: number): Patient[] => {
    return Array.from({ length: count }, (_, i) => ({
        id: `P-${1000 + i}`,
        name: `Patient ${i + 1}`,
        dateOfBirth: new Date(1950 + Math.floor(Math.random() * 50), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)).toISOString(),
        status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
        department: DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)],
        lastVisit: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)).toISOString(),
    }));
};

export const mockData = generateMockData(150);
