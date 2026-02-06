import React, { useRef, useEffect } from 'react';
import { Button } from './reusable/Button';
import styles from './DataTable.module.css';

interface TableControlsProps {
  searchable?: boolean;
  searchPlaceholder?: string;
  internalSearch: string;
  onSearchChange: (val: string) => void;
  onClearSearch: () => void;
  
  enableColumnVisibility?: boolean;
  configOpen: boolean;
  setConfigOpen: (open: boolean) => void;
  columnOrder: string[];
  initialColumns: any[];
  columnVisibility: Record<string, boolean>;
  onToggleColumn: (key: string) => void;
  draggedCol: string | null;
  onDragStart: (e: React.DragEvent, key: string) => void;
  onDragOver: (e: React.DragEvent, key: string) => void;
  onDragEnd: () => void;
  onShowAllIds: () => void;
  onResetDefault: () => void;
  
  enableExport?: boolean;
  onExport: () => void;
}

export const TableControls: React.FC<TableControlsProps> = ({
  searchable,
  searchPlaceholder = 'Search...',
  internalSearch,
  onSearchChange,
  onClearSearch,
  enableColumnVisibility,
  configOpen,
  setConfigOpen,
  columnOrder,
  initialColumns,
  columnVisibility,
  onToggleColumn,
  draggedCol,
  onDragStart,
  onDragOver,
  onDragEnd,
  onShowAllIds,
  onResetDefault,
  enableExport,
  onExport
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setConfigOpen(false);
      }
    }
    if (configOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [configOpen, setConfigOpen]);

  return (
    <div className={styles.controls}>
      <div className={styles.leftControls}>
        {searchable && (
          <div className={styles.searchWrapper}>
            <input
              type="text"
              placeholder={searchPlaceholder}
              className={styles.searchBar}
              value={internalSearch}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {internalSearch && (
              <button
                className={styles.clearSearchBtn}
                onClick={onClearSearch}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        )}
        {enableColumnVisibility && (
           <div className="dropdown" ref={dropdownRef} style={{ marginLeft: 8, position: 'relative' }}>
              <Button 
                variant={configOpen ? 'primary' : 'secondary'}
                onClick={() => setConfigOpen(!configOpen)}
              >
                Columns ⚙
              </Button>
              
              {configOpen && (
                <div className={styles.configPopover}>
                  <div className={styles.configHeader}>
                     <span>Configure Columns</span>
                     <Button variant="ghost" size="sm" onClick={() => setConfigOpen(false)} style={{ padding: 0, width: 24, height: 24 }}>✕</Button>
                  </div>
                  
                  <div className={styles.configList}>
                    {columnOrder.map((key) => {
                      const col = initialColumns.find((c: any) => c.key === key);
                      if (!col) return null;
                      return (
                         <div 
                           key={col.key} 
                           className={`${styles.configItem} ${draggedCol === col.key ? styles.dragging : ''}`}
                           draggable
                           onDragStart={(e) => onDragStart(e, col.key)}
                           onDragOver={(e) => onDragOver(e, col.key)}
                           onDragEnd={onDragEnd}
                         >
                            <span className={styles.dragHandle}>⋮⋮</span>
                            <input 
                              type="checkbox" 
                              className={styles.checkbox}
                              checked={!!columnVisibility[col.key]}
                              onChange={() => onToggleColumn(col.key)}
                            />
                            <span style={{ fontSize: 13, flex: 1 }}>{col.label}</span>
                         </div>
                      );
                    })}
                  </div>

                  <div className={styles.configActions}>
                     <Button variant="link" size="sm" onClick={onShowAllIds}>Show All</Button>
                     <Button 
                       variant="link"
                       size="sm"
                       className={styles.danger}
                       style={{ color: '#ef4444' }}
                       onClick={onResetDefault}
                     >
                       Reset Default
                     </Button>
                  </div>
                </div>
              )}
           </div>
        )}
      </div>
      <div className={styles.rightControls}>
        {enableExport && (
          <Button variant="secondary" onClick={onExport}>Export CSV</Button>
        )}
      </div>
    </div>
  );
};
