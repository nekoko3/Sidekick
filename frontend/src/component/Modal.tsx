import { useEffect, useRef } from "react";
import styles from "./Modal.module.css";
import { Button } from "./Button";

type Props = {
  isOpen: boolean;
  title: string;
  children?: React.ReactNode;
  onClose?: () => void;
  activeButton: {
    title: string;
    onClick: () => void;
    color?: "accent" | "danger";
    disabled?: boolean;
  };
};

export const Modal = ({
  isOpen,
  title,
  children,
  onClose,
  activeButton,
}: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [isOpen]);

  return (
    <dialog className={styles.wrapper} ref={dialogRef} onClose={onClose}>
      <h2 className={styles.title}>{title}</h2>
      {children}
      <div className={styles.buttonWrapper}>
        <Button buttonStyle="outline" onClick={onClose}>
          キャンセル
        </Button>
        <Button
          onClick={activeButton.onClick}
          disabled={activeButton.disabled}
          style={
            activeButton.color === "danger"
              ? { backgroundColor: "var(--color-danger)" }
              : { backgroundColor: "var(--color-accent)" }
          }
        >
          {activeButton.title}
        </Button>
      </div>
    </dialog>
  );
};
