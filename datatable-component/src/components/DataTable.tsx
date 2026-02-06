import { useEffect, useRef } from 'react';
import { AutoSizer, List, type ListRowRenderer } from 'react-virtualized';
import { ArrowUp, ArrowDown, ArrowUpDown, ChevronRight, ChevronDown } from 'lucide-react';
import 'react-virtualized/styles.css';
import type { DataTableProps } from './types';
import styles from './DataTable.module.css';
import { useDataTable } from '../hooks/useDataTable';
import { TableControls } from './TableControls';
import { TablePagination } from './TablePagination';

export function DataTable<T extends { id: string | number }>({
  columns: initialColumns,
  data,
  keyField,
  selectable,
  searchable,
  searchPlaceholder = 'Search...',
  onSearch,
  onSort,
  pagination,
  loading,
  emptyMessage = 'No data available',
  enableExport,
  enableColumnFilter,
  enableColumnVisibility,
  resizableColumns,
  enableDarkMode,
  renderExpandedRow,
  actions,
  onSelectionChange,
  serverSide
}: DataTableProps<T>) {

  const { state, setters, computed, handlers } = useDataTable({
    columns: initialColumns,
    data,
    keyField,
    pagination,
    onSearch,
    enableColumnFilter,
    onSort,
    onSelectionChange,
    selectable,
    renderExpandedRow,
    actions,
    enableExport,
    serverSide
  });

  const { visibleColumnsList, displayData, totalTableWidth } = computed;
  const { internalSearch, columnFilters, columnWidths, expandedRows } = state;

  const rowHeight = 48;
  const listRef = useRef<List>(null);
  useEffect(() => { listRef.current?.recomputeRowHeights(); }, [expandedRows]);

  const getRowHeight = ({ index }: { index: number }) => {
    const row = displayData[index];
    if (!row) return rowHeight;
    const rowId = String((row as Record<string, any>)[keyField]);
    return expandedRows.has(rowId) ? 150 : rowHeight;
  };

  const rowRenderer: ListRowRenderer = ({ index, key, style }) => {
    const row = displayData[index];
    if (!row) return null;
    const rowId = String((row as Record<string, any>)[keyField]);
    const isSelected = state.localSelected.has(rowId);
    const isExpanded = expandedRows.has(rowId);

    return (
      <div key={key} style={style}>
        <div 
           className={`${styles.tr} ${isSelected ? styles.selectedRow : ''}`}
           tabIndex={0}
           onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); handlers.handleSelectRow(rowId); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); (e.currentTarget.nextElementSibling as HTMLElement)?.focus(); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); (e.currentTarget.previousElementSibling as HTMLElement)?.focus(); }
           }}
        >
           {renderExpandedRow && (
              <div className={styles.td} style={{ width: 40, justifyContent: 'center', flex: '0 0 40px' }}>
                <span style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => handlers.toggleRowExpansion(rowId)}>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </span>
              </div>
           )}
           {selectable && (
             <div className={styles.td} style={{ width: 40, justifyContent: 'center', flex: '0 0 40px' }}>
               <input
                 type="checkbox"
                 className={styles.checkbox}
                 checked={isSelected}
                 onChange={() => handlers.handleSelectRow(rowId)}
                 tabIndex={-1}
               />
             </div>
           )}
           {visibleColumnsList.map(col => {
             const width = columnWidths[col.key] || col.width || 150;
             return (
               <div key={col.key} className={styles.td} style={{ width }} data-label={col.label}>
                 {col.render ? col.render((row as Record<string, any>)[col.key], row) : (row as Record<string, any>)[col.key]}
               </div>
             );
           })}
           {actions && (
             <div className={styles.td} style={{ width: 100, flex: '0 0 100px' }}>{actions(row)}</div>
           )}
        </div>
        {isExpanded && renderExpandedRow && (
           <div className={styles.expandedRow} style={{ width: '100%', padding: '0 16px' }}>
             <div className={styles.expandedContent}>{renderExpandedRow(row)}</div>
           </div>
        )}
      </div>
    );
  };

  return (
    <div className={`${styles.tableContainer} ${enableDarkMode ? styles.darkMode : ''}`}>
      <TableControls 
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        internalSearch={internalSearch}
        onSearchChange={handlers.handleSearch}
        onClearSearch={() => { handlers.handleSearch(''); onSearch?.(''); }}
        enableColumnVisibility={enableColumnVisibility}
        configOpen={state.configOpen}
        setConfigOpen={setters.setConfigOpen}
        columnOrder={state.columnOrder}
        initialColumns={initialColumns}
        columnVisibility={state.columnVisibility}
        onToggleColumn={handlers.toggleColumnVisibility}
        draggedCol={state.draggedCol}
        onDragStart={handlers.handleDragStart}
        onDragOver={handlers.handleDragOver}
        onDragEnd={handlers.handleDragEnd}
        onShowAllIds={() => setters.setColumnVisibility(initialColumns.reduce((acc, c) => ({...acc, [c.key]: true}), {}))}
        onResetDefault={handlers.resetColumns}
        enableExport={enableExport}
        onExport={handlers.handleExportCSV}
      />

      <div className={styles.tableWrapper} style={{ height: 600, position: 'relative' }}>
        {loading && (
          <div className={styles.loadingOverlay}>
            <div className={styles.spinner} />
            Loading patients...
          </div>
        )}
        <div className={styles.thead} style={{ minWidth: totalTableWidth }}>
            {renderExpandedRow && <div className={styles.th} style={{ width: 40, flex: '0 0 40px' }}></div>}
            {selectable && (
              <div className={styles.th} style={{ width: 40, flex: '0 0 40px' }}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  onChange={handlers.handleSelectAll}
                  checked={displayData.length > 0 && displayData.every(d => state.localSelected.has(String((d as Record<string, any>)[keyField])))}
                />
              </div>
            )}
            {visibleColumnsList.map(col => {
              const width = columnWidths[col.key] || col.width || 150;
              return (
                <div
                  key={col.key}
                  className={`${styles.th} ${col.sortable ? styles.sortable : ''}`}
                  style={{ width }}
                      onClick={() => {
                        if (col.sortable) {
                          handlers.handleSort(col.key);
                        }
                      }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                       {col.label}
                       {col.sortable && (
                         <span className={styles.sortIcon} style={{ opacity: state.sortConfig?.key === col.key ? 1 : 0.3 }}>
                           {state.sortConfig?.key === col.key ? (state.sortConfig.order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} />}
                         </span>
                       )}
                     </div>
                  </div>
                  {enableColumnFilter && col.filterable && (
                    <div className={styles.columnFilter} onClick={e => e.stopPropagation()}>
                       <input
                         type="text"
                         className={styles.filterInput}
                         placeholder="Filter..."
                         value={columnFilters[col.key] || ''}
                         onChange={(e) => handlers.handleColumnFilterChange(col.key, e.target.value)}
                       />
                       {columnFilters[col.key] && (
                         <button className={styles.filterClearBtn} onClick={(e) => { e.stopPropagation(); handlers.handleColumnFilterChange(col.key, ''); }}>✕</button>
                       )}
                    </div>
                  )}
                  {resizableColumns && (
                    <div
                      className={`${styles.resizer} ${handlers.resizingRef.current?.key === col.key ? styles.isResizing : ''}`}
                      onMouseDown={(e) => { e.stopPropagation(); handlers.startResize(e, col.key, Number(width)); }}
                    />
                  )}
                </div>
              );
            })}
            {actions && <div className={styles.th} style={{ width: 100, flex: '0 0 100px' }}>Actions</div>}
        </div>

        <div className={styles.tbody} style={{ flex: 1, height: '100%', minWidth: totalTableWidth }}>
            {displayData.length === 0 ? <div className={styles.emptyState}>{emptyMessage}</div> : (
               <AutoSizer>
                 {({ height, width }) => (
                   <List
                     ref={listRef}
                     width={width}
                     height={height}
                     rowCount={displayData.length}
                     rowHeight={getRowHeight}
                     rowRenderer={rowRenderer}
                     overscanRowCount={10}
                     selectedRows={state.localSelected} 
                     expandedRows={expandedRows}
                   />
                 )}
               </AutoSizer>
            )}
        </div>
      </div>

      {pagination && (
        <TablePagination 
          pagination={pagination}
          jumpPage={state.jumpPage}
          setJumpPage={setters.setJumpPage}
          onJump={handlers.handleJumpPage}
        />
      )}
    </div>
  );
}
