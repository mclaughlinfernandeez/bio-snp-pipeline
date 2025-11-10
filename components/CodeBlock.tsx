
import React, { useState } from 'react';
import { ClipboardIcon, CheckIcon } from './icons';

interface CodeBlockProps {
  script: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ script }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(script).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="relative bg-slate-950 rounded-xl border border-slate-700">
      <div className="absolute top-2 right-2">
        <button
          onClick={handleCopy}
          className="p-2 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <CheckIcon className="w-5 h-5 text-green-400" />
          ) : (
            <ClipboardIcon className="w-5 h-5" />
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm">
        <code className="language-bash text-slate-300 font-mono">
          {script}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock;
