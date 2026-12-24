export interface CsvStructure {
  symbol: string;
  name: string;
  date: string;
  sector: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}

export interface ImportRow {
  line: number;
  symbol: string;
  date: string;
  status: 'saved' | 'duplicate' | 'skipped';
  reason: string;
}

export interface ImportResult {
  totalRows: number;
  savedRows: number;
  duplicateRows: number;
  skippedRows: number;
  rows: ImportRow[];
}
