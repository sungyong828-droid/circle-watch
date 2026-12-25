import test from 'node:test';
import assert from 'node:assert/strict';
import { LAW_AD_RE, PAGE_RE, isModelGone, mergeLastGood } from '../worker/news-proxy.js';

test('소송 참가자 모집 광고와 시세 페이지는 걸러지고, 진짜 소송·규제 기사는 남는다', () => {
  const bad = (t) => LAW_AD_RE.test(t) || PAGE_RE.test(t);
  for (const t of ['NVIDIA LAWSUIT: JANUARY 8, 2027 DEADLINE – Investors with Losses Over $1 Million Should Contact Shareholders Foundation', 'Rosen Law Firm Encourages Tempus AI, Inc. Investors to Inquire', 'SHAREHOLDER ALERT: Pomerantz Investigates Claims On Behalf of Joby Investors', 'JOBY Class Action Reminder: Lead Plaintiff Deadline is January 5', '엔비디아 코퍼레이션 (NVDA) - 차트', '오늘 Palantir Tech A(PLTR) 주가는 얼마인가요?', 'Palantir Technologies Inc의 오늘 주가는?', 'Palantir Technologies (PLTR) 주가, 시세, 뉴스 및 이력 | Benzinga', 'Palantir Technologies Inc. Class A Common Stock', 'NVDA - NVIDIA Corporation Momentum Grade & Price Performance', 'PLTR Jun 2028 290.000 put (PLTR280616P00290000) Interactive Stock Chart - Yahoo Finance', 'Joby Aviation Inc Stock | Price | Dividend | News (A3CWWU, KYG651631007)', 'USDC | Powering global finance. Issued by Circle.']) assert.ok(bad(t), t);
  for (const t of ['Former Nvidia Partner Megaspeed Faces Criminal Charges in Singapore', 'Judge dismisses lawsuit against Tesla over Autopilot', '삼성전자, 印 정부와 잇단 세금 마찰', 'FTC sues Meta over Instagram deal', 'Supreme Court rejects Apple appeal in Epic Games lawsuit', '삼성전자 주가 20% 급등한 이유', 'Nvidia Stock Climbs as SpaceX Reportedly Plans $250 Billion AI Chip Spending Spree', 'Investors who bought Joby in 2021 are still waiting', '오늘의 차트: 엔비디아가 반등한 까닭', 'Circle issues USDC on Arc']) assert.ok(!bad(t), t);
});
test('이번에 비었을 때 지난 결과로 채우되, 광고·남의 회사 발표는 되살리지 않는다', () => {
  const last = { at: 'x', official: [{ title: 'Aptiv Expands NVIDIA Collaboration' }, { title: 'NVIDIA Joins the Agentic SOC Alliance' }, { title: 'NVIDIA LAWSUIT: DEADLINE – Investors with Losses Over $1 Million' }], kr: [{ title: '엔비디아 소식' }], en: [], filings: [{ d: '2026-12-16', form: '4' }], crypto: [] };
  const r = mergeLastGood({ official: [], kr: [], en: [], filings: [], crypto: [], own: '^(the\\s+)?NVIDIA(?![a-z])' }, last);
  assert.deepEqual(r.official.map((x) => x.title), ['NVIDIA Joins the Agentic SOC Alliance']); assert.equal(r.kr.length, 1); assert.equal(r.filings.length, 1);
});
test('종료된 AI 모델 오류를 한도 초과와 구별한다', () => {
  assert.ok(isModelGone(new Error('5028: This model has been deprecated'))); assert.ok(isModelGone('AiError: 410 Gone'));
  assert.ok(!isModelGone(new Error('4006: you have used up your daily free allocation of 10,000 neurons'))); assert.ok(!isModelGone(new Error('timeout')));
});
