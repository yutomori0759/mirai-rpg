// 歪曲波の値で状況が変わる境目をまとめた定数。イベントのバランスを調整するときは、ここの値だけを変える。
// 台詞・記憶・ヒントの文に出てくる数値も、この定数から作っている。

// チャプター3の必須の記憶の条件。サエはこの値以上で話しかける。
// ナオキは、この値を超えた状態で影に追われると、ミライが影の増え方に気づき、話しかけられるようになる。
export const SAE_TALK_WAVE_THRESHOLD = 200;
export const NAOKI_CHASE_WAVE_THRESHOLD = 400;

// チャプター3で、空間研究室に入ると最初の影が現れる歪曲波の値。それまで影は自然には出ない。
export const FIRST_SHADOW_WAVE_THRESHOLD = 200;

// タイムマシンを起動できる歪曲波の値。画面の歪曲波ゲージは、この値で満タンになる。
export const TIME_MACHINE_WAVE_THRESHOLD = 600;

// 影の数が1体ずつ増える歪曲波の値。200で1体、400で2体……と増え、配列の長さが最大の体数になる。
export const ENEMY_COUNT_WAVE_THRESHOLDS: readonly number[] = [200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000];

// 影が出現できる状態で1マス移動したときに、出現判定が起きる確率。
export const ENEMY_SPAWN_CHANCE_PER_MOVE = 0.025;
