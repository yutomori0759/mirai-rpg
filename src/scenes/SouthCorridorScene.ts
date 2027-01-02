import { CorridorScene } from "./CorridorScene";

/**
 * 南廊下：個室（左の扉）、共有スペース（上）、時間研究室（右奥の扉）をつなぐ。南端は地下の一本道。
 */
export class SouthCorridorScene extends CorridorScene {
  constructor() {
    super("hall", "南廊下");
  }
}
