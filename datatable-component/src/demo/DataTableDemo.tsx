import { useState } from 'react';
import { DataTable } from '../components/DataTable';
import { ConfirmationModal } from '../components/reusable/ConfirmationModal';
import { Button } from '../components/reusable/Button';
import { Dropdown } from '../components/reusable/Dropdown';

import type { Column } from '../components/types';
import { type Patient } from '../services/patientService';
import { usePatients, useTheme } from '../hooks';

export default function DataTableDemo() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Custom Hooks
  const { 
    data, 
    loading, 
    pagination, 
    search, 
    setData: setLocalData 
  } = usePatients();
  
  const { theme, setTheme, isDark } = useTheme();

  const handleDelete = () => {
    const newData = data.filter(d => !selectedIds.includes(String(d.id)));
    setLocalData(newData);
    setSelectedIds([]);
    setIsDeleteModalOpen(false);
    // Optional: Call DELETE API here
  };

  // Patient List Configuration
  const columns: Column<Patient>[] = [
    { key: 'id', label: 'Patient ID', width: '100px', sortable: true, filterable: true },
    { key: 'name', label: 'Full Name', sortable: true, filterable: true },
    {
      key: 'dateOfBirth',
      label: 'Date of Birth',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span style={{ 
            padding: '4px 8px', 
            borderRadius: '12px', 
            fontSize: '12px',
            backgroundColor: value === 'active' 
              ? (isDark ? '#14532d' : '#dcfce7') 
              : (isDark ? '#334155' : '#f1f5f9'),
            color: value === 'active' 
              ? (isDark ? '#dcfce7' : '#166534') 
              : (isDark ? '#e2e8f0' : '#475569')
        }}>
          {String(value).toUpperCase()}
        </span>
      ),
    },
  ];

  return (
    <div style={{ 
        padding: '2rem', 
        width: '100%', 
        margin: '0', 
        minHeight: '100vh', 
        transition: 'all 0.3s',
        background: isDark ? '#020617' : '#f8fafc', 
        color: isDark ? '#e2e8f0' : '#0f172a' 
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            List of Patients ({pagination.totalItems})
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {selectedIds.length > 0 && (
            <Button 
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              Delete Selected ({selectedIds.length})
            </Button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: 500 }}>Theme:</label>
            <Dropdown
              trigger={
                <Button variant="outline" size="sm">
                  {theme.charAt(0).toUpperCase() + theme.slice(1)} ▼
                </Button>
              }
              isDarkMode={isDark}
              content={
                <div style={{ display: 'flex', flexDirection: 'column', padding: '4px' }}>
                  {['light', 'dark', 'system'].map((t) => (
                    <div 
                      key={t}
                      onClick={() => setTheme(t as any)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        fontSize: '14px',
                        background: theme === t ? (isDark ? '#334155' : '#f1f5f9') : 'transparent',
                        color: isDark ? '#f1f5f9' : '#0f172a'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = isDark ? '#334155' : '#f1f5f9'}
                      onMouseLeave={(e) => e.currentTarget.style.background = theme === t ? (isDark ? '#334155' : '#f1f5f9') : 'transparent'}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </div>
                  ))}
                </div>
              }
            />
          </div>
        </div>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <p>Selected Rows: {selectedIds.length} | Page: {pagination.currentPage}</p>
      </div>

      <DataTable
        columns={columns}
        data={data}
        keyField="id"
        selectable
        selectedRows={selectedIds}
        onSelectionChange={setSelectedIds}
        searchable
        onSearch={search.onSearch}
        loading={loading}
        
        // Server-Side flag
        serverSide={true}
        
        // Bonus Features
        enableExport
        enableColumnVisibility
        enableColumnFilter
        resizableColumns
        enableDarkMode={isDark}
        renderExpandedRow={(row) => (
          <div style={{ padding: '1rem' }}>
             <strong>Expanded Details for {row.name}:</strong>
             <p>Last Visit: {new Date(row.lastVisit).toDateString()}</p>
             <p>Department: {row.department}</p>
          </div>
        )}
        
        pagination={pagination}
      />
      
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        title="Delete Confirmation"
        message={`Are you sure you want to delete ${selectedIds.length} selected item(s)? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        isDarkMode={isDark}
      />
    </div>
  );
}
