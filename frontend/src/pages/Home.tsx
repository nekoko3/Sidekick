import { useState } from "react";
import { Card } from "../component/Card";
import { Checkbox } from "../component/Checkbox";
import { Input } from "../component/Input";
import styles from "./Home.module.css";
import { Button } from "../component/Button";

export const Home = () => {
  // 小窓に残り時間を表示させるかどうか
  const [showTime, setShowTime] = useState(false);

  return (
    <Card>
      <h1>今から何する？</h1>
      <Input label="タスク宣言" placeholder="例: Sidekickを試す" />
      <Input
        label="予定時間"
        type="number"
        min={1}
        className={styles.scheduled_time_input}
        suffix={
          <div className={styles.suffix}>
            <span>分</span>
            <span className="supplement-text">※開始後に延長可能</span>
          </div>
        }
      />
      <div className={styles.checkbox_wrapper}>
        <Checkbox
          id="show-time"
          label="小窓に残り時間を表示"
          checked={showTime}
          onChange={(e) => setShowTime(e.currentTarget.checked)}
        />
      </div>
      <Button className={styles.button}>スタート</Button>
      <span className="supplement-text">
        ログインすると記録が保存されます。ゲストの記録は30分で消えます。
      </span>
    </Card>
  );
};
