import React, { useState } from "react";
import { FieldLabel } from "@puckeditor/core";
import { Upload, Image as ImageIcon } from "lucide-react";

interface ImageUploadFieldProps {
  field: { label?: string };
  name: string;
  value?: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  field,
  name,
  value = "",
  onChange,
  readOnly,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.url) {
        throw new Error(data?.error || "Não foi possível enviar a imagem.");
      }

      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no envio.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <FieldLabel label={field.label || name} readOnly={readOnly}>
      <div className="space-y-2">
        {value ? (
          <div className="relative h-24 w-full overflow-hidden rounded border border-neutral-300 bg-neutral-100">
            <img
              src={value}
              alt="Pré-visualização"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-16 w-full items-center justify-center rounded border border-dashed border-neutral-300 bg-neutral-50 text-xs text-neutral-500">
            <ImageIcon className="mr-1.5 h-4 w-4" />
            Sem imagem
          </div>
        )}

        <input
          type="text"
          value={value}
          disabled={readOnly || uploading}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/exemplo.jpeg"
          className="w-full rounded border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 outline-none focus:border-black"
        />

        {!readOnly && (
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-700">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Enviando…" : "Enviar nova imagem"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}

        {error && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    </FieldLabel>
  );
};
