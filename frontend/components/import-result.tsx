"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ImportRow {
  line: number;
  symbol: string;
  date: string;
  status: "saved" | "duplicate" | "skipped";
  reason: string;
}

export interface ImportResultData {
  totalRows: number;
  savedRows: number;
  duplicateRows: number;
  skippedRows: number;
  rows: ImportRow[];
}

const PAGE_SIZE = 50;

const statusStyles = {
  saved: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  duplicate:
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  skipped: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

const statusLabels = {
  saved: "Saved",
  duplicate: "Duplicate",
  skipped: "Skipped",
};

export function ImportResult({ result }: { result: ImportResultData }) {
  const withStatus = (status: ImportRow["status"]) =>
    result.rows.filter((row) => row.status === status);

  const tabs = [
    { value: "all", label: "Total", count: result.totalRows, rows: result.rows },
    {
      value: "saved",
      label: "Saved",
      count: result.savedRows,
      rows: withStatus("saved"),
    },
    {
      value: "duplicate",
      label: "Duplicate",
      count: result.duplicateRows,
      rows: withStatus("duplicate"),
    },
    {
      value: "skipped",
      label: "Skipped",
      count: result.skippedRows,
      rows: withStatus("skipped"),
    },
  ];

  return (
    <section aria-labelledby="result-heading" className="min-w-0">
      <h2 id="result-heading" className="font-medium">
        Import result
      </h2>

      <Tabs defaultValue="all" className="mt-3">
        <div className="overflow-x-auto overflow-y-hidden">
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                {tab.label} ({tab.count.toLocaleString("en-US")})
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <RowsTable rows={tab.rows} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function RowsTable({ rows }: { rows: ImportRow[] }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(rows.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;

  if (rows.length === 0) {
    return (
      <p className="rounded-xl border px-4 py-6 text-muted-foreground">
        No rows here.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="px-4">Line</TableHead>
              <TableHead className="px-4">Symbol</TableHead>
              <TableHead className="px-4">Date</TableHead>
              <TableHead className="px-4">Status</TableHead>
              <TableHead className="px-4">Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(start, start + PAGE_SIZE).map((row) => (
              <TableRow key={row.line}>
                <TableCell className="px-4 tabular-nums">{row.line}</TableCell>
                <TableCell className="px-4">{row.symbol || "–"}</TableCell>
                <TableCell className="px-4 tabular-nums">
                  {row.date || "–"}
                </TableCell>
                <TableCell className="px-4">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                  >
                    {statusLabels[row.status]}
                  </span>
                </TableCell>
                <TableCell className="px-4 text-muted-foreground">
                  {row.reason || "–"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pageCount > 1 && (
        <div className="mt-3 flex items-center justify-between text-muted-foreground">
          <span>
            Page {page + 1} of {pageCount}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page === pageCount - 1}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
