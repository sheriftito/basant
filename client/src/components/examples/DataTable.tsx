import { DataTable } from '../DataTable';

// TODO: remove mock functionality
const mockCustomers = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  name: `عميل ${i + 1}`,
  type: ['صادر', 'استيراد', 'ترانزيت', 'حر'][i % 4],
  phone: `05${String(i).padStart(8, '0')}`,
  balance: `${(Math.random() * 100000).toFixed(2)} ر.س`,
}));

const columns = [
  { header: 'الرقم', accessorKey: 'id' as const },
  { header: 'الاسم', accessorKey: 'name' as const },
  { header: 'النوع', accessorKey: 'type' as const },
  { header: 'الجوال', accessorKey: 'phone' as const },
  { 
    header: 'الرصيد', 
    accessorKey: 'balance' as const,
    cell: (value: string) => <span dir="ltr">{value}</span>
  },
];

export default function DataTableExample() {
  return (
    <div className="p-6">
      <DataTable
        data={mockCustomers}
        columns={columns}
        onEdit={(row) => console.log('Edit:', row)}
        onDelete={(row) => console.log('Delete:', row)}
        onView={(row) => console.log('View:', row)}
        searchPlaceholder="البحث في العملاء..."
      />
    </div>
  );
}
