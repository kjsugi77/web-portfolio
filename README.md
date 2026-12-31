# 個人開発・ものづくりアーカイブ（kjsugi77.github.io）

GitHub Pages（`https://kjsugi77.github.io/`）での公開を前提とした、静的ポートフォリオサイトのリポジトリです。  
ビルドツール不要（HTML / CSS / バニラJS）で動作し、ローカルで `index.html` を直接開いた状態（`file://`）でも同じように確認できます。

## フォルダ構成

```text
C:\projects\web-portfolio\
├── index.html                  # トップページ本体
├── css/
│   └── style.css               # デザイン（ライトテーマ・ものづくり技術展示会風）
├── js/
│   ├── storage.js              # localStorage 安全ラッパー（メモリフォールバック付き）
│   ├── rotator.js              # 未閲覧優先ランダム表示ロジック（写真・アプリ・小作品共通）
│   └── app.js                  # 描画・モーダル・拡大ビューア・アプリ体験デモ制御
├── data/
│   └── portfolio-data.js       # 作品・アプリ・写真・小作品・隠しコメント・プロフィールの一元データ
├── assets/
│   ├── hero/                   # パンダのヒーロー写真（公開用・軽量化済み）
│   ├── gifs/                   # 主軸3作品のクラシックGIFアニメ
│   ├── photos/                 # 趣味・旅先の写真（公開用・EXIF/GPS削除＆軽量化済み）
│   ├── crafts/                 # 苔テラリウム・3Dプリント等の小作品写真（公開用）
│   └── apps/                   # Androidアプリのスクショ・紹介動画（MP4/WebM）
├── tools/                      # サンプルGIF生成・写真軽量化（EXIF/GPS削除）スクリプト
├── raw_media/                  # 【ローカル専用・Git非公開】元写真の一時投入フォルダ
└── articles/                   # 【ローカル専用・Git非公開】ProtoPedia / Qiita 記事見直し原稿
```

※ `.gitignore` により、`articles/`・`raw_media/`・`drafts/`・`private/`・`notes/`・認証情報・大容量動画/圧縮ファイル等は GitHub へアップロードされません。

## ローカルでの確認方法

`C:\projects\web-portfolio\index.html` をブラウザ（Chrome / Edge 等）でそのまま開いてください。  
※ ローカルのフォルダ名（`web-portfolio`）とGitHubリポジトリ名（`kjsugi77.github.io`）が異なっていても、公開URL `https://kjsugi77.github.io/` には全く支障ありません。
`fetch()` を使わず `<script src="data/portfolio-data.js">` で読み込んでいるため、簡易サーバーなしで確認できます。

## 写真・素材の投入手順（かんたん運用）

1. 元写真（パンダ・旅先写真・苔テラリウム等）は仕分けせず、そのまま `raw_media/` に入れてください。
2. 仕分け・リサイズ（長辺1280px目安）・**位置情報（GPS/EXIF）の完全削除**を行い、`assets/` 配下へ保存します。
   - 手動で実行する場合は `tools/optimize_photos.ps1` を使用します（詳細は `tools/README.md` を参照）。
3. 掲載内容・リンク・順番は [data/portfolio-data.js](data/portfolio-data.js) の1ファイルで管理しています。

- **主軸3作品のGIF差し替え**: `assets/gifs/` に軽量GIFを配置し、`featuredWorks[].gif` を更新します。
- **自作キーボード記事の移行（Qiita → ProtoPedia）**: `featuredWorks` 3件目の `url`・`platform`（`"ProtoPedia"`）・`migrationNote`（`""`）を更新します。
- **Androidアプリの差し替え・紹介動画追加**: `apps` 配列を更新し、動画があれば `assets/apps/` に置いて `videoSrc` を指定します。

## GitHub 公開手順（リポジトリ作り直しは不要です）

現在の非公開リポジトリ `web-portfolio` は、削除・作り直しせずに **Settings から名前変更と公開切替** ができます。

1. GitHub で既存リポジトリを開き、**Settings → General** を開きます。
   - **Repository name** を `web-portfolio` → **`kjsugi77.github.io`** に変更して `Rename`。
   - 一番下の **Danger Zone → Change repository visibility** で `Private` → **`Public`** に変更。
2. ローカル `C:\projects\web-portfolio` で `git init` し、リモート `https://github.com/kjsugi77/kjsugi77.github.io.git` を設定してプッシュします（サブフォルダには `.git` を作らないでください）。
   - ※ プッシュ前に `git status` で `articles/` や `raw_media/` が含まれていないことを確認してください。
3. GitHub の **Settings → Pages** で、Source を `Deploy from a branch`、対象を `main` / `/ (root)` に設定します。
4. 数分後に **`https://kjsugi77.github.io/`** で公開されます。
5. 必要に応じて既存のGoogleサイト側に新URLへの案内リンクを設置します。
