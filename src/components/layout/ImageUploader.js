"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Upload, Camera } from "lucide-react";

export default function ImageUploader({ value, onChange, label = "Image" }) {
  const [preview, setPreview] = useState(value || "");
  const cameraRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    setPreview(value || "");
  }, [value]);

  const handleFile = (file) => {
    if (!file) return;

    // Validate type
    if (!file.type.startsWith("image/")) {
      alert("Only image files are allowed");
      return;
    }

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Max file size is 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setPreview(base64String);
      onChange(base64String);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      {/* <Label>{label}</Label> */}

      <div className="flex items-center gap-4">
        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="h-16 w-16 rounded-lg object-cover border"
          />
        )}

        {/* Camera Button */}
        <button
          type="button"
          onClick={() => cameraRef.current.click()}
          className="h-9 flex items-center gap-2 px-4 py-1 rounded-md border border-dashed border-input hover:bg-muted/50 transition-colors"
        >
          <Camera className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Camera</span>
        </button>

        {/* Upload Button */}
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="h-9 flex items-center gap-2 px-4 py-1 rounded-md border border-dashed border-input hover:bg-muted/50 transition-colors"
        >
          <Upload className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Upload</span>
        </button>

        {/* Hidden Inputs */}

        {/* Camera (mobile will open camera) */}
        <Input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />

        {/* File Picker */}
        <Input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />
      </div>
    </div>
  );
}
