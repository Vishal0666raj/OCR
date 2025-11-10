import React, { useState, useEffect } from "react";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  loading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, loading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    onFileSelect(file);

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(file.name);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className="border-2 border-dashed border-gray-300 rounded p-4 w-full flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <input
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        id="file-upload"
        onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
      />
      <label htmlFor="file-upload" className="cursor-pointer text-gray-600">
        {selectedFile ? (
          selectedFile.type.startsWith("image/") ? (
            <img src={preview as string} alt="Preview" className="max-h-48 object-contain rounded" />
          ) : (
            <p>{preview}</p>
          )
        ) : (
          <p>Drag & drop a file here, or click to select</p>
        )}
      </label>
      {loading && <p className="text-sm text-gray-500 mt-2">Processing...</p>}
    </div>
  );
};

export default FileUpload;
