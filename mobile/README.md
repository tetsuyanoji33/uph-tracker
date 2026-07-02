# 大葉クエスト（UPH計測ツール） — iOS アプリ

倉庫作業の UPH（1人あたり時間処理数）を計測する Web アプリを、Expo（React Native）で iPhone アプリ化したものです。

- 元の Web 版のドメインロジック（`src/domain`, `src/lib/time.ts`）をそのまま移植
- データ保存は `localStorage` → **AsyncStorage**（端末内保存、オフライン動作）
- UI は React Native で再実装（画面・機能は Web 版と同一）

## 構成

```
mobile/
├─ App.tsx                  # 画面全体の状態とロジック
├─ src/
│  ├─ components/           # MeasurePanel / ResultCard / HistoryList / ConfirmDialog
│  ├─ hooks/                # useStopwatch / useRecords
│  ├─ domain/               # uph.ts（計算） / validation.ts（入力検証）
│  ├─ lib/                  # time.ts / storage.ts（AsyncStorage） / id.ts（UUID）
│  ├─ theme.ts              # 色・余白・フォントサイズのトークン
│  └─ types.ts
├─ app.json                 # Expo 設定（アプリ名・bundleIdentifier 等）
└─ eas.json                 # EAS Build / Submit 設定
```

## 開発（実機で動作確認）

Mac がなくても **Expo Go アプリ** で確認できます。

```bash
cd mobile
npm install
npx expo start
```

表示された QR コードを iPhone の Expo Go アプリ（App Store で無料）で読み取ると実機で起動します。

## iPhone アプリとしてリリースする手順（Mac 不要・EAS クラウドビルド）

App Store 配信には **Apple Developer Program 登録（年 99 USD）** が必要です。

### 1. EAS CLI とログイン

```bash
npm install -g eas-cli
eas login            # Expo アカウント（無料）でログイン
```

### 2. プロジェクトを EAS に紐付け

```bash
cd mobile
eas init             # projectId を app.json に書き込みます
```

### 3. クラウドで iOS ビルド（Mac 不要）

```bash
eas build --platform ios --profile production
```

- Apple Developer アカウントの認証と証明書は EAS が対話的に自動生成します。
- 実機テストだけしたい場合は `--profile preview`（シミュレータ用）や、
  ホーム画面に直接入れたい場合は Ad Hoc 配布を選べます。

### 4. App Store に提出

```bash
eas submit --platform ios --profile production
```

その後は [App Store Connect](https://appstoreconnect.apple.com/) でスクリーンショット・
説明文・審査情報を入力して審査に提出します。

## メモ

- `app.json` の `ios.bundleIdentifier` は `com.tetsuyanoji33.uphtracker` に設定済み。
  必要なら自分のドメイン等に変更してください（初回ビルド前に変更するのが安全です）。
- バージョンを上げるときは `app.json` の `version` と `ios.buildNumber` を更新します。
