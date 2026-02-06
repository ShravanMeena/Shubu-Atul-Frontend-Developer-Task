# Advanced Data Table Component

A reusable, production-ready Data Table component built with React 19+ and TypeScript.

## Features

- **Dynamic Columns**: Flexible configuration with custom renderers.
- **Sorting**: Multi-state sorting (Asc/Desc) on any column.
- **Pagination**: Client-side slicing supported out of the box, server-side compatible.
- **Search**: Built-in filtering or external search support.
- **Selection**: Row selection with "Select All" capability.
- **Responsive**: Adapts to mobile (card view), tablet (scroll), and desktop.
- **Accessibility**: Keyboard navigation support for sortable headers.

## Installation

This component relies on CSS Modules. Ensure your bundler supports them (Vite/Webpack default).

```bash
npm install
npm run dev
```

## Usage

```tsx
import { DataTable } from './components/DataTable';
import { Column } from './components/types';

interface User {
  id: string;
  name: string;
  role: string;
}

const columns: Column<User>[] = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', render: (val) => <b>{val}</b> },
];

export default function MyTable() {
  const data = [
    { id: '1', name: 'Alice', role: 'Admin' },
    { id: '2', name: 'Bob', role: 'User' },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      keyField="id"
      searchable
      sortable
    />
  );
}
```

## Props

| Prop | Type | Description |
|------|------|-------------|
| `columns` | `Column<T>[]` | Array of column definitions. |
| `data` | `T[]` | Data array to render. |
| `keyField` | `string` | Unique key for rows (e.g., 'id'). |
| `pagination` | `object` | Configuration for pagination. |
| `selectable` | `boolean` | Enable row selection checkboxes. |
| `selectedRows` | `string[]` | Controlled state for selected IDs. |
| `onSelectionChange` | `(ids: string[]) => void` | Callback for selection changes. |
| `loading` | `boolean` | Show loading overlay. |
| `emptyMessage` | `string` | Custom message for empty states. |

## Customization

Edit `DataTable.module.css` to adjust CSS variables for colors and spacing.

```css
.tableContainer {
  --primary-color: #2563eb;
  /* ... */
}
```
