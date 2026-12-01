import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { apiFetch } from '../utils/api';

interface ApiEndpointDoc {
  method: string;
  path: string;
  authRequired: boolean;
  description: string;
}

interface ApiDocsResponse {
  service: string;
  version: string;
  authentication: string;
  endpoints: ApiEndpointDoc[];
}

interface ApiDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiDocsModal({ isOpen, onClose }: ApiDocsModalProps) {
  const [docs, setDocs] = useState<ApiDocsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    apiFetch<ApiDocsResponse>('/api/docs')
      .then((res) => {
        setDocs(res);
        setError(null);
      })
      .catch(() => setError('Unable to load API documentation.'));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-docs-title"
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E4E1DA] bg-[#FAF9F6] p-6 text-[#181715] shadow-xl dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
      >
        <div className="flex items-center justify-between border-b border-[#E4E1DA] pb-4 dark:border-[#2A2F2C]">
          <div>
            <h2 id="api-docs-title" className="font-display text-2xl font-semibold">
              REST API Reference
            </h2>
            <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
              {docs?.authentication ?? 'Bearer Token authentication'}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close API documentation"
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E4E1DA] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:hover:bg-[#171A18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <p className="mt-4 text-sm text-red-700 dark:text-red-300">{error}</p>
        ) : !docs ? (
          <p className="mt-4 text-sm text-[#54504A] dark:text-[#B5B9B4]">Loading endpoints...</p>
        ) : (
          <ul className="mt-5 divide-y divide-[#E4E1DA] dark:divide-[#2A2F2C]">
            {docs.endpoints.map((ep) => (
              <li key={`${ep.method}-${ep.path}`} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="font-semibold text-[#1B4D3E] dark:text-[#6EE7B7]">
                      {ep.method}
                    </span>
                    <span>{ep.path}</span>
                  </div>
                  <span className="text-xs text-[#54504A] dark:text-[#B5B9B4]">
                    {ep.authRequired ? 'Bearer Auth Required' : 'Public'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
                  {ep.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
