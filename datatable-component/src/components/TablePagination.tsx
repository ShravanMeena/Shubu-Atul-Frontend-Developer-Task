import React from 'react';
import { Button } from './reusable/Button';
import styles from './DataTable.module.css';

interface TablePaginationProps {
  pagination: {
    pageSize: number;
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
  };
  jumpPage: number;
  setJumpPage: (page: number) => void;
  onJump: () => void;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  pagination,
  jumpPage,
  setJumpPage,
  onJump
}) => {
  const maxPage = Math.ceil(pagination.totalItems / pagination.pageSize);

  return (
    <div className={styles.pagination}>
      <div className={styles.pageControls} style={{ gap: '16px' }}>
         <span>
           Showing {Math.min(pagination.totalItems, (pagination.currentPage - 1) * pagination.pageSize + 1)} – {Math.min(pagination.currentPage * pagination.pageSize, pagination.totalItems)} of {pagination.totalItems} entries
         </span>
         {pagination.onPageSizeChange && (
           <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
             Rows per page:
             <select 
               value={pagination.pageSize}
               onChange={(e) => pagination.onPageSizeChange?.(Number(e.target.value))}
               className={styles.pageSizeSelect}
             >
               {[10, 25, 50, 100,250,500,1000].map(size => (
                 <option key={size} value={size}>{size}</option>
               ))}
             </select>
           </div>
         )}
      </div>
      <div className={styles.pageControls}>
         <Button 
           variant="secondary"
           size="sm"
           disabled={pagination.currentPage === 1}
           onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
         >
           Previous
         </Button>
         <span style={{ margin: '0 8px' }}>Page {pagination.currentPage}</span>
         <Button 
           variant="secondary"
           size="sm"
           disabled={pagination.currentPage * pagination.pageSize >= pagination.totalItems}
           onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
         >
           Next
         </Button>
         <div className={styles.jumpToPage}>
           Go to:
            <input 
              type="number" 
              min={1} 
              max={maxPage}
              className={styles.jumpInput}
              value={jumpPage}
              onChange={(e) => setJumpPage(Number(e.target.value))}
              onBlur={onJump}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onJump();
              }}
            />
         </div>
      </div>
    </div>
  );
};
