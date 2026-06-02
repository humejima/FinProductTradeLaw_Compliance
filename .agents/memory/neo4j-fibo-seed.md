---
name: Neo4j FIBO Seed Architecture
description: M1適合性原則のFIBOオントロジーをNeo4jに投入するシードの設計方針と注意点
---

# Neo4j FIBO Seed Architecture

## 概要
`artifacts/api-server/src/lib/neo4j-seed.ts` にて実装。`initNeo4j()` 完了後に `initNeo4jSeed()` を呼び出す（`index.ts`）。

## 投入内容
- スキーマ: UNIQUE制約 × 9、インデックス × 6（`IF NOT EXISTS`で冪等）
- :FiboClass ノード 14件 + SUB_CLASS_OF 階層リレーション
- :SwrlRule ノード 16件（I-01〜I-06, V-01〜V-10） + REFERENCES_FIBO リレーション
- :CustomerAccountHolder 6件 + :BrokerageAccount 6件（HOLDS_ACCOUNT）
- :FinancialInstrument 8件 + MAPS_TO :FiboClass
- :SolicitationRecord → SWRL推論 → :SuitabilityAssessment → :SuitabilityViolation → :ComplianceAlert（20件の違反、5件のアラート）

## 重要設計判断
**Why:** seed-data.ts の in-memory データを Single Source of Truth とし、seed スクリプトでそこから全ノードを生成する。SWRL推論ロジックは inference-engine.ts と同じアルゴリズムをローカル関数として複製（循環依存を避けるため）。

**How to apply:** 新しい顧客・商品・ルールを追加する場合は seed-data.ts を更新するだけ。サーバー再起動時に `MERGE` で冪等に反映される。再シードが必要な場合は `POST /api/m1/fibo/reseed` を使用（全ノードを `DETACH DELETE` してから再投入）。

## ルート拡張
`fibo.ts` に追加されたエンドポイント:
- `GET /fibo/hierarchy` — SUB_CLASS_OF 階層
- `GET /fibo/stats` — グラフ全体統計（Neo4j優先）
- `GET /fibo/swrl-rules` — SwrlRule ノード一覧
- `GET /fibo/violations` — SuitabilityViolation 詳細（顧客・商品情報含む）
- `POST /fibo/reseed` — 管理者用再シードトリガー

## Neo4j接続情報
環境変数: NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD（Replit Secrets管理）。
接続失敗時は graceful degradation でin-memoryモードに切り替わる。
