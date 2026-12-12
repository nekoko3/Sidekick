import { useCallback, useState } from "react";
import {
  reasonOptions,
  type InputReasons,
  type ReasonValue,
} from "../constants/reasonOption";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import styles from "./PipReasonForm.module.css";

type Props = {
  onClickCancel: () => void;
  onRecord: (form: InputReasons) => void;
};

export const PiPReasonForm = ({ onClickCancel, onRecord }: Props) => {
  /** 入力された脱線理由 */
  const [formReason, setFormReason] = useState<InputReasons>({ reasons: [] });

  /** チェックボックス 変更イベントハンドラ */
  const handleOnChangeCheckbox = useCallback((value: ReasonValue) => {
    setFormReason((prev) => ({
      ...prev,
      reasons: prev.reasons.includes(value)
        ? prev.reasons.filter((v) => v !== value)
        : [...prev.reasons, value],
    }));
  }, []);

  /** テキスト入力 変更イベントハンドラ */
  const handleOnChangeInput = useCallback(
    (text: string) => {
      setFormReason({ reasons: formReason.reasons, othertext: text });
    },
    [formReason],
  );

  /** 記録するボタン クリックイベントハンドラ */
  const handleOnClickRecordButton = useCallback(() => {
    // 親画面に記録
    onRecord(formReason);

    // 記録したらフォームリセット
    setFormReason({ reasons: [], othertext: undefined });

    // このレイアウトを閉じる（キャンセル同等）
    onClickCancel();
  }, [formReason, onClickCancel, onRecord]);

  return (
    <div className={styles.container}>
      <p className={styles.title}>脱線選択</p>
      <div>
        <div className={styles.reasonOptions}>
          {reasonOptions.map(({ value, label }) => (
            <Checkbox
              key={value}
              id={value}
              label={label}
              value={value}
              onChange={() => handleOnChangeCheckbox(value)}
            />
          ))}
          <input
            type="text"
            className={styles.reasonInput}
            value={formReason.othertext ?? ""}
            onChange={(e) => handleOnChangeInput(e.target.value)}
          />
        </div>
      </div>
      <div className={styles.buttonWrapper}>
        <button className={styles.cancelButton} onClick={onClickCancel}>
          キャンセル
        </button>
        <Button
          className={styles.recordButton}
          onClick={handleOnClickRecordButton}
        >
          記録する
        </Button>
      </div>
    </div>
  );
};
