# Design Guidelines: Customs Operations Management System

## Design Approach
**Design System**: Material Design adapted for RTL Arabic interfaces, optimized for data-dense enterprise applications. This system provides:
- Clear hierarchy for complex forms and data tables
- Proven patterns for financial/operational interfaces
- Strong foundation for RTL layouts
- Professional, trustworthy aesthetic appropriate for government/customs work

## Core Design Principles
1. **Data Clarity First**: Information density balanced with readability
2. **RTL Optimization**: Native right-to-left flow, never mirrored
3. **Operational Efficiency**: Minimize clicks, maximize visibility
4. **Professional Authority**: Clean, governmental aesthetic building trust

---

## Typography

### Font System
- **Primary**: IBM Plex Sans Arabic (via Google Fonts CDN)
  - Excellent Arabic support with matching Latin characters
  - Professional, highly legible for data-heavy interfaces
  
### Type Scale
- **Display (Dashboard Titles)**: text-2xl (24px), font-semibold
- **Page Headers**: text-xl (20px), font-semibold
- **Section Headers**: text-lg (18px), font-medium
- **Body Text**: text-base (16px), font-normal
- **Table Data**: text-sm (14px), font-normal
- **Labels/Captions**: text-sm (14px), font-medium
- **Metadata/Secondary**: text-xs (12px), font-normal

### RTL Typography Rules
- All text alignment: `text-right` by default (RTL context)
- Numbers: Display LTR within RTL context using `dir="ltr"` on number containers
- Mixed content: Proper bidi handling for names, addresses

---

## Layout System

### Spacing Primitives
Use Tailwind units: **2, 3, 4, 6, 8, 12, 16** for consistent rhythm
- Tight spacing (within components): p-2, gap-2, space-y-3
- Component padding: p-4, p-6
- Section spacing: py-8, py-12
- Page margins: px-6, px-8

### Grid Structure
- **Sidebar Navigation**: Fixed 260px width (right-aligned for RTL)
- **Main Content**: Fluid with max-w-7xl container
- **Form Layouts**: 2-column grid (md:grid-cols-2) for input pairs
- **Dashboard Cards**: 3-4 column grid (md:grid-cols-2 lg:grid-cols-4) for metrics
- **Table Container**: Full width with horizontal scroll on mobile

### Page Layout Pattern
```
[Sidebar (260px - right)] [Main Content (flex-1)]
                          [Header Bar - breadcrumb + actions]
                          [Content Area - forms/tables]
                          [Footer - pagination/actions]
```

---

## Component Library

### Navigation
**Sidebar (Right-Aligned)**
- Fixed position, full height
- Nested menu structure with expand/collapse icons
- Active state: Subtle background (bg-blue-50), border accent (border-r-4 border-blue-600)
- Icons from lucide-react (24px) with text labels
- Grouped by module with section dividers

**Top Bar**
- User profile (left corner for RTL)
- Notifications icon
- Breadcrumb navigation (right-to-left flow)
- Quick actions dropdown

### Data Tables
**Primary Pattern**: TanStack Table implementation
- **Header Row**: bg-gray-50, text-sm font-semibold, py-3, px-4, border-b-2
- **Data Rows**: Alternating subtle backgrounds (even: bg-white, odd: bg-gray-50/50)
- **Cell Padding**: px-4 py-3
- **Row Hover**: bg-blue-50 transition
- **Action Column**: Fixed right position with icon buttons (Edit, Delete, View)
- **Pagination**: Bottom bar with 10/page default, page jumper, total count
- **Search Bar**: Top-right with icon, w-64, debounced input
- **Filters**: Dropdown pills above table (Status, Date Range, Customer Type)
- **Empty State**: Centered illustration + text + CTA button

### Forms
**Structure**
- Card container: bg-white, rounded-lg, shadow-sm, p-6
- Label positioning: Above input, text-sm font-medium, mb-2
- Required indicator: Red asterisk after label (before for RTL)
- Input groups: 2-column grid for related fields
- Section dividers: border-t with margin for grouped fields

**Input Components**
- Text inputs: border, rounded-md, px-4 py-2.5, focus:ring-2 focus:ring-blue-500
- Select dropdowns: Chevron icon (left for RTL), full styling
- Date pickers: Calendar icon prefix, proper RTL date formatting
- Number inputs: Left-aligned within input (numbers are LTR), step controls
- Textareas: min-h-24, resize-y
- Checkboxes/Radio: Aligned right with label to left (RTL)

**Validation States**
- Error: Red border (border-red-500), error message below (text-red-600 text-sm)
- Success: Green border (border-green-500)
- Disabled: bg-gray-100, cursor-not-allowed, opacity-60

### Buttons
**Primary Action**: bg-blue-600, hover:bg-blue-700, text-white, px-6 py-2.5, rounded-md, font-medium
**Secondary Action**: border-2 border-gray-300, hover:border-gray-400, bg-white, px-6 py-2.5
**Danger Action**: bg-red-600, hover:bg-red-700, text-white
**Icon Buttons**: p-2, rounded-md, hover:bg-gray-100
**Button Groups**: Flex row-reverse gap-3 (for RTL action order)

### Cards & Panels
**Dashboard Metric Cards**
- White background, rounded-lg, shadow-sm
- Padding: p-6
- Icon in colored circle (top-right for RTL)
- Large number display (text-3xl font-bold)
- Label below (text-sm text-gray-600)
- Trend indicator with arrow icon

**Detail Panels**
- Bordered sections with headers
- Definition list pattern for key-value pairs (dt: font-medium, dd: text-gray-700)
- Action buttons in header-right (left for RTL)

### Modals & Dialogs
- Overlay: bg-black/50
- Modal: max-w-2xl, bg-white, rounded-lg, shadow-xl
- Header: border-b, px-6 py-4, with close button (left for RTL)
- Body: px-6 py-4
- Footer: border-t, px-6 py-4, actions right-aligned (left for RTL)

### Toasts & Notifications
- Fixed position: bottom-left (for RTL)
- 4 variants: Success (green), Error (red), Warning (yellow), Info (blue)
- Icon + message + close button
- Auto-dismiss after 5s with progress bar

---

## Images & Assets

### Icons
**Library**: lucide-react via CDN
- Consistent 20px for inline icons, 24px for standalone
- Stroke width: 2
- Properly mirrored for RTL where directional (arrows, chevrons)

### Illustrations
**Empty States**: Simple line illustrations
- Customer list empty: Document with person icon
- No transactions: Safe/vault illustration
- No reports: Chart/graph illustration

**No large hero images** - This is an enterprise dashboard application. Focus remains on data and functionality.

---

## RTL-Specific Considerations

### Critical RTL Rules
1. **Layout Direction**: Apply `dir="rtl"` to html element
2. **Tailwind RTL**: Use logical properties (start/end instead of left/right)
3. **Number Display**: Keep numbers LTR with `dir="ltr"` span wrapper
4. **Icons**: Mirror directional icons (arrows, chevrons) using transform: scaleX(-1)
5. **Forms**: Labels right-aligned, inputs right-aligned for text, left for numbers
6. **Tables**: Headers and data align right, action column fixed right
7. **Navigation**: Sidebar on right, dropdown menus expand left
8. **Scrollbars**: Position appropriately for RTL

### Mixed Content Handling
- Customer names (Arabic): RTL
- Reference numbers (EN-2024-001): LTR in RTL context
- Amounts with currency symbols: Numbers LTR, symbol position per locale

---

## Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation with visible focus states (ring-2 ring-blue-500)
- ARIA labels in Arabic for screen readers
- Color contrast minimum 4.5:1
- Form labels properly associated
- Error messages announced to screen readers

---

## Performance Patterns
- Virtualized tables for 100+ rows
- Lazy loading for large data sets
- Optimistic UI updates
- Skeleton loaders during data fetch
- Debounced search inputs (300ms)