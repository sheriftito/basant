declare module 'jspdf-autotable' {
  import { jsPDF } from 'jspdf';

  export interface ColumnInput {
    header?: string;
    dataKey?: string;
  }

  export interface Styles {
    font?: string;
    fontStyle?: 'normal' | 'bold' | 'italic' | 'bolditalic';
    overflow?: 'linebreak' | 'ellipsize' | 'visible' | 'hidden';
    fillColor?: number | number[] | string;
    textColor?: number | number[] | string;
    halign?: 'left' | 'center' | 'right';
    valign?: 'top' | 'middle' | 'bottom';
    fontSize?: number;
    cellPadding?: number;
    lineColor?: number | number[] | string;
    lineWidth?: number;
  }

  export interface UserOptions {
    head?: ColumnInput[][] | string[][];
    body?: any[][];
    foot?: ColumnInput[][];
    startY?: number;
    margin?: number;
    pageBreak?: 'auto' | 'avoid' | 'always';
    styles?: Styles;
    headStyles?: Styles;
    bodyStyles?: Styles;
    footStyles?: Styles;
    alternateRowStyles?: Styles;
    columnStyles?: { [key: string]: Styles };
  }

  export default function autoTable(doc: jsPDF, options: UserOptions): void;
}
