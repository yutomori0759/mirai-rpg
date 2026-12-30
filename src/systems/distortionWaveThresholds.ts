// 歪曲波の値で状況が変わる境目をまとめた定数。イベントのバランスを調整するときは、ここの値だけを変える。
// 台詞・記憶・ヒントの文に出てくる数値も、この定数から作っている。

// チャプター3の必須の記憶の条件。サエはこの値以上で話しかける。
// ナオキは、この体数以上の影に追われて逃げ切ると、ミライが影の増え方に気づき、話しかけられるようになる。
// 影の体数は歪曲波で決まる（ENEMY_COUNT_WAVE_THRESHOLDS）ので、2体なら歪曲波300以上のときになる。
export const SAE_TALK_WAVE_THRESHOLD = 150;
export const SHADOW_COUNT_FOR_NAOKI_NOTICE = 2;

// チャプター3で、空間研究室に入ると最初の影が現れる歪曲波の値。それまで影は自然には出ない。
export const FIRST_SHADOW_WAVE_THRESHOLD = 150;

// タイムマシンを起動できる歪曲波の値。画面の歪曲波ゲージは、この値で満タンになる。
export const TIME_MACHINE_WAVE_THRESHOLD = 450;

// 影の数が1体ずつ増える歪曲波の値。150で1体、300で2体……と増え、配列の長さが最大の体数になる。
export const ENEMY_COUNT_WAVE_THRESHOLDS: readonly number[] = [150, 300, 450, 600, 750, 900, 1050, 1200, 1350, 1500];

// 影が出現できる状態で1マス移動したときに、出現判定が起きる確率。
export const ENEMY_SPAWN_CHANCE_PER_MOVE = 0.025;

// 1周のセーブ回数で、画面と会話がおかしくなっていく段階（docs/mechanics.md 3.1節）。
// 1つ目で違和感が出始め、2つ目でさらに崩れて研究員の台詞が一部聞き取れなくなり、3つ目で世界崩壊（会話が通じなくなる）。
export const CAPTURE_BREAKDOWN_STAGE_COUNTS: readonly [number, number, number] = [5, 9, 10];
