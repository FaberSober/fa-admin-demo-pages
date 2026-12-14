import { describe, expect, it } from 'vitest';
import similarity from './similarity';

describe('道路名称相似度', () => {
  it.each([
    ['', '', 1],
    ['人民路', '', 0],
    ['人民路', '人民路', 1],
    ['G312国道', 'g312国道', 1],
    ['人民路', '人民街', 2 / 3],
    ['人民路', '人民东路', 3 / 4],
    ['人民路', '中山路', 1 / 3],
    ['长安街与东路交叉口', '东路与长安街交叉口', 1 / 3],
  ] as const)('%s 与 %s 的得分为 %s', (left, right, expected) => {
    expect(similarity(left, right)).toBe(expected);
    expect(similarity(right, left)).toBe(expected);
  });
});
