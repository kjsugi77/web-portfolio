/**
 * portfolio-data.js
 * 「個人開発・ものづくりアーカイブ」の一元管理データファイル
 *
 * - file:// で直接開いても動作するよう fetch() ではなくグローバル変数で読み込みます。
 * - URL・GIF・写真・アプリ・プロフィールはこのファイルだけで更新できます。
 */

window.PORTFOLIO_DATA = {
  site: {
    title: "個人開発・ものづくりアーカイブ",
    themePhrase: "ひらめきと工夫を積み重ね、世界に新たな形を創る！",
    subtitle:
      "電子工作・ロボット・自作キーボードからAndroidアプリ、写真、苔テラリウムまで。\n日々の工夫を形にする個人制作の記録です。",
    heroImage: "assets/hero/panda-hero.jpg",
    heroImageAlt: "枝の上でくつろぐパンダのヒーロー写真",
    githubUrl: "https://github.com/kjsugi77",
    repoUrl: "https://github.com/kjsugi77/kjsugi77.github.io",
    copyrightName: "kjsugi77",
    footerNote: "※ パンダ写真・旅先写真7枚・苔テラリウム等2枚・GatePass Manager・自作キーボードGIFは実データを反映済み。残り2作品のGIFは順次差し替え予定です。"
  },

  /**
   * 主軸の3作品（表示順はこの配列の並びをそのまま反映）
   */
  featuredWorks: [
    {
      id: "digicar",
      title: "DigiCar（デジカー）",
      url: "https://protopedia.net/prototype/8309",
      platform: "ProtoPedia",
      gif: "assets/gifs/digicar.gif",
      gifAlt: "DigiCar（デジカー）の基板シャーシとToFセンサ走査のイメージGIFアニメーション",
      summary:
        "プリント基板そのものをシャーシとして活用した、ミニ四駆サイズの学習用自動運転ミニカー。ESP32とToF距離センサを搭載し、手軽に学べるオープンソース教材を目指しています。",
      tags: ["ESP32", "PCBシャーシ", "ToFセンサ", "自動運転"],
      migrationNote: ""
    },
    {
      id: "spresense-robot",
      title: "Spresense 小型2輪走行ロボット",
      url: "https://protopedia.net/prototype/10999",
      platform: "ProtoPedia",
      gif: "assets/gifs/spresense-robot.gif",
      gifAlt: "Spresense 小型2輪走行ロボットの走行・旋回イメージGIFアニメーション",
      summary:
        "Sony SPRESENSEを搭載した小型2輪走行ロボット。マルチコア処理と低消費電力の特性を活かし、コンパクトな車体構成と安定した走行制御を追求した作品です。",
      tags: ["SPRESENSE", "2輪ロボット", "組込み制御"],
      migrationNote: ""
    },
    {
      id: "thumb-keyboard",
      title: "スペースキーの下に足す「親指専用」自作キーボード",
      url: "https://protopedia.net/prototype/11376",
      platform: "ProtoPedia",
      gif: "assets/gifs/thumb-keyboard.gif",
      gifAlt: "スペースキー下への装着位置・自作キーボード拡大・親指ボタンでのカーソル移動を示すイメージGIFアニメーション",
      summary:
        "スペースキーの下に11個のタクトスイッチを後付けし、ホームポジションから手を動かさずに矢印移動・半角括弧入力・ウィンドウ操作・連続字下げまで親指だけで完結できる自作キーボードです。",
      tags: ["Seeed XIAO RP2040", "自作キーボード", "タクトスイッチ", "KiCad"],
      migrationNote: ""
    }
  ],

  /**
   * 今回閲覧時のアプリ（Androidアプリ）
   * - トップページには未閲覧優先でランダムに1件だけ表示します。
   * - 実アプリへの差し替え時は各要素を書き換えてください。
   * - 動画を用意した場合は assets/apps/ に配置し videoSrc にパスを指定します。
   */
  apps: [
    {
      id: "gatepass-manager",
      name: "入門証・ガラスバッチ管理システム（GatePass Manager）",
      platform: "Android (Kotlin / Compose)",
      tagline: "QRスキャン・Brotherラベル直接印刷・方言音声案内・スプレッドシート連携を備えた現場管理Androidアプリ",
      description:
        "工場・事業所での「入門証」と「ガラスバッチ」の持出・返却を、CameraX＋ML KitのQR読取とGoogleスプレッドシート（GAS）連携で一元管理する個人開発Androidアプリです。Brother P-touchラベルの直接発行（テープ幅自動判別・節約モード対応）や、6種類の方言ボイス案内・伝言機能まで現場目線で作り込んでいます。",
      highlights: [
        "CameraX ＋ ML Kitによる高速QRスキャン（入門証・ガラスバッチ・行先を自動判定）",
        "Brother P-touch（Bluetooth / USB）直接印刷（12〜36mmテープ幅自動判別・節約90°回転）",
        "標準語・関西弁・九州弁・東北弁・広島弁・沖縄弁のマルチ方言TTS音声案内＆伝言ポップアップ",
        "Googleスプレッドシート（GAS）自動同期とオフライン時の未送信キュー再送機能",
        "3秒長押し誤操作防止・数字テンキー自動表示など独自共通UI仕様を全面適用"
      ],
      techStack: ["Kotlin", "Jetpack Compose", "CameraX / ML Kit", "Room", "Brother Print SDK", "GAS"],
      accentColor: "#2563eb",
      badgeText: "PASS",
      videoSrc: "",
      demoType: "gatepass",
      isSample: false,
      sampleNotice: ""
    },
    {
      id: "sample-maker-memo",
      name: "ものづくり部品・寸法メモ（追加予定枠）",
      platform: "Android",
      tagline: "作業中に寸法や部品候補をサッと記録・整理できる手帳アプリ",
      description:
        "今後、他のAndroidアプリのプロジェクトフォルダをご共有いただいた際に差し替えるためのプレースホルダー枠です。",
      highlights: [
        "数値欄はテンキー自動表示で片手でも入力しやすい構成",
        "よく使う部品単位をワンタップで素早く加算",
        "コンパクトな1画面収容レイアウトで作業を中断しない設計"
      ],
      techStack: ["Android"],
      accentColor: "#0f766e",
      badgeText: "MEMO",
      videoSrc: "",
      demoType: "counter",
      isSample: true,
      sampleNotice: "※ 他アプリ追加時に差し替え予定のサンプル枠です"
    },
    {
      id: "sample-photo-fieldnote",
      name: "撮影ロケーション記録（追加予定枠）",
      platform: "Android",
      tagline: "旅先で見つけた風景と設定メモを気持ちよく残すフィールドノート",
      description:
        "今後、他のAndroidアプリのプロジェクトフォルダをご共有いただいた際に差し替えるためのプレースホルダー枠です。",
      highlights: [
        "日付・時間帯・天気メモを少ないタップ数で整理",
        "写真は容量を抑えて自動軽量化しつつ鮮明に閲覧",
        "シンプルな一覧からワンタップで拡大プレビュー表示"
      ],
      techStack: ["Android"],
      accentColor: "#4338ca",
      badgeText: "CAM",
      videoSrc: "",
      demoType: "checklist",
      isSample: true,
      sampleNotice: "※ 他アプリ追加時に差し替え予定のサンプル枠です"
    }
  ],

  /**
   * 今回閲覧時の写真
   * - アクセスごとに「まだ見ていない写真」をランダムに1枚表示します。
   * - すべて見終えると、直前と重複しない形で新しい1周が始まります。
   * - 実写真へ差し替える際は assets/photos/ に長辺1280px程度に軽量化したJPEG/WebPを置いてください。
   */
  photos: [
    {
      id: "photo-01-sea-horses",
      title: "透き通る海と二頭の馬",
      location: "旅先の海辺（空撮）",
      capturedNote: "",
      comment: "光の波紋が揺らぐ透明な浅瀬を、二頭の馬と並んで歩く印象的な瞬間を上から捉えた一枚。",
      src: "assets/photos/photo-01-sea-horses.jpg"
    },
    {
      id: "photo-02-night-sakura",
      title: "水鏡に映える夜桜",
      location: "春の夜（旅先）",
      capturedNote: "",
      comment: "静かな水面にくっきりと映り込む満開の夜桜。左右対称の光の回廊が幻想的な一枚。",
      src: "assets/photos/photo-02-night-sakura.jpg"
    },
    {
      id: "photo-03-foal-closeup",
      title: "やさしい眼差しの仔馬の甘噛み",
      location: "旅先の牧場",
      capturedNote: "",
      comment: "そっと差し出した手に甘噛みしてくる子馬。澄んだ瞳と温もりが伝わる近距離の一枚。",
      src: "assets/photos/photo-03-foal-closeup.jpg"
    },
    {
      id: "photo-04-pasture-horses",
      title: "緑の中の馬たち",
      location: "旅先の牧場",
      capturedNote: "",
      comment: "柔らかな陽射しと鮮やかな緑の中で草を食む馬たち。のどかな時間が流れる牧場の風景。",
      src: "assets/photos/photo-04-pasture-horses.jpg"
    },
    {
      id: "photo-05-wooden-roof",
      title: "首里城・瓦葺き前の大屋根",
      location: "首里城（沖縄）",
      capturedNote: "",
      comment: "瓦を葺く前の貴重な首里城の大屋根と木組み。ものづくり好きとして思わず見入ってしまう伝統の職人技。",
      src: "assets/photos/photo-05-wooden-roof.jpg"
    },
    {
      id: "photo-06-autumn-stream",
      title: "秋の奥入瀬渓流と絵描き",
      location: "奥入瀬渓流（青森）",
      capturedNote: "",
      comment: "木々の間から差し込む柔らかな秋の日差しと奥入瀬渓流。イーゼルを立てて風景を描く後ろ姿が心に残る一枚。",
      src: "assets/photos/photo-06-autumn-stream.jpg"
    },
    {
      id: "photo-07-snow-sculpture",
      title: "さっぽろ雪まつり・大雪像のライトアップ",
      location: "さっぽろ雪まつり（雪のHTB広場）",
      capturedNote: "",
      comment: "さっぽろ雪まつりの夜空に白く浮かび上がる精緻な大雪像。繊細な造形と柔らかな光が印象的な冬の記憶。",
      src: "assets/photos/photo-07-snow-sculpture.jpg"
    }
  ],

  /**
   * 今回閲覧時の小作品（苔テラリウム・3Dプリント・その他クラフト作品）
   */
  crafts: [
    {
      id: "moss-terrarium",
      title: "苔テラリウム × 街灯とミニチュアベンチ",
      category: "苔テラリウム / 3Dプリント",
      tagline: "ガラス容器の苔の上に、極小の街灯と自作ミニチュアベンチを添えた作品",
      description:
        "ガラス容器の苔の上に、極小の街灯と3Dプリンター（Bambu Lab A1）で自作したミニチュアベンチを配置した小さな風景作品。光の当たり方やスケール感を楽しみながら制作しました。",
      tags: ["苔テラリウム", "Bambu Lab A1", "3Dプリント", "ミニチュア"],
      image: "assets/crafts/moss-terrarium.jpg",
      imageNote: "",
      isSample: false
    },
    {
      id: "miniature-bench-scale",
      title: "極小ミニチュアベンチ サイズ比較（3Dプリント）",
      category: "3Dプリント",
      tagline: "Bambu Lab A1で4種類のスケールを試し刷りし、テラリウムに馴染む比率を検証",
      description:
        "Bambu Lab A1 3Dプリンターで4種類のスケールを試し刷りし、15cm定規と並べてテラリウムに最も馴染むサイズ感と造形の細かさを検証した記録です。",
      tags: ["Bambu Lab A1", "3Dプリント", "スケール検証"],
      image: "assets/crafts/miniature-bench-scale.jpg",
      imageNote: "",
      isSample: false
    }
  ],

  /**
   * ひっそり備忘録（フッターに白文字リンクのみそっと配置し、クリックでモーダル表示）
   */
  secretMemoIntro:
    "ふと見つけてくださった方だけに、私の頭の中を少しだけ届ける場所です。\n" +
    "普段はページの雰囲気を乱さないよう、白文字のリンクでそっと隠しています。\n" +
    "私は少し口下手なところがあり、普段の会話では言葉が足りず、心の中にモヤモヤが残ってしまうことがあります。そのため、この場所を借りて、自分の考えや日々の気づき、ちょっとした備忘録を整理しながら書き残しています。",
  secretMemoSince: "※ 2025年7月12日に書き始めました（思いついたのは数日前）。",
  secretComments: [
    {
      id: "purified-water-cost",
      title: "★高純度精製水とスプレーボトルの合計金額（1本あたり）",
      date: "2025.07",
      sortDate: "2025-07-12",
      category: "暮らし・道具",
      summary: "100mlスプレーボトル50本まとめ買い＋高純度精製水5Lで1本あたり65円の算出メモ",
      blocks: [
        { type: "h", text: "1. 算出条件" },
        {
          type: "ul",
          items: [
            "スプレーボトル：容量100mlを選定（携帯に便利なサイズです）。",
            "購入個数：50個まとめて購入することで、単価を抑えています。"
          ]
        },
        { type: "h", text: "2. 金額算出結果：1本あたり65円" },
        {
          type: "ul",
          items: [
            "(1) 高純度精製水：購入価格 713円（5L = 5,000ml） → 100mlあたりの単価 14.26円（713円 ÷ 5000ml × 100ml）",
            "(2) スプレーボトル：購入価格 2,499円（50本セット） → 1本あたりの単価 49.98円（2,499円 ÷ 50個）",
            "(3) 合計金額：1本あたり 65円（スプレーボトル 49.98円 ＋ 精製水 14.26円）"
          ]
        },
        { type: "h", text: "3. 参考情報" },
        {
          type: "ul",
          items: [
            "高純度精製水：トラスコ中山(TRUSCO) 高純度精製水 5L - 713円",
            "スプレーボトル：RILIHII 100mlスプレーボトル（50本セット） - 2,499円"
          ]
        }
      ]
    },
    {
      id: "wireless-led",
      title: "★ワイヤレスLEDについて",
      date: "2025.07",
      sortDate: "2025-07-10",
      category: "ものづくり",
      summary: "尾篭（おごもり）さんから教わったきっかけと、製作方法の共有・新しい工夫を加える楽しみ方",
      blocks: [
        {
          type: "p",
          text: "苔テラリウムを制作されている尾篭（おごもり）さんから、ワイヤレスLEDについて教えていただきました。"
        },
        {
          type: "p",
          text: "ワイヤレスLEDを苔テラリウムに応用すれば面白いものができるのではと思いましたが、調べてみると、尾篭さんは既にこれを活用されていました。その発想力に深く感心すると同時に、自分が「画期的だ」と思ったことに少し気恥ずかしさを感じました。"
        },
        { type: "h", text: "ワイヤレスLEDの楽しみ方と価値" },
        {
          type: "p",
          text: "私はワイヤレスLEDについて、単に自分が楽しむだけでなく、その製作方法を共有することで、より多くの人に楽しんでもらうことに価値を感じています。"
        },
        {
          type: "p",
          text: "もちろん、自分で作る楽しさもありますが、繰り返し作るよりは、ワイヤレスLEDの種類を増やす、新しい工夫を加えるプロセスに楽しさを見いだそうとしています。"
        }
      ]
    },
    {
      id: "personal-business-card",
      title: "★個人名刺について",
      date: "2025.06",
      sortDate: "2025-06-17",
      category: "ものづくり",
      summary: "ペンプロッタ製作者との出会いやデジもく会を経て、ラクスル＋Copilotで個人名刺を注文するまで",
      blocks: [
        {
          type: "p",
          text: "ものづくりイベントでは、参加者が個人名刺を持っていることがよくあります。これは、お互いの自己紹介として使うためで、会社名刺では個人の活動には合わないためです。私も以前から個人名刺を作りたいと思っていましたが、デザインと文面について悩み、なかなか作成に踏み切れませんでした。"
        },
        { type: "h", text: "名刺作成のきっかけ" },
        {
          type: "ul",
          items: [
            "2025年5月上旬に参加したものづくりイベント（個人展示会）での出来事：尊敬する「ペンプロッタ」製作者の方に名刺をいただいたが、返す個人名刺がなかった。勤務先の名刺しか渡せず、個人名刺の必要性を強く感じた。",
            "2025年5月下旬のデジもく会（モノづくりイベント）：名刺作成経験者から「ラクスル」で簡単に作れることを教えてもらう。生成AI（Microsoft Copilot）を活用すれば、自分の思いを反映した名刺が作れると気づく。"
          ]
        },
        {
          type: "p",
          text: "このような流れを経て、2025年6月15日にデザインと文面を決定、6月17日に注文しました。（ちなみに、2025年6月14日には奥入瀬渓流館を訪れました。）"
        }
      ]
    }
  ],

  /**
   * プロフィール（個人名刺の文章を反映）
   */
  profile: {
    theme: "ひらめきと工夫を積み重ね、世界に新たな形を創る！",
    hobbies: [
      {
        label: "旅行・写真",
        description: "カメラで心に残る瞬間を捉える探究者"
      },
      {
        label: "多趣味",
        description: "探究心豊かに、多彩な挑戦を楽しむ独創者"
      }
    ],
    qualifications: [
      {
        name: "第三種電気主任技術者",
        date: "2025.02.28"
      },
      {
        name: "高圧ガス製造保安責任者免状 甲種機械",
        date: "2009.03.05"
      },
      {
        name: "品質管理検定2級",
        date: "2007.10.09"
      }
    ]
  }
};
