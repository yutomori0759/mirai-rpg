import Phaser from "phaser";
import { NAOKI_CHASE_WAVE_THRESHOLD, SAE_TALK_WAVE_THRESHOLD, TIME_MACHINE_WAVE_THRESHOLD } from "./distortionWaveThresholds";

// 記憶を分類する4つのカテゴリ。メニューの「記憶を確認」で、まずこの単位を選ぶ。
// 本数・配分は仮（docs/world.md・docs/story.md・docs/characters.md・docs/enemies.mdの確定設定に
// 基づき整理済み。内容は実装時のレビューでさらに調整する想定）。
export type MemoryCategory = "staff" | "research" | "world" | "shadow";

export const MEMORY_CATEGORY_LABELS: Record<MemoryCategory, string> = {
  staff: "研究所メンバー",
  research: "研究内容",
  world: "この世界について",
  shadow: "影",
};

// 「研究所メンバー」カテゴリだけ、さらに人物ごとのサブカテゴリを持つ。
// shizuku（博士）・mirai（ミライ自身）もここに含める。
export type StaffMember = "shizuku" | "tadayuki" | "sae" | "yuji" | "naoki" | "hikari" | "mirai";

// 表示名は「博士」とする（本名のシズクは記憶の情報本文の中で明かす想定）。
export const STAFF_MEMBER_LABELS: Record<StaffMember, string> = {
  shizuku: "博士",
  tadayuki: "タダユキ",
  sae: "サエ",
  yuji: "ユウジ",
  naoki: "ナオキ",
  hikari: "ヒカリ",
  mirai: "ミライ",
};

// 1件の記憶。idはカテゴリ内で一意（研究所メンバーはさらに人物内で一意）。
// contentは仮テキスト。実際の台詞・説明文は後でdocsとレビューしながら詰める。
// initiallyUnlocked: trueの記憶は、ゲーム開始時点でミライ（≒プレイヤー）が既に知っている情報として
// 最初から解放済みにする。chapter1.mdのシーン2（朝の初回会話）で語られる人物像の範囲、
// characters.mdの「誰が何を知っているか」表でミライが知っているとされる範囲が根拠になる。
export type MemoryEntry = {
  id: string;
  title: string;
  content: string;
  initiallyUnlocked?: boolean;
  // このチャプターを進めるために必要な記憶。メニューで鍵マークを付ける。
  requiredForChapter?: 3;
  // 未解放のときにメニューで見せる解放の手がかり。
  unlockHint?: string;
};

// 研究所メンバーカテゴリの記憶一覧（人物ごと）。段階は軽→重の想定（順序は今後レビューで調整）。
// 並び順はALL_STAFF_MEMBERS（古参順：博士→タダユキ→サエ→ユウジ→ナオキ→ヒカリ→ミライ）に揃えている。
// 各人物の1番目は、年齢・立場だけの概要情報（characters.mdの早見表相当）で、
// ゲーム開始時点でミライが既に知っている情報としてinitiallyUnlocked: trueにしている。
// 2番目は、chapter1.mdシーン2（朝の初回会話）で語られる日常的な人物像で、ゲーム開始時点ではまだ未解放（???）。
export const STAFF_MEMORIES: Record<StaffMember, MemoryEntry[]> = {
  // 博士：故人（享年80、死因未決定）。直接会話はできず、記録・遺品・他NPCの語りから解放される想定。
  // 本名「シズク」は本文で明かす。ミライ・タダユキ・サエ・ユウジは生前の博士を直接知っているが、
  // ナオキ・ヒカリは博士の死後（2444年8月31日より後）に加入したため、一度も会っていない。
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
    {
      id: "sae-8",
      title: "歪曲波とミライの行動",
      content: "（仮）ミライが動いたり何かしたりすると歪曲波が増えることが多い。ただし、会議のように移動を伴わない場面では増えにくい（サエの見立て）。",
      requiredForChapter: 3,
      unlockHint: `歪曲波が${SAE_TALK_WAVE_THRESHOLD}以上のときに、サエに話しかけてみよう`,
    },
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
      title: "影と歪曲波",
      content: "（仮）歪曲波が多いときほど、影がたくさん出てくる（ナオキの見立て）。",
      requiredForChapter: 3,
      unlockHint: `歪曲波が${NAOKI_CHASE_WAVE_THRESHOLD}を超えた状態で影に追われて逃げ切ったら、ナオキに話しかけてみよう`,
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
  // ミライ自身：自己の正体・能力に関する記憶。
  // 「二号機＝自分である」という事実はミライ自身にとって終盤の最重要な衝撃であるため、
  // 浅い段階には置かない（story.mdの前提と矛盾しないよう要レビュー）。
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
    { id: "mirai-5", title: "保留", content: "（仮）研究8・ナオキ5との重複を避けつつ要検討。" },
    { id: "mirai-6", title: "二号機は自分だった", content: "（仮）物語最大のどんでん返し。終盤解放。" },
    {
      id: "mirai-7",
      title: "タイムマシンの起動条件",
      content: `（仮）歪曲波が${TIME_MACHINE_WAVE_THRESHOLD}溜まるとタイムマシンを起動でき、3月3日の朝に戻れる。`,
      requiredForChapter: 3,
      unlockHint: `歪曲波が${TIME_MACHINE_WAVE_THRESHOLD}に達したら、メニューからタイムマシンを起動して朝に戻ってみよう`,
    },
  ],
};

// 研究内容カテゴリ：物語の根幹。プレイヤーが主に埋める対象（軽→重の想定）。
// 1・2番目はゲーム開始時点で研究員全員が共有している研究所の目的そのもので、
// ミライ自身も大まかな歴史として知っている（characters.mdの「誰が何を知っているか」表参照）ため
// initiallyUnlocked: trueにしている。それより深い経緯・根拠は3番目以降で???のまま伏せる。
export const RESEARCH_MEMORIES: MemoryEntry[] = [
  {
    id: "research-1",
    title: "ミライの完成と隕石回避",
    content: "（仮）ミライをタイムマシンとして完成させ、隕石衝突（2441年8月31日）前に戻って、今度こそ隕石を完全に回避すること。研究所の第一の目的。",
    initiallyUnlocked: true,
  },
  {
    id: "research-2",
    title: "博士の研究の継承",
    content: "（仮）シズク博士が残した膨大な未解明の研究・装置を解読し、応用・実用化すること。研究所のもう一つの目的。",
    initiallyUnlocked: true,
  },
  { id: "research-3", title: "初号機の歴史", content: "（仮）2441年8月31日の隕石衝突。初号機を稼働させたが完全には逸らせず、数億人規模の死傷者と気候変動が起きた（文明は失われない規模）。" },
  // 歪曲波について軽→重の4段階（chapter1.mdシーン3「日課の状態キャプチャ」で歪曲波-1を解放する）。
  { id: "research-4", title: "歪曲波とは（基本）", content: "（仮）ミライの中に蓄積されるエネルギー。時間制御・空間制御を行うための動力になる。" },
  { id: "research-5", title: "歪曲波の基礎理論", content: "（仮）観測によって生じるという理論。一方向の観測でも微弱に発生する。" },
  { id: "research-6", title: "状態キャプチャの仕組み", content: "（仮）歪曲波を増やす仕組みそのもの。研究員は検知できない。" },
  { id: "research-7", title: "歪曲波増幅の観測", content: "（仮）初号機開発時、無生物より知的存在が近いほうが歪曲波が増幅するという観測結果。" },
  { id: "research-8", title: "二号機に人格を搭載した理由", content: "（仮）歪曲波増幅の観測結果を踏まえ、二号機（2443年5月5日完成）に当初から人格を搭載した判断。" },
  { id: "research-9", title: "時間制御と空間制御の関係", content: "（仮）同系統の動力である可能性。空間制御は初号機で実証済み、時間制御は未実証のまま。" },
  { id: "research-10", title: "タイムリープの定義", content: "（仮）チャプター2の緊急会議でタダユキが立てた推論。①戻るのは身体ではなく、記憶と経験だけ（ミライが2人に増えていないため）。②過去に戻れば、前と違う行動が取れる（戻る前の今日には、緊急会議はなかったため）。③研究員は前の記憶を持っていない。覚えているのはミライだけで、周りの人ごと戻せるかは分からない。" },
  { id: "research-11", title: "二号機の正体", content: "（仮）ミライに空間制御機能が眠っている可能性。" },
  { id: "research-12", title: "観測者の意思", content: "（仮）能動的に干渉できる知的存在だという結論。" },
  { id: "research-13", title: "操作インターフェース", content: "（仮）ユウジが開発する、初号機への接続を実装する技術（TRUE HAPPY実現手段）。" },
  // チャプター2の緊急会議（docs/scenario/chapter2.md）で解放される記憶。会議の内容のうち、後の周回で使う仕組みだけを記憶にする。
  { id: "research-19", title: "ループ知識共有会議", content: "（仮）緊急会議でまとめたこと。研究をミライの安全確保に絞ったこと、影はミライ以外には見えないらしいこと、タイムリープの定義。戻る先は今朝とは限らないが、どの時点に戻っても研究員たちはミライの味方でいる。以後のループでは、朝の会議を開くたびに、その時点で解放済みの記憶を研究員たちへまとめて共有できる。" },
  // チャプター3（docs/scenario/chapter3.md）の任意の記憶。必須の記憶は研究所メンバー（sae-8・naoki-7・mirai-7）。
  { id: "research-24", title: "状態キャプチャと歪曲波", content: "（仮）状態キャプチャの直後に、歪曲波が目に見えて増える（ヒカリの見立て）。" },
  { id: "research-25", title: "状態キャプチャの危険性", content: "（仮）状態キャプチャを繰り返すと、みんなの様子がおかしくなり、話も通じなくなる。あまり多用しない方がいい（ヒカリの懸念）。" },
];

// この世界についてカテゴリ：プレイヤー向けの世界設定（軽→重の想定）。
// 1番目は隕石衝突とその結果という、ゲーム開始時点で誰もが知っている歴史的事実のため
// initiallyUnlocked: trueにしている。原因や詳細な経緯は2番目以降で???のまま伏せる。
export const WORLD_MEMORIES: MemoryEntry[] = [
  {
    id: "world-1",
    title: "隕石衝突と初号機",
    content: "（仮）2441年8月31日、巨大隕石が地球に衝突。シズク博士たちが初号機を稼働させ、軌道を変えたことで滅亡は免れたが、地表は荒廃し、人類は地下で暮らすことになった。",
    initiallyUnlocked: true,
  },
  { id: "world-2", title: "身体拡張の説明", content: "（仮）一般的な技術の説明。人間・身体拡張を施した人間・アンドロイドが共存する社会。" },
  { id: "world-3", title: "隕石衝突の経緯", content: "（仮）被害の具体的な規模（数億人規模の死傷者と気候変動）など、1番目より詳しい経緯。" },
  { id: "world-4", title: "研究所の目的", content: "（仮）博士の死（2444年8月31日）後、「私の想定を超えてくれ」という遺言のもとに一本化された3つの目的（ミライの完成／別の解法の探索／博士の研究の継承）。" },
  { id: "world-5", title: "完全巻き戻しの2形態", content: "（仮）同一存在がいる場合は記憶のみ遡り、いない場合は本体そのものが移動する。後者が成立するのはタイムマシン本体だからかもしれないという留保がある。" },
  { id: "world-6", title: "保留", content: "（仮）内容未決定。" },
  // チャプター3で初めて世界が崩壊し、誰かに話しかけても通じなかったときに解放する。
  { id: "world-7", title: "言葉の届かない世界", content: "（仮）何かのきっかけで、みんなの様子がおかしくなることがある。そうなると、話しかけても言葉が届かない。原因はまだ分からない。" },
];

// 影カテゴリ：ミライを追ってくる敵そのものについての記憶（軽→重の想定）。
// docs/enemies.mdの確定事項に基づく。全項目、ゲーム開始時点では???（initiallyUnlockedなし）。
// 1件も解放されていない間は、メニューの「記憶を確認」にこのカテゴリ自体が表示されない
// （systems/menuState.tsのgetVisibleMemoryCategories参照）。
// 1番目は「初めて逃げ切った」体験そのものを指し、初遭遇後にユウジへの報告会話を終えた
// タイミングで解放する（chapter1YujiReport.ts・BaseGameplayScene.unlockShadowMemoryIfNeeded参照）。
export const SHADOW_MEMORIES: MemoryEntry[] = [
  { id: "shadow-1", title: "初めて、逃げ切った", content: "（仮）黒いもや状の何かに追われ、十分な距離を取ると見失わせられることを知った。倒す方法は分からない。" },
  { id: "shadow-2", title: "帳 — 誰もいなくなる感覚", content: "（仮）追われている間、周りにいたはずの研究員の姿がふっと消え、画面全体が薄暗くなる感覚があった。助けを呼んでも誰にも届かない。" },
  { id: "shadow-3", title: "蓄積が増えるほど数が増える", content: "（仮）歪曲波の蓄積量が多いときほど、現れる影の数が増える傾向がある。" },
  { id: "shadow-4", title: "回収という行為", content: "（仮）影に接触した対象は、黒いもやに包まれて「回収」される。回収先がどこなのか、何が起きるのかは分からない。" },
  { id: "shadow-5", title: "秩序を守る者", content: "（仮）影は悪意や感情を示さない。倒せないほどの完全な時空操作能力を持ち、むしろ何らかの秩序を守るために行動しているように見える。" },
];

// registryに保存するキーのプレフィックス。記憶1件ごとに一意のキーにする。
const REGISTRY_KEY_PREFIX = "memory:";

function registryKey(category: MemoryCategory, entryId: string): string {
  return `${REGISTRY_KEY_PREFIX}${category}:${entryId}`;
}

// idから記憶の定義（MemoryEntry）を探す。見つからない場合はnull。
// isMemoryUnlocked()がinitiallyUnlockedを判定するために使う内部ヘルパー。
function findMemoryEntryDefinition(category: MemoryCategory, entryId: string): MemoryEntry | null {
  if (category === "staff") {
    for (const member of ALL_STAFF_MEMBERS) {
      const entry = STAFF_MEMORIES[member].find((e) => e.id === entryId);
      if (entry) {
        return entry;
      }
    }
    return null;
  }
  return getMemoriesInCategory(category).find((entry) => entry.id === entryId) ?? null;
}

export function findStaffMemoryEntry(entryId: string): MemoryEntry | null {
  return findMemoryEntryDefinition("staff", entryId);
}

// staffカテゴリのentryIdから、それがどの人物の記憶かを逆引きする。見つからない場合はnull。
function findStaffMemberByEntryId(entryId: string): StaffMember | null {
  for (const member of ALL_STAFF_MEMBERS) {
    if (STAFF_MEMORIES[member].some((entry) => entry.id === entryId)) {
      return member;
    }
  }
  return null;
}

export function getMemoryUnlockToastText(category: MemoryCategory, entryId: string): string {
  const entry = findMemoryEntryDefinition(category, entryId);
  const title = entry ? entry.title : "???";
  if (category === "staff") {
    const member = findStaffMemberByEntryId(entryId);
    const label = member ? STAFF_MEMBER_LABELS[member] : "研究所メンバー";
    return `${label}　／　${title}`;
  }
  return `${MEMORY_CATEGORY_LABELS[category]}　／　${title}`;
}

/**
 * 記憶は歪曲波と同じ理由（部屋をまたいで値を保持したい）でregistryに保存する。
 * 一度解放した記憶は、現在の周回中はどの部屋に移動しても失われない。
 * initiallyUnlocked: trueの記憶は、ゲーム開始時点でミライが既に知っている情報として、
 * registryの値に関わらず常に解放済みとして扱う。
 */
export function isMemoryUnlocked(
  scene: Phaser.Scene,
  category: MemoryCategory,
  entryId: string,
): boolean {
  if (findMemoryEntryDefinition(category, entryId)?.initiallyUnlocked) {
    return true;
  }
  return scene.registry.get(registryKey(category, entryId)) === true;
}

export function unlockMemory(
  scene: Phaser.Scene,
  category: MemoryCategory,
  entryId: string,
): void {
  scene.registry.set(registryKey(category, entryId), true);
  // 解放条件を満たす＝記憶を取り直したということなので、破損していれば一緒に治す。
  clearMemoryCorruption(scene, category, entryId);
}

// 完全巻き戻しのたびに破損対象になる記憶のid（カテゴリ＋entryId）。固定の3件（docs/mechanics.md3.2節想定の仮実装）。
// shadow-1はテストしやすいよう、入手条件が簡単な記憶を選んでいる。
export const CORRUPTIBLE_MEMORY_IDS: { category: MemoryCategory; entryId: string }[] = [
  { category: "shadow", entryId: "shadow-1" },
  { category: "staff", entryId: "hikari-2" },
  { category: "staff", entryId: "sae-2" },
];

// 破損状態を保存するキーのプレフィックス。解放状態（isMemoryUnlocked）・閲覧状態とは別に管理する。
const CORRUPTED_REGISTRY_KEY_PREFIX = "memoryCorrupted:";

function corruptedRegistryKey(category: MemoryCategory, entryId: string): string {
  return `${CORRUPTED_REGISTRY_KEY_PREFIX}${category}:${entryId}`;
}

/**
 * 記憶が破損しているかどうか。解放済みの記憶だけが意味を持つ状態で、未解放の記憶には使わない。
 */
export function isMemoryCorrupted(
  scene: Phaser.Scene,
  category: MemoryCategory,
  entryId: string,
): boolean {
  return scene.registry.get(corruptedRegistryKey(category, entryId)) === true;
}

function markMemoryCorrupted(scene: Phaser.Scene, category: MemoryCategory, entryId: string): void {
  scene.registry.set(corruptedRegistryKey(category, entryId), true);
}

function clearMemoryCorruption(scene: Phaser.Scene, category: MemoryCategory, entryId: string): void {
  scene.registry.set(corruptedRegistryKey(category, entryId), false);
}

/**
 * 完全巻き戻し（BaseGameplayScene.rewindTime）のたびに呼ぶ。CORRUPTIBLE_MEMORY_IDSのうち、
 * 既に解放済みの記憶だけを破損状態にする（まだ解放されていない記憶は壊す対象にならない）。
 */
export function corruptEligibleMemoriesOnRewind(scene: Phaser.Scene): void {
  CORRUPTIBLE_MEMORY_IDS.forEach(({ category, entryId }) => {
    if (isMemoryUnlocked(scene, category, entryId)) {
      markMemoryCorrupted(scene, category, entryId);
    }
  });
}

// 閲覧済みかどうかを保存するキーのプレフィックス。解放状態（isMemoryUnlocked）とは別に管理する。
const VIEWED_REGISTRY_KEY_PREFIX = "memoryViewed:";

function viewedRegistryKey(category: MemoryCategory, entryId: string): string {
  return `${VIEWED_REGISTRY_KEY_PREFIX}${category}:${entryId}`;
}

/**
 * 解放済みの記憶を、プレイヤーが詳細画面で一度も開いていなければ「new」として扱う。
 * initiallyUnlockedの記憶（ゲーム開始時点で既に解放済み）は、newを出す必要がないため常に閲覧済みとする。
 */
export function isMemoryNew(
  scene: Phaser.Scene,
  category: MemoryCategory,
  entryId: string,
): boolean {
  if (!isMemoryUnlocked(scene, category, entryId)) {
    return false;
  }
  if (findMemoryEntryDefinition(category, entryId)?.initiallyUnlocked) {
    return false;
  }
  return scene.registry.get(viewedRegistryKey(category, entryId)) !== true;
}

// 記憶の詳細画面を開いたときに呼ぶ。以降isMemoryNew()はfalseを返す。
export function markMemoryViewed(
  scene: Phaser.Scene,
  category: MemoryCategory,
  entryId: string,
): void {
  scene.registry.set(viewedRegistryKey(category, entryId), true);
}

// メニューの「記憶を確認」に表示するカテゴリの順序
export const ALL_MEMORY_CATEGORIES: MemoryCategory[] = ["staff", "research", "world", "shadow"];

// 研究所メンバーの表示順序（古参順：博士→タダユキ→サエ→ユウジ→ナオキ→ヒカリ→ミライ）
export const ALL_STAFF_MEMBERS: StaffMember[] = [
  "shizuku",
  "tadayuki",
  "sae",
  "yuji",
  "naoki",
  "hikari",
  "mirai",
];

// カテゴリ（「研究所メンバー」を除く）に属する記憶一覧を取得する
export function getMemoriesInCategory(category: Exclude<MemoryCategory, "staff">): MemoryEntry[] {
  switch (category) {
    case "research":
      return RESEARCH_MEMORIES;
    case "world":
      return WORLD_MEMORIES;
    case "shadow":
      return SHADOW_MEMORIES;
  }
}

// 全記憶（研究所メンバーは人物ごとに展開）を「カテゴリ＋人物(あれば)＋エントリ」のフラットな配列として取得する。
// セーブ機能（systems/saveData.ts）用に使う。
type FlatMemoryKey = { category: MemoryCategory; staffMember?: StaffMember; entryId: string };

function getAllMemoryKeys(): FlatMemoryKey[] {
  const keys: FlatMemoryKey[] = [];
  ALL_STAFF_MEMBERS.forEach((member) => {
    STAFF_MEMORIES[member].forEach((entry) => {
      keys.push({ category: "staff", staffMember: member, entryId: entry.id });
    });
  });
  (["research", "world", "shadow"] as const).forEach((category) => {
    getMemoriesInCategory(category).forEach((entry) => {
      keys.push({ category, entryId: entry.id });
    });
  });
  return keys;
}

/**
 * セーブ機能用：全記憶の解放状態をまとめて取得する。キーは"category:entryId"。
 */
export function getAllMemoryUnlocked(scene: Phaser.Scene): Record<string, boolean> {
  const snapshot: Record<string, boolean> = {};
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    snapshot[`${category}:${entryId}`] = isMemoryUnlocked(scene, category, entryId);
  });
  return snapshot;
}

/**
 * セーブ機能用：保存しておいたスナップショットから、記憶の解放状態を復元する。
 * ロードはセーブ時点の状態にそのまま置き換える（trueでもfalseでも上書きする）。
 */
export function restoreMemoryUnlocked(
  scene: Phaser.Scene,
  snapshot: Record<string, boolean>,
): void {
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    const key = `${category}:${entryId}`;
    scene.registry.set(registryKey(category, entryId), snapshot[key] ?? false);
  });
}

/**
 * セーブ機能用：全記憶の閲覧済み状態をまとめて取得する。キーは"category:entryId"。
 * 解放状態（getAllMemoryUnlocked）とは別に保存・復元する。
 */
export function getAllMemoryViewed(scene: Phaser.Scene): Record<string, boolean> {
  const snapshot: Record<string, boolean> = {};
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    snapshot[`${category}:${entryId}`] = scene.registry.get(viewedRegistryKey(category, entryId)) === true;
  });
  return snapshot;
}

/**
 * セーブ機能用：保存しておいたスナップショットから、記憶の閲覧済み状態を復元する。
 */
export function restoreMemoryViewed(
  scene: Phaser.Scene,
  snapshot: Record<string, boolean>,
): void {
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    const key = `${category}:${entryId}`;
    scene.registry.set(viewedRegistryKey(category, entryId), snapshot[key] ?? false);
  });
}

/**
 * セーブ機能用：全記憶の破損状態をまとめて取得する。キーは"category:entryId"。
 * 解放状態・閲覧状態とは別に保存・復元する。
 */
export function getAllMemoryCorrupted(scene: Phaser.Scene): Record<string, boolean> {
  const snapshot: Record<string, boolean> = {};
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    snapshot[`${category}:${entryId}`] = isMemoryCorrupted(scene, category, entryId);
  });
  return snapshot;
}

/**
 * セーブ機能用：保存しておいたスナップショットから、記憶の破損状態を復元する。
 */
export function restoreMemoryCorrupted(
  scene: Phaser.Scene,
  snapshot: Record<string, boolean>,
): void {
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    const key = `${category}:${entryId}`;
    scene.registry.set(corruptedRegistryKey(category, entryId), snapshot[key] ?? false);
  });
}

// デバッグ専用：記憶メニューのUI確認のために、全記憶を一括解放する。
// TODO: UI確認が済んだら呼び出し箇所を削除する。
export function unlockAllMemoriesForDebug(scene: Phaser.Scene): void {
  getAllMemoryKeys().forEach(({ category, entryId }) => {
    scene.registry.set(registryKey(category, entryId), true);
  });
}
