import { CorridorScene } from "./CorridorScene";

/**
 * 東廊下：共有スペース（左）、空間研究室（上）、時間研究室（下）をつなぐ。
 */
export class EastCorridorScene extends CorridorScene {
  constructor() {
    super("east", "東廊下");
  }
}
