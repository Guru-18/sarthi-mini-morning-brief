"use client";

import { useEffect, useState } from "react";

import { httpRequest } from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Flag {
  type: string;
  severity: "Critical" | "Caution" | "Info";
  message: string;
}

interface Stock {
  symbol: string;
  status: "OK" | "NO_DATA" | "INSUFFICIENT_HISTORY";
  message?: string;
  close?: number;
  dayChange?: number;
  volumeRatio?: number;
  previous20DayHigh?: number;
  previous20DayLow?: number;
  summary?: string;
  flags: Flag[];
}

interface Brief {
  date: string;
  stocks: Stock[];
}

const flagColors = {
  Critical: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  Caution: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Info: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BriefPage() {
  const [brief, setBrief] = useState<Brief | null>(null);
  const [status, setStatus] = useState("Loading...");
  const [date, setDate] = useState("");

  useEffect(() => {
    httpRequest
      .get<Brief>(`/brief${date ? `?date=${date}` : ""}`)
      .then((response) => {
        setBrief(response.data);
        setDate(response.data.date);
      })
      .catch(() => setStatus("Could not load the brief."));
  }, [date]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Brief</h1>

      {!brief && <p className="mt-2 text-muted-foreground">{status}</p>}

      {brief && (
        <div className="flex items-center gap-4 mt-2 text-muted-foreground w-100">
          Data as of{" "}
          <Input
            type="date"
            onChange={(e) => setDate(e.target.value)}
            value={date}
            className="w-50"
          />
        </div>
      )}

      {brief?.stocks.length === 0 && (
        <p className="mt-6">Add stocks to your watchlist to see them here.</p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {brief?.stocks.map((stock) => (
          <StockCard key={stock.symbol} stock={stock} />
        ))}
      </div>
    </main>
  );
}

function StockCard({ stock }: { stock: Stock }) {
  return (
    <article className="rounded-xl border bg-card p-4">
      <h2 className="text-lg font-semibold">{stock.symbol}</h2>

      {stock.flags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {stock.flags.map((flag) => (
            <li
              key={flag.type}
              className={`rounded-md px-2 py-1 text-sm ${flagColors[flag.severity]}`}
            >
              <b>{flag.severity}:</b> {flag.message}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3">{stock.summary ?? stock.message}</p>

      <dl className="mt-3 border-t pt-3 text-sm">
        <Fact label="Close" value={stock.close?.toFixed(2)} />
        <Fact label="Day change" value={stock.dayChange?.toFixed(2)} unit="%" />
        <Fact
          label="Volume vs 20-day average"
          value={stock.volumeRatio?.toFixed(2)}
          unit="x"
        />
        <Fact
          label="Previous 20-day high"
          value={stock.previous20DayHigh?.toFixed(2)}
        />
        <Fact
          label="Previous 20-day low"
          value={stock.previous20DayLow?.toFixed(2)}
        />
      </dl>
    </article>
  );
}

function Fact({
  label,
  value,
  unit = "",
}: {
  label: string;
  value?: string;
  unit?: string;
}) {
  return (
    <div className="flex justify-between gap-4 py-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">
        {value ? value + unit : "Not available"}
      </dd>
    </div>
  );
}
