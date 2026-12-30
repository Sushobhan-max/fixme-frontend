"use client";

import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";
import ButtonSpinner from "./ButtonSpinner";
import { useState } from "react";

interface ConfirmModalProps {
  message: string;
  confirmText: string;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => Promise<boolean>;
  confirmationPhrase?: string;
}

export default function ConfirmModal({ message, loading, onClose, onConfirm, confirmText, confirmationPhrase }: ConfirmModalProps) {
  const [typedPhrase, setTypedPhrase] = useState("");
  const canConfirm = !confirmationPhrase || typedPhrase === confirmationPhrase;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    const success = await onConfirm();
    if (success) onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-[#E3E3DF] bg-white p-6 text-[#26262A] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div className="flex size-11 items-center justify-center rounded-full bg-red-500/10 text-red-400">
            <AlertTriangle className="size-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close confirmation"
            className="cursor-pointer rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X className="size-4" />
          </button>
        </div>

        <h2 className="text-lg font-semibold">Are you sure?</h2>
        <p className="mt-2 text-sm leading-6 text-[#66666E]">{message}</p>

        {confirmationPhrase && (
          <div className="mt-4">
            <label htmlFor="confirmation-phrase" className="mb-2 block text-sm text-white/70">
              Type <span className="font-semibold text-white">{confirmationPhrase}</span> to confirm
            </label>
            <input
              id="confirmation-phrase"
              type="text"
              value={typedPhrase}
              onChange={(event) => setTypedPhrase(event.target.value)}
              disabled={loading}
              autoFocus
              autoComplete="off"
              className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-primary"
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer rounded-lg border border-white/10 px-4 py-2 text-sm text-white/70 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading || !canConfirm}
            className="flex min-w-28 cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <><span>Deleting...</span><ButtonSpinner size={16} /></> : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
