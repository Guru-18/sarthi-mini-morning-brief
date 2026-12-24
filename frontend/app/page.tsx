"use client";

import { Upload } from "lucide-react";

import { ImportResult, type ImportResultData } from "@/components/import-result";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useState } from "react";
import { httpRequest } from "@/lib/axios";
import { columns, exampleRows } from "@/lib/constant";

export default function Home() {
  console.log("NEXT_PUBLIC_BACKEND_URL:", process.env.NEXT_PUBLIC_BACKEND_URL);
  const [fileName, setFileName] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResultData | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file && !file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Unsupported file. Please choose a CSV file.");
      event.target.value = "";
      return;
    }

    if (file && file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10 MB. Please choose a smaller file.");
      event.target.value = "";
      return;
    }

    setFileName(file?.name || "");
    setFile(file || null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please choose a CSV file first.");
      return;
    }

    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await httpRequest.post<ImportResultData>(
        "/import/csv",
        formData,
      );

      setResult(response.data);

      if (response.data.savedRows > 0) {
        toast.success("Data uploaded successfully!");
      } else {
        toast.warning("No new rows were saved. See the result below.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload file. Please try again.");
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-12 px-6 py-16">
        <section className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Import your daily stock prices
            </h1>
            <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">
              Upload a CSV of daily prices to add them to your instruments.
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <label htmlFor="csv-file" className="font-medium">
              Price file: {fileName}
            </label>
            <p
              id="csv-file-hint"
              className="mt-1 text-sm text-muted-foreground"
            >
              CSV only, up to 10 MB
            </p>
            <Input
              id="csv-file"
              type="file"
              accept=".csv"
              aria-describedby="csv-file-hint"
              onChange={handleFileChange}
              className="mt-4 h-11 cursor-pointer py-2 file:mr-3 file:cursor-pointer"
            />
            <Button
              type="button"
              onClick={handleUpload}
              className="mt-3 h-11 w-full text-base"
            >
              <Upload aria-hidden="true" />
              Upload file
            </Button>
          </div>
        </section>

        {result && <ImportResult result={result} />}

        <section aria-labelledby="format-heading" className="min-w-0">
          <h2 id="format-heading" className="font-medium">
            Example file
          </h2>
          <div
            className="mt-3 overflow-x-auto rounded-xl border"
            tabIndex={0}
            role="region"
            aria-labelledby="format-heading"
          >
            <table className="w-full text-left font-mono text-sm whitespace-nowrap tabular-nums">
              <thead className="bg-muted">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="px-4 py-2.5 font-medium"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                {exampleRows.map((row) => (
                  <tr key={`${row[0]}-${row[1]}`} className="border-t">
                    {row.map((value, index) => (
                      <td key={columns[index]} className="px-4 py-2.5">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
