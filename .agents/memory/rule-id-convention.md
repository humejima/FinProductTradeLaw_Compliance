---
name: FIEA Rule ID Naming Convention
description: M1/M2/M3の統一命名規則と変換済みID一覧。今後ルール追加時はこの規則に従う。
---

# FIEA Rule ID Naming Convention

## 規則
- 要件（Requirements）: `Req-M{N}-{2桁}` 例: `Req-M1-01`, `Req-M2-03`
- 推論ルール（I-Rules）: `I-M{N}-{2桁}` 例: `I-M1-01`, `I-M3-05`
- 違反ルール（V-Rules）: `V-M{N}-{2桁}` 例: `V-M1-01`, `V-M2-03`, `V-M3-12`

## 実装済みID範囲
- M1: `Req-M1-01`〜`Req-M1-06`, `I-M1-01`〜`I-M1-06`, `V-M1-01`〜`V-M1-07` + `V-M1-10`
- M2: `Req-M2-01`〜`Req-M2-05`, `I-M2-01`〜`I-M2-03`, `V-M2-01`〜`V-M2-03`
- M3: `Req-M3-01`〜`Req-M3-09`, `I-M3-01`〜`I-M3-05`, `V-M3-01`〜`V-M3-12`

## 重要: V-M2-01/02/03 の由来
旧システムでは V-08/V-09/V-10 を M1・M2が共有していたが、統一命名化でM2固有IDに分離:
- `V-M2-01` = 旧V-08 = 説明記録なし（ExplanationDeficiency）
- `V-M2-02` = 旧V-09 = 説明不十分（EnhancedExplanationRequired）
- `V-M2-03` = 旧V-10（M2文脈） = 家族未同席（FamilyAbsenceViolation）
M1の旧V-10（暗号資産不適合）は `V-M1-10` として継続。

**Why:** フロントエンド・バックエンド・Neo4j全体で一貫したID体系を維持するため。

**How to apply:** 
1. `seed-data.ts` / `seed-data-m3.ts` のruleId/requirementIdを更新
2. フロントエンドの全ハードコードIDを更新（swrl-rules/*, m2/*, m3/* 全ページ）
3. APIサーバー再起動後 `POST /api/m1/fibo/reseed` でNeo4jを再シード（既存データがある場合）
