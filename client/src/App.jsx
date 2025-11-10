import { useState, useRef } from "react";
import axios from "axios";
import Heading from "./components/Heading";
import SubHeading from "./components/SubHeading";
import Spinner from "./components/Spinner";

const App = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  // Copy text to clipboard
  const handleCopy = () => {
    if (textareaRef.current) {
      textareaRef.current.select();
      document.execCommand("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Handle file selection & preview
  const handleFileChange = (event) => {
    const selected = event.target.files[0];
    if (!selected) return;

    setFile(selected);
    setText("");
    setCopied(false);

    if (selected.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setPreview(reader.result);
      reader.readAsDataURL(selected);
    } else {
      setPreview(selected.name); // PDF filename preview
    }
  };

  // Submit file to backend
  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setText("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/extractTextFromFile`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setText(res.data.text || "");
    } catch (err) {
      console.error(err);
      alert("Failed to extract text. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center font-poppins">
      <Heading content="ImagineText" />
      <SubHeading content="Convert images & PDFs to editable text using TesseractJS." />

      <div className="flex flex-col md:flex-row gap-6 mt-6 w-full max-w-5xl">
        {/* File Upload */}
        <div className="flex flex-col gap-4 w-full md:w-1/2">
          <div
            className="border-2 border-dashed border-gray-300 rounded p-4 w-full flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition"
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFileChange({ target: { files: e.dataTransfer.files } });
              }
            }}
            onDragOver={(e) => e.preventDefault()}
          >
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              id="file-upload"
              onChange={handleFileChange}
            />
            <label htmlFor="file-upload" className="cursor-pointer text-gray-600">
              {file
                ? file.type.startsWith("image/")
                  ? <img src={preview} alt="Preview" className="max-h-48 object-contain rounded" />
                  : <p>{preview}</p>
                : <p>Drag & drop a file here, or click to select</p>}
            </label>
            {loading && <p className="text-sm text-gray-500 mt-2">Processing...</p>}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!file || loading}
            className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Extract Text"}
          </button>
        </div>

        {/* Extracted Text */}
        <div className="flex flex-col w-full md:w-1/2 relative">
          <label className="font-semibold mb-2">Extracted Text</label>
          {loading ? (
            <div className="h-64 border rounded bg-gray-50 flex justify-center items-center">
              <Spinner />
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={text}
              readOnly
              className="h-64 w-full border rounded p-2 bg-gray-50 resize-none"
            />
          )}
          {text && !loading && (
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
