// 難易度の調整に使う値。バランスを変えるときは、ここの値だけを変える。
// 台詞・記憶・ヒントの文に出てくる数値も、この定数から作る。テストもこの定数を使い、数字を直接書かない（docs/testing.md）。

// ---- 歪曲波の増え方 ----
// 1マス歩くたび（docs/mechanics.md「移動・操作で増える」）。
export const WAVE_INCREMENT_PER_MOVE = 1;
// セーブ1回ごと（docs/mechanics.md「セーブ／ロードは不可逆な負荷」）。
export const WAVE_INCREMENT_PER_SAVE = 15;
// ゲームオーバーからロードしたとき。ノーコストでは戻れないが、セーブより軽くする。
export const WAVE_INCREMENT_PER_LOAD = 5;
// チャプター2の日中の自動進行で、部屋を1つ回るごと（操作がなくても観測は続く）。
export const WAVE_INCREMENT_PER_DAYTIME_STOP = 1;
// 自由行動中に何も操作しないまま、この時間が経つごとに増える量（docs/mechanics.md 1章「放置時の微小な自然蓄積」）。
// 会話・イベント・メニューの間は時間を数えない。
export const IDLE_WAVE_INTERVAL_MS = 60_000;
export const WAVE_INCREMENT_PER_IDLE_INTERVAL = 1;
// チャプター4のぐうたら実験（3時間ほど大人しく過ごす）で増える量。影が出る量には届かない値にする。
export const WAVE_INCREMENT_FOR_IDLE_EXPERIMENT = 30;

// ---- 歪曲波の境目 ----
// チャプター3の必須の記憶の条件。サエはこの値以上で話しかける。
export const SAE_TALK_WAVE_THRESHOLD = 150;
// チャプター3で、空間研究室に入ると最初の影が現れる歪曲波の値。それまで影は自然には出ない。
export const FIRST_SHADOW_WAVE_THRESHOLD = 150;
// タイムマシンを起動できる歪曲波の値。画面の歪曲波ゲージは、この値で満タンになる。
export const TIME_MACHINE_WAVE_THRESHOLD = 450;

// チャプター4で、ヒカリが朝に戻ることを一度だけ勧める量。タイムマシンを動かせるようになってから勧める。
export const REWIND_SUGGEST_WAVE_THRESHOLD = TIME_MACHINE_WAVE_THRESHOLD;

// 2441年の隕石の日に、初号機が一方向の観測で得た歪曲波。軌道をずらすのが精一杯だった（docs/world.md 第4章）。
export const FIRST_UNIT_DEFLECTION_WAVE = 3;
// 隕石を完全に退けるのに要る歪曲波。観測者が双方向に操作して生む（docs/mechanics.md 4.1.3節）。影が出る量より少ない。
export const METEOR_FULL_AVOIDANCE_WAVE = 60;
// ---- 影 ----
// 影の数が1体ずつ増える歪曲波の値。150で1体、300で2体……と増え、配列の長さが最大の体数になる。
export const ENEMY_COUNT_WAVE_THRESHOLDS: readonly number[] = [150, 300, 450, 600, 750, 900, 1050, 1200, 1350, 1500];
// 影が出現できる状態で1マス移動したときに、出現判定が起きる確率。
export const ENEMY_SPAWN_CHANCE_PER_MOVE = 0.025;
// ナオキは、この体数以上の影に追われて逃げ切ると、ミライが影の増え方に気づき、話しかけられるようになる。
export const SHADOW_COUNT_FOR_NAOKI_NOTICE = 2;
// 最初の影は、空間研究室に入ってこの歩数だけ歩くと、部屋の中央の方へこのマス数だけ離れた位置に現れる。
export const FIRST_SHADOW_STEPS_AFTER_ENTERING = 3;
export const FIRST_SHADOW_DISTANCE_TILES = 4;

// ---- 速さ ----
// 1マスの移動にかかる時間（歩き・ダッシュ）。ダッシュでも歪曲波の増え方は歩きと同じ。
// 影はミライより遅くする（docs/enemies.md「単体ではミライより遅く」）。
export const MOVE_DURATION_MS = 150;
// 立ち止まった状態で、今向いていない方向のキーを押したときは、まず振り向く。この時間より長く押し続けると、そのまま歩き出す。
export const TURN_BEFORE_WALK_MS = 120;
export const DASH_MOVE_DURATION_MS = 90;
export const ENEMY_MOVE_SPEED_PX_PER_SEC = 40;

// ---- 状態キャプチャ ----
// 1周のセーブ回数で、画面と会話がおかしくなっていく段階（docs/mechanics.md 3.1節）。
// 1つ目で違和感が出始め、2つ目でさらに崩れて研究員の台詞が一部聞き取れなくなり、3つ目で世界崩壊（会話が通じなくなる）。
export const CAPTURE_BREAKDOWN_STAGE_COUNTS: readonly [number, number, number] = [5, 9, 10];
// チャプター3に入ってからこの回数目の状態キャプチャで、ミライが歪曲波の増え方に気づく（周回をまたいで数える）。
export const CAPTURES_UNTIL_MIRAI_NOTICES = 3;
