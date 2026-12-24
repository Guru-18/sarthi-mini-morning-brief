"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { httpRequest } from "@/lib/axios";

interface Stock {
  id: number;
  symbol: string;
  name: string;
  sector: string;
}

interface WatchlistItem {
  id: string;
  symbol: string;
  instrument: Stock;
}

async function fetchWatchlist() {
  const response = await httpRequest.get<WatchlistItem[]>("/watchlist");
  return response.data;
}

async function fetchStocks() {
  const response = await httpRequest.get<Stock[]>("/instrument");
  return response.data;
}

const showError = (error: unknown) => {
  const message = isAxiosError(error) && error.response?.data?.message;
  toast.error(message || "Something went wrong. Please try again.");
};

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selected, setSelected] = useState<Stock | null>(null);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    fetchWatchlist()
      .then((data) => {
        setItems(data);
        setStatus("Your watchlist is empty.");
      })
      .catch(() => setStatus("Could not load your watchlist."));

    fetchStocks()
      .then(setStocks)
      .catch(() => toast.error("Could not load stocks."));
  }, []);

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!selected) {
      toast.error("Please select a stock first.");
      return;
    }

    try {
      await httpRequest.post("/watchlist", { symbol: selected.symbol });
      setSelected(null);
      toast.success("Added to watchlist");
      setItems(await fetchWatchlist());
    } catch (error) {
      showError(error);
    }
  };

  const handleRemove = async (symbol: string) => {
    try {
      await httpRequest.delete(`/watchlist/${encodeURIComponent(symbol)}`);
      setItems((items) => items.filter((item) => item.symbol !== symbol));
      setStatus("Your watchlist is empty.");
      toast.success("Removed from watchlist");
    } catch (error) {
      showError(error);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Watchlist</h1>

      <form onSubmit={handleAdd} className="mt-6 flex max-w-md gap-2">
        <Combobox
          items={stocks}
          value={selected}
          onValueChange={setSelected}
          itemToStringLabel={(stock) => `${stock.symbol} - ${stock.name}`}
          isItemEqualToValue={(a, b) => a.id === b.id}
        >
          <ComboboxInput
            placeholder="Search stocks by symbol or name"
            aria-label="Search stocks"
            className="h-10 flex-1"
            showClear
          />
          <ComboboxContent>
            <ComboboxEmpty>No stocks found.</ComboboxEmpty>
            <ComboboxList>
              {(stock: Stock) => (
                <ComboboxItem key={stock.id} value={stock}>
                  <span className="font-medium">{stock.symbol}</span>
                  <span className="truncate text-muted-foreground">
                    {stock.name}
                  </span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Button type="submit" className="h-10 px-4">
          Add
        </Button>
      </form>

      {items.length === 0 ? (
        <p className="mt-6 text-muted-foreground">{status}</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="px-4">Symbol</TableHead>
                <TableHead className="px-4">Name</TableHead>
                <TableHead className="px-4">Sector</TableHead>
                <TableHead className="px-4 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="px-4 font-medium">
                    {item.symbol}
                  </TableCell>
                  <TableCell className="px-4">{item.instrument.name}</TableCell>
                  <TableCell className="px-4">
                    {item.instrument.sector}
                  </TableCell>
                  <TableCell className="px-4 text-right">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemove(item.symbol)}
                      aria-label={`Remove ${item.symbol}`}
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </main>
  );
}
