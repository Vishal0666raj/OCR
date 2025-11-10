import React, { useRef, useState } from "react";
import Spinner from "./Spinner";

interface ExtractedTextProps {
  text: string;
  loading: boolean;
}

const ExtractedText: React.FC<ExtractedTextProps> = ({ text, loading }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (textareaRef.current) {
      textareaRef.current.select();
      document.execCommand("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col w-full gap-2 relative">
      <label className="font-semibold">Extracted Text</label>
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
  );
};

export default ExtractedText;
