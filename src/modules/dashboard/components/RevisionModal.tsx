import React, { useState } from "react";
import { X, RotateCcw } from "lucide-react";

interface RevisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (notes: string) => void;
  isSubmitting?: boolean;
}

export function RevisionModal({ isOpen, onClose, onConfirm, isSubmitting }: RevisionModalProps) {
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (notes.trim()) {
      onConfirm(notes.trim());
      setNotes("");
    }
  };

  const handleClose = () => {
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 animate-fade-in" onClick={handleClose} />
      <div className="relative bg-white rounded-xl shadow-modal w-full max-w-md animate-slide-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-semibold text-gray-900">Revision required</h3>
          </div>
          <button onClick={handleClose} className="p-1 rounded-md hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5">
          <p className="text-sm text-gray-500 mb-3">
            The task will return to the assignee&apos;s <strong>In progress</strong> column with your notes.
          </p>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Revision notes <span className="text-red-500">*</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Describe what needs to be changed or completed..."
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/40 resize-none"
            autoFocus
          />
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!notes.trim() || isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Sending back..." : "Send for revision"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** @deprecated Use RevisionModal */
export const RejectModal = RevisionModal;
