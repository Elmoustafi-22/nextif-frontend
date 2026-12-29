import { useEffect, useRef, type ReactNode } from "react";

const ModalDialog = ({ label, onClose, children }: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog ref={ref} aria-label={label}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-2xl max-h-[90dvh] overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/50">
      {children}
    </dialog>
  );
};

export default ModalDialog;
