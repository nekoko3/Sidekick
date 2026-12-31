# Sidekick

https://github.com/user-attachments/assets/623611f6-e337-43fb-af5f-bb636ed498cf


## 前提条件
以下のバージョンでの開発環境で動作確認しています。
- Node.js 24.22.1
- Python 3.12.16
- SAM CLI 1.174.1
- AWS CLI 2.34.14

## ローカル起動

### フロントエンド
1. frontend/.env.localを作成し、以下の1行を設定する

```
SIDEKICK_API_ORIGIN=http://127.0.0.1:3000
```

2. Viteを起動する
```
cd frontend
npm install
npm run dev
```

### バックエンド
1. docker composeを起動する（DBテーブル設定も含む）
```
cd backend
docker compose up -d
```

2. backend配下で以下を実行する

```
sam build
sam local start-api
```

3. ブラウザで以下を開く
`http://localhost:5173/`

### 停止
1. フロントエンドのVite、バックエンドのSAMをそれぞれ `Ctrl + C` で停止する。
2. docker composeを停止する。
```
docker compose down
```
