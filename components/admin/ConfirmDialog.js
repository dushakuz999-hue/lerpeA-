import React from 'react';

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  confirmVariant = 'danger'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-stone-950/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center backdrop-blur-sm">
      <div className="relative glass-panel panel-xl max-w-md w-full mx-4 transform transition-all">
        <div className="p-6 md:p-8">
          <div className="flex items-start mb-4">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-lg font-bold text-stone-950">
                {title}
              </h3>
              <p className="mt-2 text-sm body-copy">
                {message}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={onCancel}
              className="secondary-btn"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-6 rounded-full bg-red-600 text-white border border-red-600 shadow-[0_16px_36px_rgba(220,38,38,0.16)] hover:bg-red-700 hover:border-red-700 transition-all font-semibold"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
