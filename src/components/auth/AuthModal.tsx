
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';

export function AuthModal({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function closeModal() {
    router.back();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Monetiq authentication"
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-4 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="pointer-events-none flex min-h-full items-center justify-center">
        <motion.div
          initial={
            reducedMotion
              ? false
              : { opacity: 0, scale: 0.96, y: 14 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-auto relative max-h-[90dvh] w-full max-w-[850px] overflow-y-auto rounded-[24px] border border-[#DCE3D9] bg-[#FAF9F6] shadow-2xl"
        >
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close authentication"
            className="absolute right-4 top-4 z-50 flex h-9 w-9 items-center justify-center rounded-full text-[#53665A] transition-colors hover:bg-[#E5EBE1]"
          >
            <X className="h-5 w-5" />
          </button>

        <div className="auth-modal-content">
            {children}
            </div>
        </motion.div>
      </div>
    </dialog>
  );
}
