import Phaser from "phaser";
import { TIME_MACHINE_WAVE_THRESHOLD } from "./gameBalance";
// メニューの「記憶を確認」の構成（docs/memory.md）。カテゴリ → 中の項目（グループ）→ 記憶の3段階。
// 記憶はどれもちょうど1つのグループに入る。グループは「何についての記憶か」で決め、話した人では決めない
// （話した人は本文に書く）。グループの中は、ストーリーで解放される順番に並べる。
// idは記憶の名前で、並び順の意味は持たない。後から足す記憶は、同じグループの次の番号を使う。
export type MemoryCategory = "staff" | "research" | "world";
export type StaffMember = "shizuku" | "tadayuki" | "sae" | "yuji" | "naoki" | "hikari" | "mirai";
export type MemoryEntry = {
  id: string;
  title: string;
  content: string;
  // ゲーム開始時点でミライが既に知っている情報。最初から解放済みとして扱う。
  initiallyUnlocked?: boolean;
  // このチャプターを進めるために必要な記憶。メニューで鍵マークを付ける。
  requiredForChapter?: 3 | 4;
  // 未解放のときにメニューで見せる解放の手がかり。
  unlockHint?: string;
  // 破損している間に見せる本文。肝の部分を伏せ字にする（docs/mechanics.md 4章）。
  corruptedContent?: string;
};
export type MemoryGroup = { id: string; label: string; glyph: string; description?: string; entries: MemoryEntry[] };
export type MemoryCategoryDefinition = { id: MemoryCategory; label: string; glyph: string; groups: MemoryGroup[] };
export const STAFF_MEMBER_LABELS: Record<StaffMember, string> = {
  shizuku: "博士",
  tadayuki: "タダユキ",
  sae: "サエ",
  yuji: "ユウジ",
  naoki: "ナオキ",
  hikari: "ヒカリ",
  mirai: "ミライ",
};
// メンバーの表示順序（古参順：博士→タダユキ→サエ→ユウジ→ナオキ→ヒカリ→ミライ）
export const ALL_STAFF_MEMBERS: StaffMember[] = ["shizuku", "tadayuki", "sae", "yuji", "naoki", "hikari", "mirai"];
// メンバーの記憶は、その人自身のこと（人柄、過去、関係、秘密）。各人物の1番目は年齢・立場だけの概要で、
// ゲーム開始時点から解放済み。2番目はchapter1.mdシーン2（朝の初回会話）で解放される。
// ミライ自身の正体（空間制御の機能、二号機だった過去）もミライの欄に入れる。
export const STAFF_MEMORIES: Record<StaffMember, MemoryEntry[]> = {
  shizuku: [
    {
      id: "shizuku-1",
      title: "博士、享年80（故人）",
      content: "（仮）研究所の創設者。享年80で死去。本名はシズク。",
      initiallyUnlocked: true,
    },
    {
      id: "shizuku-2",
      title: "古い新聞と散らかった部屋",
      content: "（仮）昔の新聞を今も取ってあること、研究室の片付けが苦手だったという、タダユキたちから聞く範囲の人物像。",
    },
    { id: "shizuku-3", title: "0→1の研究者", content: "（仮）常識を超えた研究者だったという評価、研究室が散らかっている本当の理由（物の配置が研究解読の手掛かりであること）。" },
    { id: "shizuku-4", title: "初号機の開発者", content: "（仮）隕石衝突（2441年8月31日）前、タダユキ・サエ・ユウジと共に初号機を開発した経緯。" },
    { id: "shizuku-5", title: "ミライと改名した経緯", content: "（仮）二号機を一人の存在として愛するようになり、研究所への引っ越し（2444年3月1日）のタイミングで「ミライ」と改名した経緯。" },
    { id: "shizuku-6", title: "想定を超えてくれという遺言", content: "（仮）犠牲計画への後悔と、死（2444年8月31日）の直前に託した「私の想定を超えてくれ」という遺言。" },
    { id: "shizuku-7", title: "保留", content: "（仮）実の娘の名前の話。扱いは要検討。" },
  ],
  tadayuki: [
    {
      id: "tadayuki-1",
      title: "タダユキ、56歳、ベテラン研究者",
      content: "（仮）シズク博士の元教え子。研究の解読と理論化を専門とする。",
      initiallyUnlocked: true,
    },
    {
      id: "tadayuki-2",
      title: "博士の新聞を読む人",
      content: "（仮）朝、博士が残した古い新聞を読んでいる。研究室の片付けは得意なのに、博士の研究室はまだ手がつけられていないと話す。",
    },
    { id: "tadayuki-3", title: "シズク博士の元教え子", content: "（仮）大学時代からの教え子で、研究の解読と理論化に長けているという専門性の紹介。" },
    { id: "tadayuki-4", title: "サエとの関係", content: "（仮）長年の相互理解。" },
    { id: "tadayuki-5", title: "二号機という言葉への言い淀み", content: "（仮）旧名の伏線会話。" },
    { id: "tadayuki-6", title: "歪曲波への違和感", content: "（仮）ミライの蓄積急増に気づいた話。" },
    { id: "tadayuki-7", title: "犠牲計画を伏せている理由", content: "（仮）ナオキ・ヒカリ・ミライに犠牲計画を伝えていない理由。善意の保護ではなく、「博士の想定を超える」という目標にとって当初の計画の知識がノイズになりかねないという判断。" },
  ],
  sae: [
    {
      id: "sae-1",
      title: "サエ、56歳、ベテラン技術者",
      content: "（仮）シズク博士の元教え子。技術の応用・統合と社会実装を専門とする。",
      initiallyUnlocked: true,
    },
    {
      id: "sae-2",
      title: "朝のコーヒーとピクニックの約束",
      content: "（仮）朝、コーヒーを淹れている。ミライの「いつか青空の下でピクニックしよう」という誘いに「もちろんよ」と答えるが、少し間が空く。",
    },
    { id: "sae-3", title: "靴下と回路図", content: "（仮）サエの日常エピソード。" },
    { id: "sae-4", title: "ユウジが尊敬していたこと", content: "（仮）YOTOYA時代からの尊敬。" },
    { id: "sae-5", title: "タダユキの独創性を見守る", content: "（仮）サエの人物像。" },
    { id: "sae-6", title: "技術の応用・統合", content: "（仮）専門性の紹介。" },
    { id: "sae-7", title: "保留", content: "（仮）タダユキ7と役割が重複気味。要検討。" },
  ],
  yuji: [
    {
      id: "yuji-1",
      title: "ユウジ、37歳、エンジニア",
      content: "（仮）元YOTOYAのトップエンジニア。ソフト・ハードの設計実装を専門とする。",
      initiallyUnlocked: true,
    },
    {
      id: "yuji-2",
      title: "〇・〇二秒の遅れが気になる人",
      content: "（仮）試作品の測定記録を読んでいる。百回中一回だけ〇・〇二秒遅れた応答が気になるという、字義通りに受け取る言動。",
    },
    { id: "yuji-3", title: "YOTOYA時代のエピソード", content: "（仮）元YOTOYAのトップエンジニアだったという経歴。" },
    { id: "yuji-4", title: "サエへの尊敬が加入理由", content: "（仮）研究所に入った経緯。" },
    { id: "yuji-5", title: "発想を形にしたい役割意識", content: "（仮）タダユキ・ナオキとの関係。" },
    { id: "yuji-6", title: "身体拡張率の高さ", content: "（仮）技術的な専門性。" },
    { id: "yuji-7", title: "操作インターフェースの開発者", content: "（仮）観測者と初号機を接続するインターフェースを設計・実装するのはユウジであること（TRUE HAPPYに直結）。" },
  ],
  naoki: [
    {
      id: "naoki-1",
      title: "ナオキ、25歳、若手研究者",
      content: "（仮）空間制御が専門。社交的でお調子者な一面を持つが、優秀な研究者。",
      initiallyUnlocked: true,
    },
    {
      id: "naoki-2",
      title: "身体拡張の自慢話",
      content: "（仮）昨日アップグレードした身体拡張の自慢をする。今日は空間研究室が実験中で立入禁止だと注意してくる。",
    },
    { id: "naoki-3", title: "大学時代の話", content: "（仮）留年や交友関係のエピソード。隕石衝突（2441年8月31日）当時はまだ大学生だった。" },
    { id: "naoki-4", title: "ユウジへの尊敬", content: "（仮）いじりながらも尊敬している話。" },
    { id: "naoki-5", title: "空間制御の研究", content: "（仮）専門分野の紹介。博士の死後、タダユキたちに招かれて加入した経緯。" },
    { id: "naoki-6", title: "ミライへの違和感", content: "（仮）パーツに空間制御機能らしきものがあるという気づき。" },
    {
      id: "naoki-7",
      title: "ナオキのゲームカセット",
      content: "ぐうたら実験でナオキが持ってきたゲームカセットは、恋愛シミュレーションばかりだった。本人は真っ赤になって、誰にも言うなと隠したがっていた。",
      corruptedContent: "ぐうたら実験でナオキが持ってきたゲームカセットは、■■■■■■■■■■ばかりだった。本人は真っ赤になって、■■■■■■と隠したがっていた。",
    },
  ],
  hikari: [
    {
      id: "hikari-1",
      title: "ヒカリ、23歳、若手研究者兼技術者",
      content: "（仮）時間制御・状態復元が専門。ミライの最も親しい友人。",
      initiallyUnlocked: true,
    },
    {
      id: "hikari-2",
      title: "一番の仲良し",
      content: "（仮）毎日一緒に時間制御の定例テストをしている、ミライが一番仲良しだと感じている相手。",
    },
    { id: "hikari-3", title: "好きな食べ物", content: "（仮）ヒカリの好きな食べ物の話。" },
    { id: "hikari-4", title: "研究所の外の恋人", content: "（仮）ヒカリに恋人がいるという話。" },
    { id: "hikari-5", title: "人格を持たせた理由の推測", content: "（仮）ヒカリ自身の推測。本当の理由（歪曲波増幅の観測結果）は知らない。" },
    { id: "hikari-6", title: "最も親しい友人", content: "（仮）ミライとヒカリの関係の経緯。博士の死後、タダユキたちに招かれて加入した経緯。" },
    { id: "hikari-7", title: "保留", content: "（仮）未決定。影との接触時の様子を検討中。" },
  ],
  mirai: [
    {
      id: "mirai-1",
      title: "ミライ、少女型アンドロイド",
      content: "（仮）主人公。研究員たちを慕い、美しい地球でのピクニックを夢見る。",
      initiallyUnlocked: true,
    },
    {
      id: "mirai-2",
      title: "アンドロイドでタイムマシンであること",
      content: "（仮）自分がアンドロイドで、タイムマシンとして作られたことは知っている。ただし時間制御は一度も成功していない。",
    },
    { id: "mirai-3", title: "完全巻き戻しを保持できる特性", content: "（仮）自分だけが記憶を保持できること。一部がランダムに破損することもある。" },
    { id: "mirai-4", title: "博士に改名してもらったこと", content: "（仮）引っ越し（2444年3月1日）のタイミングで博士から「ミライ」と名付けられたこと。それ以前の記憶は自分の自己認識にない。" },
    { id: "mirai-8", title: "二号機の正体", content: "（仮）ミライに空間制御機能が眠っている可能性。" },
    { id: "mirai-9", title: "二号機に人格を搭載した理由", content: "（仮）歪曲波増幅の観測結果を踏まえ、二号機（2443年5月5日完成）に当初から人格を搭載した判断。" },
    { id: "mirai-6", title: "二号機は自分だった", content: "（仮）物語最大のどんでん返し。終盤解放。" },
    { id: "mirai-5", title: "保留", content: "（仮）ミライ（二号機に人格を搭載した理由）・ナオキ5との重複を避けつつ要検討。" },
  ],
};
// 研究内容：研究員たちが扱う理屈。歪曲波は時間制御・空間制御に共通する土台なので独立させる。
const RESEARCH_GROUPS: MemoryGroup[] = [
  {
    id: "wave",
    label: "歪曲波",
    glyph: "shadow",
    description: "ミライに溜まる歪曲波の記憶。時間制御と空間制御の動力になる。",
    entries: [
      { id: "wave-1", title: "歪曲波とは（基本）", content: "（仮）ミライの中に蓄積されるエネルギー。時間制御・空間制御を行うための動力になる。" },
      {
        id: "wave-2",
        title: "歪曲波とミライの行動",
        content: "（仮）ミライが動いたり何かしたりすると歪曲波が増えることが多い。ただし、会議のように移動を伴わない場面では増えにくい（サエの見立て）。",
        requiredForChapter: 3,
        unlockHint: "歪曲波が溜まってきたら、サエに話しかけてみよう",
      },
      { id: "wave-5", title: "動かなくても増える", content: "ぐうたら実験で、3時間ほど大人しく過ごした。昼寝をしている間も、歪曲波はゆっくり、でも確実に増えていた。" },
      { id: "wave-3", title: "歪曲波の基礎理論", content: "歪曲波は、何かに観測されることで生じる。博士の時代からある説（タダユキとサエの話）。観測している『何か』がいると考えた根拠は、博士の勘だったという。" },
      {
        id: "wave-6",
        title: "初号機稼働時の記録",
        content: "初号機を動かした日（2441年8月31日）にも、ごく微弱な歪曲波が記録されていた。装置の中からではなく、外から一方向に当たっていた。当時はこの量が普通だったが、今のミライに溜まっている量は桁が違う（ユウジの話）。",
        requiredForChapter: 4,
        unlockHint: "博士のメモにあった記録を、探してみよう",
      },
      {
        id: "wave-7",
        title: "歪みの向き",
        content: "ナオキの測定器で測ると、今のミライの周りの歪みも、初号機の記録と同じ向きに揃っていた。その向きは、壁も天井も指さない、斜め上だった。",
        requiredForChapter: 4,
        unlockHint: "記録と今を、比べてみよう",
      },
      { id: "wave-4", title: "歪曲波増幅の観測", content: "（仮）初号機開発時、無生物より知的存在が近いほうが歪曲波が増幅するという観測結果。" },
    ],
  },
  {
    id: "time",
    label: "時間制御",
    glyph: "hour",
    description: "時間を戻す力と、状態キャプチャの記憶。",
    entries: [
      { id: "time-1", title: "タイムリープの定義", content: "（仮）チャプター2の緊急会議でタダユキが立てた推論。①戻るのは身体ではなく、記憶と経験だけ（ミライが2人に増えていないため）。②過去に戻れば、前と違う行動が取れる（戻る前の今日には、緊急会議はなかったため）。③研究員は前の記憶を持っていない。覚えているのはミライだけで、周りの人ごと戻せるかは分からない。" },
      { id: "time-2", title: "ループ知識共有会議", content: "（仮）緊急会議でまとめたこと。研究をミライの安全確保に絞ったこと、影はミライ以外には見えないらしいこと、タイムリープの定義。戻る先は今朝とは限らないが、どの時点に戻っても研究員たちはミライの味方でいる。以後のループでは、朝の会議を開くたびに、その時点で解放済みの記憶を研究員たちへまとめて共有できる。" },
      {
        id: "time-3",
        title: "タイムマシンの起動条件",
        content: `（仮）歪曲波が${TIME_MACHINE_WAVE_THRESHOLD}溜まるとタイムマシンを起動でき、3月3日の朝に戻れる。`,
        requiredForChapter: 3,
        unlockHint: "タイムマシンを起動してみよう",
      },
      { id: "time-4", title: "状態キャプチャと歪曲波", content: "（仮）状態キャプチャの直後に、歪曲波が目に見えて増える（ヒカリの見立て）。" },
      { id: "time-5", title: "状態キャプチャの仕組み", content: "（仮）歪曲波を増やす仕組みそのもの。研究員は検知できない。" },
      { id: "time-6", title: "完全巻き戻しの2形態", content: "（仮）同一存在がいる場合は記憶のみ遡り、いない場合は本体そのものが移動する。後者が成立するのはタイムマシン本体だからかもしれないという留保がある。" },
    ],
  },
  {
    id: "space",
    label: "空間制御",
    glyph: "gem",
    description: "空間に作用する力の記憶。初号機が実証した技術。",
    entries: [
      { id: "space-1", title: "時間制御と空間制御の関係", content: "（仮）同系統の動力である可能性。空間制御は初号機で実証済み、時間制御は未実証のまま。" },
      { id: "space-2", title: "操作インターフェース", content: "（仮）ユウジが開発する、初号機への接続を実装する技術（TRUE HAPPY実現手段）。" },
    ],
  },
];
// この世界：前から知っている背景と歴史、ミライを追ってくる影、世界や人がおかしくなる異変。
const WORLD_GROUPS: MemoryGroup[] = [
  {
    id: "history",
    label: "歴史",
    glyph: "book",
    description: "隕石の後の世界と、研究所の歩み。",
    entries: [
      {
        id: "history-1",
        title: "隕石衝突と初号機",
        content: "（仮）2441年8月31日、巨大隕石が地球に衝突。シズク博士たちが初号機を稼働させ、軌道を変えたことで滅亡は免れたが、地表は荒廃し、人類は地下で暮らすことになった。",
        initiallyUnlocked: true,
      },
      {
        id: "history-2",
        title: "ミライの完成と隕石回避",
        content: "（仮）ミライをタイムマシンとして完成させ、隕石衝突（2441年8月31日）前に戻って、今度こそ隕石を完全に回避すること。研究所の第一の目的。",
        initiallyUnlocked: true,
      },
      {
        id: "history-3",
        title: "博士の研究の継承",
        content: "（仮）シズク博士が残した膨大な未解明の研究・装置を解読し、応用・実用化すること。研究所のもう一つの目的。",
        initiallyUnlocked: true,
      },
      { id: "history-4", title: "身体拡張の説明", content: "（仮）一般的な技術の説明。人間・身体拡張を施した人間・アンドロイドが共存する社会。" },
      { id: "history-5", title: "隕石衝突の経緯", content: "（仮）被害の具体的な規模（数億人規模の死傷者と気候変動）など、1番目より詳しい経緯。" },
      { id: "history-6", title: "初号機の歴史", content: "（仮）隕石の軌道を変えるために稼働した、空間制御の装置。完全には逸らせなかったが、文明が失われる規模の被害は防いだ。" },
      { id: "history-7", title: "研究所の目的", content: "（仮）博士の死（2444年8月31日）後、「私の想定を超えてくれ」という遺言のもとに一本化された3つの目的（ミライの完成／別の解法の探索／博士の研究の継承）。" },
      { id: "history-8", title: "保留", content: "（仮）内容未決定。" },
    ],
  },
  {
    id: "shadow",
    label: "影",
    glyph: "eye",
    description: "ミライを追ってくる、黒いもやの記憶。",
    entries: [
      { id: "shadow-1", title: "初めて、逃げ切った", content: "（仮）黒いもや状の何かに追われた。足は遅く、十分に距離を取ると見失わせられる。倒す方法は分からない。" },
      { id: "shadow-2", title: "帳 — 誰もいなくなる感覚", content: "（仮）追われている間、周りにいたはずの研究員の姿がふっと消え、画面全体が薄暗くなる感覚があった。助けを呼んでも誰にも届かない。" },
      {
        id: "shadow-3",
        title: "影と歪曲波",
        content: "（仮）歪曲波が多いときほど、影がたくさん出てくる（ナオキの見立て）。",
        requiredForChapter: 3,
        unlockHint: "影に違和感があったら、ナオキに報告しよう",
      },
      { id: "shadow-4", title: "回収という行為", content: "（仮）影に接触した対象は、黒いもやに包まれて「回収」される。回収先がどこなのか、何が起きるのかは分からない。" },
      { id: "shadow-5", title: "秩序を守る者", content: "（仮）影は悪意や感情を示さない。倒せないほどの完全な時空操作能力を持ち、むしろ何らかの秩序を守るために行動しているように見える。" },
    ],
  },
  {
    id: "anomaly",
    label: "異変",
    glyph: "star",
    description: "世界や人の様子がおかしくなる出来事の記憶。",
    entries: [
      { id: "anomaly-1", title: "言葉の届かない世界", content: "（仮）何かのきっかけで、みんなの様子がおかしくなることがある。そうなると、話しかけても言葉が届かない。原因はまだ分からない。" },
      { id: "anomaly-2", title: "状態キャプチャの危険性", content: "（仮）状態キャプチャを繰り返すと、みんなの様子がおかしくなり、話も通じなくなる。あまり多用しない方がいい（ヒカリの懸念）。" },
      {
        id: "anomaly-4",
        title: "博士の直観",
        content: "博士の旧研究室で、ソファとガラスの装置の間の床に、博士の手書きのメモが置かれていた。動くものを追うように歪みが起きることから、博士は「誰もいないのに、ずっと見られている」と感じていた。確かめられてはいない、とも書いていた。",
        requiredForChapter: 4,
        unlockHint: "博士の旧研究室に、手がかりがあるかもしれない",
      },
      { id: "anomaly-3", title: "観測者の意思", content: "（仮）能動的に干渉できる知的存在だという結論。" },
    ],
  },
];
export const MEMORY_CATEGORIES: MemoryCategoryDefinition[] = [
  {
    id: "staff",
    label: "メンバー",
    glyph: "person",
    groups: ALL_STAFF_MEMBERS.map((member) => ({ id: member, label: STAFF_MEMBER_LABELS[member], glyph: "person", entries: STAFF_MEMORIES[member] })),
  },
  { id: "research", label: "研究内容", glyph: "lab", groups: RESEARCH_GROUPS },
  { id: "world", label: "この世界", glyph: "world", groups: WORLD_GROUPS },
];
const ENTRY_LOCATIONS = new Map<string, { category: MemoryCategoryDefinition; group: MemoryGroup; entry: MemoryEntry }>(
  MEMORY_CATEGORIES.flatMap((category) => category.groups.flatMap((group) =>
    group.entries.map((entry) => [entry.id, { category, group, entry }] as const))),
);
export const ALL_MEMORY_IDS: readonly string[] = [...ENTRY_LOCATIONS.keys()];
export function findMemoryEntry(entryId: string): MemoryEntry | null {
  return ENTRY_LOCATIONS.get(entryId)?.entry ?? null;
}
export function findMemoryGroup(entryId: string): MemoryGroup | null {
  return ENTRY_LOCATIONS.get(entryId)?.group ?? null;
}
export function getMemoryUnlockToastText(entryId: string): string {
  const location = ENTRY_LOCATIONS.get(entryId);
  return `${location?.group.label ?? "記憶"}　／　${location?.entry.title ?? "???"}`;
}
// 記憶は部屋をまたいで値を保持したいので、registryに保存する。
const unlockedKey = (entryId: string) => `memory:${entryId}`;
const viewedKey = (entryId: string) => `memoryViewed:${entryId}`;
const corruptedKey = (entryId: string) => `memoryCorrupted:${entryId}`;
export function isMemoryUnlocked(scene: Phaser.Scene, entryId: string): boolean {
  return findMemoryEntry(entryId)?.initiallyUnlocked === true || scene.registry.get(unlockedKey(entryId)) === true;
}
// 解放条件を満たす＝記憶を取り直したということなので、破損していれば一緒に治す。
export function unlockMemory(scene: Phaser.Scene, entryId: string): void {
  scene.registry.set(unlockedKey(entryId), true);
  scene.registry.set(corruptedKey(entryId), false);
}
// 完全巻き戻しのたびに破損対象になる記憶（docs/mechanics.md 4章）。今はチャプター4のぐうたら実験の記憶だけ。
export const CORRUPTIBLE_MEMORY_IDS: readonly string[] = ["naoki-7"];
export function isMemoryCorrupted(scene: Phaser.Scene, entryId: string): boolean {
  return scene.registry.get(corruptedKey(entryId)) === true;
}
// 完全巻き戻し（BaseGameplayScene.rewindTime）のたびに呼ぶ。解放済みの記憶だけを破損状態にする。
export function corruptEligibleMemoriesOnRewind(scene: Phaser.Scene): void {
  CORRUPTIBLE_MEMORY_IDS.filter((id) => isMemoryUnlocked(scene, id)).forEach((id) => scene.registry.set(corruptedKey(id), true));
}
// 解放済みで、まだ一度も読んでいない記憶。最初から知っている記憶は対象外。
export function isMemoryNew(scene: Phaser.Scene, entryId: string): boolean {
  if (!isMemoryUnlocked(scene, entryId) || findMemoryEntry(entryId)?.initiallyUnlocked) return false;
  return scene.registry.get(viewedKey(entryId)) !== true;
}
export function markMemoryViewed(scene: Phaser.Scene, entryId: string): void {
  scene.registry.set(viewedKey(entryId), true);
}
function snapshotOf(read: (entryId: string) => boolean): Record<string, boolean> {
  return Object.fromEntries(ALL_MEMORY_IDS.map((id) => [id, read(id)]));
}
function restoreFrom(scene: Phaser.Scene, snapshot: Record<string, boolean>, key: (entryId: string) => string): void {
  ALL_MEMORY_IDS.forEach((id) => scene.registry.set(key(id), snapshot[id] ?? false));
}
// セーブ・ロード用。解放・閲覧・破損の状態を、記憶のidをキーにしてまとめて保存・復元する。
export const getAllMemoryUnlocked = (scene: Phaser.Scene) => snapshotOf((id) => isMemoryUnlocked(scene, id));
export const getAllMemoryViewed = (scene: Phaser.Scene) => snapshotOf((id) => scene.registry.get(viewedKey(id)) === true);
export const getAllMemoryCorrupted = (scene: Phaser.Scene) => snapshotOf((id) => isMemoryCorrupted(scene, id));
export const restoreMemoryUnlocked = (scene: Phaser.Scene, snapshot: Record<string, boolean>) => restoreFrom(scene, snapshot, unlockedKey);
export const restoreMemoryViewed = (scene: Phaser.Scene, snapshot: Record<string, boolean>) => restoreFrom(scene, snapshot, viewedKey);
export const restoreMemoryCorrupted = (scene: Phaser.Scene, snapshot: Record<string, boolean>) => restoreFrom(scene, snapshot, corruptedKey);
