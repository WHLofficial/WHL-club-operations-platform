// 守卫测试：v6.20.0「系统范围手机版窄屏整治」第一批的静态扫描闸门。
// 测试计划：docs/test-plans/v6.20.0-mobile-skeleton-baseline.md（TC-SWP-01 P0、TC-SWP-02/03 P1、TC-SWP-04 P1）。
// v6.21.0 增补（计划 docs/test-plans/v6.21.0-edit-panel-mobile.md）：
// - TC-SWP-05：coach-sticky 粘性首列的静态闸门——e2e ⑮ 在本地观众登录下不渲染教练台（几何断言条件
//   降级），粘性回归由本例兜住；判据按 className 形态计数（P2-2：文本计数会把注释误算进去）。
// - TC-ENT-03/09、TC-REG-02、TC-BRD-02、TC-IMP-03（P1-2：测试计划承诺的静态用例落地）——
//   卡片流类名契约与窄屏/桌面互斥、inputMode、卡片状态枚举、品牌卡对等元信息行、imports 表单重排。
// v6.22.0 增补（计划 docs/test-plans/v6.22.0-public-reading-mobile.md，spec §4）：
// - 公开阅读页（Player 事件卡 / table-sticky-2 三表 / TopBar 渐隐提档 ≤1024 / toast 让位）的静态契约；
//   e2e ⑯ 只在真渲染时红，这里兜「类名/规则被下批重构删掉」的回归。
// v6.56.0 改写：旧 dossier 900 单列档随球员页全页重排退役，改钉 .player-wings 的 1050 双翼临界。
// v6.30.0 增补（C 段：球队详情页两张球员表列集重定）：TC-STK 粘性列位平移用例——
//   已于 v6.37.0 被改写（两表弃表改卡，原「钉标记/号码/姓名」「钉分配/姓名」断言整体作废，
//   换成弃表 + 死选择器回归锁，见下方 v6.37.0 describe 内用例）。
// v6.37.0 增补（球队页两表弃表改卡，card-parts.tsx）：SquadTab 阵容名单表、DeskTab 注册名单表
//   弃表改「位置四组容器 + 行解剖卡」⇒ TABLES_BY_FILE_MIN 1→0 / 2→1、TC-STK 三表→两表、
//   TC-SWP-05 挂类 2→1（只剩主场战报表）、v6.30.0 C 段用例改写为弃表 + 死选择器锁。
// v6.40.0 增补（报价谈判对话式）：报价区行下谈判桌的事件表改对话流 ⇒ OffersSection 表数 2→1
//   （清单表仍在，窄屏由卡片行替代渲染；清单卡与浮层时间戳的类名契约见 OffersSection.test.tsx）。
//
// 为什么要文本级扫描：这三条约定只活在 JSX/CSS 文本里——表格少包一层 `.table-wrap`、重构时又写回
// `style={{ width: 320 }}`、抽屉关闭钮的 36px 命中区被删——组件测试与单测都不会红；e2e ⑫ 也只在
// 375 视口真溢出时才红（等看见破版已经晚了）。所以用扫描兜住「下批重构的回归」。
//
// 口径（测试计划「最坏情况口径」）：遍历 web/src 全树 *.tsx（含 *.test.tsx，不抽样，当前 52 个）逐文件扫；
// 失败信息统一 `文件:行 …`，让 TC-SWP 能直接点名。
//
// 已知边界（宁枉勿纵：命中只让人来看一眼，与 tests/core-zero-import.test.ts 同风格）：
// - 表格判据 = 「<table 行的紧邻上一非空行含 table-wrap」（code-review B 批核对法，当前 48/48 通过）；
//   table-wrap 按独立类名记号匹配（改名成 table-wrap-broken 不算包裹）。包裹行与 <table 之间插注释/条件行、
//   或把包裹与 <table 写进同一行，都会误报。
// - 内联宽判据只认 `style={{ … }}` 字面量块（块边界靠花括号配对；`style={cond ? { … } : …}` 不认）；
//   键只认 camelCase 的 `width` / `minWidth`，流式形态 `min(90px, 100%)` / `min(260px, 86vw)` 不在禁令内；
//   块内注释里的 `width: 320` 也会命中（不剥注释）。
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const WEB_SRC = 'web/src'; // vitest 的 cwd = 仓库根（与 tests/core-zero-import.test.ts 同样的相对路径口径）
const STYLES_CSS = `${WEB_SRC}/styles.css`;
const ADMIN_LAYOUT = `${WEB_SRC}/pages/admin/AdminLayout.tsx`;
// v6.30.0 A 段：球队详情页页签化——CoachPanel 拆成六个 club/ 组件，教练台两张 coach-sticky 表随代码走
const DESK_TAB = `${WEB_SRC}/pages/club/DeskTab.tsx`;
const VENUE_TAB = `${WEB_SRC}/pages/club/VenueTab.tsx`;
const SQUAD_TAB = `${WEB_SRC}/pages/club/SquadTab.tsx`;
const GROWTH_ENTRY = `${WEB_SRC}/pages/admin/GrowthEntryPage.tsx`;
const BRANDS_PAGE = `${WEB_SRC}/pages/admin/BrandsPage.tsx`;
const IMPORTS_PAGE = `${WEB_SRC}/pages/admin/ImportsPage.tsx`;
const PLAYER_PAGE = `${WEB_SRC}/pages/Player.tsx`;
const MARKET_INTEL = `${WEB_SRC}/pages/market/MarketIntelPage.tsx`;
// v6.24.0 批次 B：出价历史表从 MarketBoardPage 搬进 MarketListingOverlay 浮层，TC-STK 挂类点随表走
const MARKET_OVERLAY = `${WEB_SRC}/pages/market/MarketListingOverlay.tsx`;
// v6.30.0 A 段：ClubDetail 的阵容名单表随页签搬进 club/SquadTab.tsx，TC-STK 挂类点随之（常量见上）

/** 递归收集 web/src 全树 .tsx（含 *.test.tsx）；路径统一成 `/`，与 git/文档口径一致 */
function collectTsx(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) collectTsx(path, out);
    else if (entry.name.endsWith('.tsx')) out.push(path.replaceAll('\\', '/'));
  }
  return out;
}

const TSX_FILES = collectTsx(WEB_SRC).sort();
/** 实测全树数（v6.31.0 广告板随代码走：77，含 16 个 *.test.tsx）：只增不减——跌破只可能是遍历器漏目录（最大组口径，不许抽样）。
 *  旧值 52 停在 v6.24.0（转会台/激活页时代），此后各版持续加页（v6.30.0 球队页签化拆出 club/*、v6.31.0 广告板），
 *  本次按实测重设，让「只增不减」重新有牙齿（>= 语义下旧值早已失效）。 */
const TSX_BASELINE = 77;

function read(relPath: string): string {
  return readFileSync(relPath, 'utf8');
}

function lineAt(src: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i++) if (src.charCodeAt(i) === 10) line++;
  return line;
}

/**
 * 取出 css 里每个 `@media (<query>) { … }` 块的正文（花括号配平），供「规则是否活在该媒体块内」的判定。
 * v6.31.0 起因广告板在文件末尾又添了 ≤640 块，「取最后一个媒体块再切尾」的写法会误判，故改为按块取正文。
 */
function mediaBlocks(css: string, query: string): string[] {
  const out: string[] = [];
  let at = css.indexOf(query);
  while (at !== -1) {
    const open = css.indexOf('{', at);
    if (open === -1) break;
    let depth = 0;
    let end = open;
    for (let i = open; i < css.length; i++) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    out.push(css.slice(open, end + 1));
    at = css.indexOf(query, end);
  }
  return out;
}

// ---- 判据 1：每个 <table> 的紧邻上一非空行必须是 .table-wrap 包裹 ----

/**
 * spec §3 点名页的表数基线（本批实测；只作抽验下限，不是白名单）：
 * 某页跌破 = 包裹/表格被摘或页面被重构，必须显式来看一眼并同步下调基线。
 */
const TABLES_BY_FILE_MIN: Record<string, number> = {
  'web/src/components/ImportPreviewBlock.tsx': 3,
  'web/src/pages/Ledger.tsx': 2,
  'web/src/pages/Player.tsx': 3,
  'web/src/pages/PlayersLibrary.tsx': 1,
  'web/src/pages/admin/BrandsPage.tsx': 2,
  'web/src/pages/admin/ClubsPage.tsx': 2,
  'web/src/pages/admin/EventsPage.tsx': 3,
  'web/src/pages/admin/FinancePage.tsx': 1,
  'web/src/pages/admin/GrowthEntryPage.tsx': 2,
  'web/src/pages/admin/MarketPage.tsx': 3,
  'web/src/pages/admin/OverviewPage.tsx': 2,
  'web/src/pages/admin/PlayersPage.tsx': 5,
  'web/src/pages/admin/SeasonsPage.tsx': 3,
  'web/src/pages/admin/SystemPage.tsx': 2,
  // v6.30.0 A 段：球队页签化——阵容名单 / 转会两表（parts.TransferTable 复用一次定义）/ 注册表 / 主场战报 / 事件表随代码搬进 club/ 各 Tab；ClubDetail 自身归零不再点名
  // v6.37.0：SquadTab 阵容名单表与 DeskTab 注册名单表弃表改卡（card-parts.tsx）⇒ SquadTab 1 → 0（出基线）、DeskTab 2 → 1（只剩事件表）
  'web/src/pages/club/parts.tsx': 1,
  'web/src/pages/club/DeskTab.tsx': 1,
  'web/src/pages/club/VenueTab.tsx': 1,
  'web/src/pages/market/MarketListingOverlay.tsx': 1,
  // v6.24.0：可激活名单表随 ActivateSection 从 MarketFreePage 搬进新激活页（全树表数不变）
  'web/src/pages/market/MarketActivationPage.tsx': 1,
  'web/src/pages/market/MarketIntelPage.tsx': 1,
  // v6.23.0 转会台：原 Negotiations/Offers/MarketMinePage 三页的表格随代码搬进 desk 三区；
  // v6.32.0：NegotiationsSection 删「已落定的谈判」表（历史归球队中心转会页签）⇒ 2 → 1（报价记录表）
  // v6.72.0 期 A：出价页签按球员聚合，出价表改 .desk-row ⇒ 1 → 0
  'web/src/pages/market/desk/ListingsBidsSection.tsx': 0,
  // v6.40.0 签约谈判对话式：报价记录表折进卡内对话流（逐轮反馈左气泡 + 结果系统行）⇒ 1 → 0
  'web/src/pages/market/desk/NegotiationsSection.tsx': 0,
  // v6.40.0 报价谈判对话式：行下谈判桌的事件表改对话流（无表）⇒ 2 → 1（只剩报价清单表；
  // ≤760px 该表在渲染层被卡片行替代，但「清单仍有表」这条契约照旧，表还在源码里）
  // v6.72.0 期 A：报价页签按球员聚合，报价清单表改 .desk-row ⇒ 1 → 0（对话浮层不变）
  'web/src/pages/market/desk/OffersSection.tsx': 0,
};
/** 全树 <table> 基线 = 点名页之和（v6.37.0 起 45，v6.40.0 起 43）：跌破说明扫描器空转（假绿） */
const TABLE_BASELINE = Object.values(TABLES_BY_FILE_MIN).reduce((sum, n) => sum + n, 0);

function countTables(src: string): number {
  return (src.match(/<table[\s>]/g) ?? []).length;
}

/**
 * 类名必须是独立的 `table-wrap` 记号：改名成 `table-wrap-broken`（或 `table-wrapX`）不算包裹——
 * 子串匹配在这里会假绿，变异自证 V1 就按「临时改名」弄坏。
 */
const TABLE_WRAP_RE = /(?<![\w-])table-wrap(?![\w-])/;

function hasTableWrap(line: string): boolean {
  return TABLE_WRAP_RE.test(line);
}

/** 表格判据：`<table` 行的紧邻上一非空行不含 table-wrap 即命中，返回 `文件:行 …` 定位串 */
function tablesMissingWrap(file: string, src: string): string[] {
  const lines = src.split('\n');
  const offenders: string[] = [];
  lines.forEach((text, i) => {
    if (!/<table[\s>]/.test(text)) return;
    let prev = -1;
    for (let j = i - 1; j >= 0; j--) {
      if (lines[j].trim() !== '') {
        prev = j;
        break;
      }
    }
    if (prev === -1 || !hasTableWrap(lines[prev])) {
      const above = prev === -1 ? '（文件开头）' : lines[prev].trim();
      offenders.push(`${file}:${i + 1} ${text.trim()}  ←上一非空行：${above}`);
    }
  });
  return offenders;
}

// ---- 判据 2：style={{ … }} 里不得出现固定 width / minWidth ----

type FixedWidth = { file: string; line: number; prop: 'width' | 'minWidth'; literal: string };

/** 固定宽判据：纯数字（px）与 px/rem 字面量才算；`100%`、`min(…)`、`calc(…)`、模板串等流式写法不算 */
function isFixedWidthLiteral(value: string): boolean {
  return /^\d+(?:\.\d+)?(?:px|rem)?$/.test(value.trim());
}

/** 取出全部 `style={{ … }}` 字面量块：花括号配对取块，返回起始行与块文本 */
function styleBlocks(src: string): { line: number; text: string }[] {
  const marker = 'style={{';
  const blocks: { line: number; text: string }[] = [];
  let at = src.indexOf(marker);
  while (at !== -1) {
    let depth = 1;
    let i = at + marker.length;
    for (; i < src.length; i++) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    blocks.push({ line: lineAt(src, at), text: src.slice(at + marker.length, i) });
    at = src.indexOf(marker, i + 2);
  }
  return blocks;
}

/** 键必须紧跟在 `{`、逗号或空白之后（挡住 `'border-width'` 这类连字符键误判） */
const STYLE_PROP_RE = /(?:^|[{,\s]+)(width|minWidth)\s*:\s*(?:'([^'\n]*)'|"([^"\n]*)"|`([^`\n]*)`|([^,\n}]+))/g;

function fixedWidths(file: string, src: string): FixedWidth[] {
  const out: FixedWidth[] = [];
  for (const block of styleBlocks(src)) {
    for (const m of block.text.matchAll(STYLE_PROP_RE)) {
      const literal = (m[2] ?? m[3] ?? m[4] ?? m[5] ?? '').trim();
      if (!isFixedWidthLiteral(literal)) continue;
      out.push({
        file,
        line: block.line + (block.text.slice(0, m.index ?? 0).match(/\n/g)?.length ?? 0),
        prop: m[1] as 'width' | 'minWidth',
        literal,
      });
    }
  }
  return out;
}

/**
 * 允许清单：v6.20.0 评审 P0-1 裁决保留的固定宽（每条带理由）。清单内外双向核对：
 * - 清单外的固定宽 → 红（新写的定宽必须显式登记）；
 * - 清单条目不再恰好命中 1 次（代码改流式/被挪走）→ 也红（条目腐烂要来看一眼）。
 */
const FIXED_WIDTH_ALLOWLIST = [
  {
    file: 'web/src/pages/admin/BrandsPage.tsx',
    prop: 'width' as const,
    literal: '72',
    why: '品牌列表「行业」列的表内 <input> 定宽（v6.51.1 收窄 96→72：行业值恒为 2 字；min(N,100%) 的百分比分量会改变桌面列宽分配（评审 P0-1），窄屏保底由 .table-wrap 横滚承担）',
  },
  {
    file: 'web/src/pages/admin/BrandsPage.tsx',
    prop: 'width' as const,
    literal: '56',
    why: '品牌列表「热度」列的表内 <input> 定宽（v6.51.1 收窄 72→56：值形如 0.95；同上，评审 P0-1 裁决保留）',
  },
  {
    file: 'web/src/pages/admin/BrandsPage.tsx',
    prop: 'width' as const,
    literal: '84',
    why: '品牌列表「档位」列的表内 <select> 定宽（同上，评审 P0-1 裁决保留）',
  },
  {
    file: 'web/src/pages/admin/SystemPage.tsx',
    prop: 'minWidth' as const,
    literal: '18rem',
    why: '系统页表格内编辑 <input> 的回退定宽（评审 P0-1：保住桌面列宽与横扫前一致），窄屏靠 .table-wrap 横滚',
  },
  {
    file: 'web/src/pages/market/desk/OffersSection.tsx',
    prop: 'width' as const,
    literal: '12',
    why: '页签行 <span aria-hidden> 分隔装饰块，不承载内容宽度（12px 是视觉分隔，不是布局保底）；v6.23.0 随报价区从 pages/Offers.tsx 搬来',
  },
  {
    file: 'web/src/pages/admin/ValuesPage.tsx',
    prop: 'width' as const,
    literal: '5.5rem',
    why: '身价管理页表格内编辑 <input> 定宽（评审 P0-1 同口径：min(N,100%) 的百分比分量会改变桌面列宽分配），窄屏保底由 .table-wrap 横滚承担',
  },
];

const fixedWidthKey = (v: { file: string; prop: string; literal: string }): string => `${v.file}|${v.prop}|${v.literal}`;
const fmtFixedWidth = (v: FixedWidth): string => `${v.file}:${v.line} style 内 ${v.prop}: ${v.literal}`;

// ---- 判据 3：styles.css 里的抽屉触控目标 ----

type CssRule = { selector: string; body: string; line: number };

/** 极简规则解析：`选择器 { 声明 }`（@media 包裹的内层规则同样能被拆出来；不建 AST，够用即止） */
function cssRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const at = (m.index ?? 0) + (m[1].length - m[1].trimStart().length);
    rules.push({ selector: m[1].trim(), body: m[2], line: lineAt(css, at) });
  }
  return rules;
}

/** styles.css 的规则解析缓存：cssRules 对 220KB 文本是 O(规则数×文件长度)（lineAt 逐规则全扫），
 *  本文件 11 处调用各算一遍在整 suite 并行负载下会撞 5s 超时（2026-10-29 门禁实测）。
 *  只消重复解析，断言一字不改；styles.css 是静态读，进程内缓存无失效问题。 */
let stylesRulesCache: CssRule[] | null = null;
function stylesRules(): CssRule[] {
  return (stylesRulesCache ??= cssRules(read(STYLES_CSS)));
}

/** 收集选择器命中规则的某条声明（值 + 行号）；exactToken 用于 `.btn` 这类不能按子串匹配的短类名 */
function declarations(
  rules: CssRule[],
  selectorPart: string,
  prop: string,
  exactToken = false,
): { value: string; line: number }[] {
  const out: { value: string; line: number }[] = [];
  const re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'g');
  for (const rule of rules) {
    const hit = rule.selector.split(',').some((sel) => {
      const s = sel.trim();
      return exactToken ? s.split(/\s+/).includes(selectorPart) : s.includes(selectorPart);
    });
    if (!hit) continue;
    for (const m of rule.body.matchAll(re)) out.push({ value: m[1].trim(), line: rule.line });
  }
  return out;
}

function minAtLeast(rules: CssRule[], selector: string, prop: string, min: number, exactToken = false): { ok: boolean; seen: string } {
  const decls = declarations(rules, selector, prop, exactToken);
  return {
    ok: decls.some((d) => Number.parseInt(d.value, 10) >= min),
    seen: decls.map((d) => `styles.css:${d.line} ${prop}: ${d.value}`).join(' / ') || '未找到该声明',
  };
}

describe('v6.20.0 窄屏整治静态扫描闸门（docs/test-plans/v6.20.0-mobile-skeleton-baseline.md）', () => {
  it('TC-SWP-01 · <table> 穷尽包裹 .table-wrap（web/src 全树 tsx，不抽样）', () => {
    // 最大组口径：扫描面 = 全树 *.tsx（不是抽样清单）；计数跌破基线 = 遍历器漏目录，不许静默通过
    expect(TSX_FILES.length, `web/src 全树 *.tsx 计数 ${TSX_FILES.length}，跌破基线 ${TSX_BASELINE}（遍历器漏目录？）`).toBeGreaterThanOrEqual(TSX_BASELINE);
    expect(TSX_FILES).toContain('web/src/pages/club/DeskTab.tsx');
    expect(TSX_FILES).toContain('web/src/pages/club/VenueTab.tsx');
    expect(TSX_FILES).toContain('web/src/pages/club/SquadTab.tsx');
    expect(TSX_FILES).toContain('web/src/pages/club/parts.tsx'); // v6.30.0 A 段：CoachPanel 拆出的六件套都在扫描面内
    expect(TSX_FILES).toContain('web/src/components/MultiSelect.test.tsx'); // *.test.tsx 也在扫描面内

    const offenders: string[] = [];
    const below: string[] = [];
    let tables = 0;
    for (const file of TSX_FILES) {
      const src = read(file);
      tables += countTables(src);
      offenders.push(...tablesMissingWrap(file, src));
    }
    for (const [file, min] of Object.entries(TABLES_BY_FILE_MIN)) {
      const got = countTables(read(file));
      if (got < min) below.push(`${file}: 扫描到 ${got} 处 <table>，低于本批基线 ${min}（包裹被摘或页面重构；确认后同步下调基线）`);
    }

    expect(tables, `全树 <table> 计数 ${tables} 跌破本批基线 ${TABLE_BASELINE}：扫描器空转 = 假绿`).toBeGreaterThanOrEqual(TABLE_BASELINE);
    expect(below, 'spec 点名页的表数跌破基线：先查是不是包裹/表格被摘').toEqual([]);
    expect(offenders, '这些 <table> 的紧邻上一非空行不是 .table-wrap 包裹（v6.20.0 P-表格保底）').toEqual([]);
  });

  it('TC-SWP-02/03 · 内联固定 width/minWidth 禁令（style={{…}} 字面量，白名单外零命中）', () => {
    const found = TSX_FILES.flatMap((file) => fixedWidths(file, read(file)));
    const allowed = new Set(FIXED_WIDTH_ALLOWLIST.map(fixedWidthKey));
    const problems: string[] = [];

    for (const entry of FIXED_WIDTH_ALLOWLIST) {
      const hits = found.filter((v) => fixedWidthKey(v) === fixedWidthKey(entry));
      if (hits.length !== 1) {
        problems.push(`允许清单条目命中 ${hits.length} 次（应为 1）——${fixedWidthKey(entry)}（${entry.why}）`);
      }
    }
    for (const v of found) {
      if (allowed.has(fixedWidthKey(v))) continue;
      problems.push(`${fmtFixedWidth(v)} —— 固定宽禁令：改流式 min(N, 100%)，或按 v6.20.0 裁决登记允许清单（带理由）`);
    }

    expect(problems, '内联固定宽禁令（TC-SWP-02/03）：白名单外零命中、白名单条条命中').toEqual([]);
  });

  it('TC-SWP-04 · 抽屉触控目标：三个类存在且命中区 ≥36px（styles.css 规则级）', () => {
    const rules = stylesRules();

    // 1) 窄屏抽屉的类名契约：styles.css 里必须有规则块
    for (const cls of ['.admin-nav-toggle', '.admin-drawer-close', '.admin-nav-link']) {
      const hit = rules.filter((r) => r.selector.includes(cls));
      expect(hit.length, `styles.css 找不到 ${cls} 规则块（v6.20.0 窄屏抽屉类名契约）`).toBeGreaterThan(0);
    }

    // 2) × 关闭钮：命中区 ≥36×36（评审 P1-1）
    const closeW = minAtLeast(rules, '.admin-drawer-close', 'min-width', 36);
    const closeH = minAtLeast(rules, '.admin-drawer-close', 'min-height', 36);
    expect(closeW.ok, `.admin-drawer-close 缺 min-width ≥36（${closeW.seen}）`).toBe(true);
    expect(closeH.ok, `.admin-drawer-close 缺 min-height ≥36（${closeH.seen}）`).toBe(true);

    // 3) 导航项：窄屏触控高度 ≥36（当前在 @media (max-width: 760px) 的 .admin-sidebar .admin-nav-link 里）
    const linkH = minAtLeast(rules, '.admin-nav-link', 'min-height', 36);
    expect(linkH.ok, `.admin-nav-link 缺 min-height ≥36（${linkH.seen}）`).toBe(true);

    // 4) 切换钮自己只给布局（justify-self），≥36px 命中区来自它同时带的 .btn（当前 .btn 的 min-height: 36px
    //    在 @media (max-width: 640px) 块内，375 基线命中；641–760 区间属现状边界，本批裁决不动 styles.css）
    const cls = /className=["']([^"']*admin-nav-toggle[^"']*)["']/.exec(read(ADMIN_LAYOUT));
    const tokens = cls ? cls[1].split(/\s+/) : [];
    expect(tokens, `${ADMIN_LAYOUT} 的 admin-nav-toggle 必须同时带 btn（它的 ≥36px 命中区由 .btn 提供）`).toContain('btn');
    const btnH = minAtLeast(rules, '.btn', 'min-height', 36, true);
    expect(btnH.ok, `.btn 缺 min-height ≥36（${btnH.seen}）：admin-nav-toggle 的触控高度靠它`).toBe(true);
  });

  it('TC-SWP-05 · coach-sticky 粘性首列：VenueTab 恰 1 处挂类 + styles.css ≤640 块含 sticky 规则（v6.21.0，v6.30.0 页签化随代码走）', () => {
    // e2e ⑮ 在本地观众登录下教练台不渲染，几何断言条件降级——粘性回归（摘类、删规则）在这里红。
    // v6.30.0 A 段：CoachPanel 拆成 DeskTab 与 VenueTab（主场战报表）。
    // v6.37.0：DeskTab 注册名单表弃表改卡 ⇒ 挂类 2 → 1（只剩主场战报表）。
    // P2-2（评审）：按 className 形态计数——文本级 /coach-sticky/g 会把注释里的提及误算进去
    const hits = [DESK_TAB, VENUE_TAB].reduce(
      (n, file) => n + (read(file).match(/className="[^"]*\bcoach-sticky\b/g)?.length ?? 0),
      0,
    );
    expect(hits, `DeskTab + VenueTab 的 coach-sticky 挂类（className 形态）应为恰 1 处（主场战报表；注册名单 v6.37.0 已改卡）：实测 ${hits}`).toBe(1);

    // 规则必须活在某个 (max-width: 640px) 媒体块**内部**（≤640 规则域），且真有 position: sticky。
    // v6.31.0：原写法取 lastIndexOf 再切尾——广告板在文件末尾又加了一个 ≤640 块，尾切法会把 coach-sticky 判成「不在域内」。
    // 改成按花括号配平取出每个 ≤640 块的正文再找持有者：既不受新增块位置影响，也不放过「规则漏到全局（桌面也粘）」的真回归。
    const css = read(STYLES_CSS);
    const blocks = mediaBlocks(css, '(max-width: 640px)');
    expect(blocks.length, 'styles.css 找不到 (max-width: 640px) 媒体块').toBeGreaterThan(0);
    const holder = blocks.find((block) => block.includes('.coach-sticky'));
    expect(holder, 'styles.css 的 ≤640 域内没有 .coach-sticky 规则（粘性首列被删 / 漏到全局？）').toBeTruthy();
    expect(holder!, 'styles.css 的 .coach-sticky 规则缺 position: sticky').toMatch(/\.coach-sticky[^{}]*\{[^}]*position:\s*sticky/s);
  });

  it('判据自检 · 固定宽字面量与表格包裹识别的最小正反例（防扫描器空转）', () => {
    // 固定宽：纯数字（px）与 px/rem 字面量；流式写法不算
    for (const fixed of ['96', '96px', '18rem']) {
      expect(isFixedWidthLiteral(fixed), `${fixed} 应判为固定宽`).toBe(true);
    }
    for (const flow of ['100%', 'min(90px, 100%)', 'min(260px, 86vw)', 'min(9rem, 100%)', 'calc(100% - 12px)', 'auto']) {
      expect(isFixedWidthLiteral(flow), `${flow} 是流式写法，不该判为固定宽`).toBe(false);
    }

    // 表格包裹：包了 → 不命中；裸表 → 命中并点名行号；改名成 table-wrap-broken 不算包裹（子串陷阱）
    const wrapped = ['<div className="table-wrap">', '  <table className="t">', '  </table>', '</div>'].join('\n');
    expect(tablesMissingWrap('x.tsx', wrapped)).toEqual([]);
    expect(hasTableWrap('<div className="table-wrap hidden">')).toBe(true);
    expect(hasTableWrap('<div className="table-wrap-broken">'), '改名成 table-wrap-broken 不算包裹').toBe(false);
    const naked = ['<div className="card">', '  <table className="t">', '  </table>', '</div>'].join('\n');
    const hit = tablesMissingWrap('x.tsx', naked);
    expect(hit.length).toBe(1);
    expect(hit[0]).toContain('x.tsx:2');
  });
});

describe('v6.21.0 编辑面板窄屏静态契约（docs/test-plans/v6.21.0-edit-panel-mobile.md，P1-2 落地）', () => {
  /** 类名独立记号匹配（防 table-wrap-broken 式子串假绿，与 TABLE_WRAP_RE 同口径） */
  const token = (cls: string) => new RegExp(`(?<![\\w-])${cls}(?![\\w-])`);

  it('TC-ENT-03 · 成长补录卡片流：六类名契约 + 窄屏/桌面互斥 + sumbar portal（GrowthEntryPage + styles.css）', () => {
    const src = read(GROWTH_ENTRY);

    // 断点常量与 760 档一致（V2 变异：改成 800 会在 761 档漏卡片流）
    expect(src).toContain("const ENTRY_CARDS_QUERY = '(max-width: 760px)'");
    expect(src).toContain('const narrow = useMediaQuery(ENTRY_CARDS_QUERY);');

    // 互斥分支：narrow ? 卡片流 : 表格流——卡片分支在前、else 接表格
    const cardsAt = src.indexOf('<div className="entry-cards">');
    const elseAt = src.indexOf(') : (', cardsAt);
    const tableAt = src.indexOf('<table className="entry-table">');
    expect(cardsAt, 'GrowthEntryPage 缺卡片流分支 entry-cards').toBeGreaterThan(-1);
    expect(elseAt, '卡片流与表格流之间找不到三元 else').toBeGreaterThan(cardsAt);
    expect(tableAt, 'GrowthEntryPage 缺桌面表格分支 entry-table').toBeGreaterThan(elseAt);

    // 表头「全部保存」只留在桌面（≤760 移入汇总条）；汇总条仅窄屏且 portal 到 body
    // （P1-1：.table-wrap 升格容器后布局包容含块会吃掉面板内 fixed 的视口定位，portal 逃出包容子树）
    expect(src).toContain('{!narrow && (');
    expect(src).toContain('{narrow && (');
    expect(src).toContain('createPortal(');
    expect(src).toContain('document.body');

    // styles.css 规则级：六类名各有规则块（TSX 有类、CSS 没规则 = 死类名）
    const rules = stylesRules();
    for (const cls of ['entry-cards', 'entry-card', 'entry-card-head', 'entry-card-grid', 'entry-card-foot', 'entry-sumbar']) {
      const hit = rules.filter((r) => token(cls).test(r.selector));
      expect(hit.length, `styles.css 找不到 .${cls} 规则块（v6.21.0 卡片流类名契约）`).toBeGreaterThan(0);
    }
    // 汇总条 fixed 是正解（spec §0-2 实测裁决；V3 口径反转：回流内 sticky 才是变异），面板 sticky+100cqw
    // 是 P1-1 的出宽约束修法，容器升格是 100cqw 的前提——三处缺一即红。
    // 按独立选择器取规则（.entry-panel .entry-head 这类后代选择器不计入）；cssRules 的选择器捕获
    // 会带上紧邻的注释文本，先剥注释再比对
    const byExact = (cls: string) =>
      rules.filter((r) => r.selector.split(',').some((s) => s.replace(/\/\*[\s\S]*?\*\//g, '').trim() === `.${cls}`));
    const sumbar = byExact('entry-sumbar')[0];
    expect(sumbar, 'styles.css 缺独立 .entry-sumbar 规则').toBeTruthy();
    expect(sumbar?.body, '.entry-sumbar 应为 position: fixed 常驻视口底').toMatch(/position:\s*fixed/);
    const panel = byExact('entry-panel')[0];
    expect(panel, 'styles.css 缺独立 .entry-panel 规则').toBeTruthy();
    expect(panel?.body, '.entry-panel 应 sticky left:0 + width:100cqw（评审 P1-1 出宽）').toMatch(/position:\s*sticky[\s\S]*left:\s*0[\s\S]*width:\s*100cqw|left:\s*0[\s\S]*position:\s*sticky/);
    const wrap = byExact('table-wrap').find((r) => /container-type/.test(r.body));
    expect(wrap, '.table-wrap 应升格 container-type: inline-size（100cqw 的容器前提）').toBeTruthy();
  });

  it('TC-ENT-09 · 评分 inputMode="decimal"、整数格 inputMode="numeric"（卡片/表格两分支各就位）', () => {
    const src = read(GROWTH_ENTRY);
    // 卡片流与表格流两分支语义逐条一致：评分 1 处 decimal、夺回球权+扑救各 1 处 numeric（每分支）
    const decimal = src.match(/inputMode="decimal"/g)?.length ?? 0;
    const numeric = src.match(/inputMode="numeric"/g)?.length ?? 0;
    expect(decimal, `inputMode="decimal" 实测 ${decimal} 处（应 2：卡片流+表格流各 1）`).toBe(2);
    expect(numeric, `inputMode="numeric" 实测 ${numeric} 处（应 4：两分支 × 夺回球权/扑救）`).toBe(4);
  });

  it('TC-REG-02 · 卡片状态枚举：已录/停赛/校验/只读/脏行/行保存禁用（P0 净增，卡片分支内）', () => {
    const src = read(GROWTH_ENTRY);
    const cardsAt = src.indexOf('<div className="entry-cards">');
    const tableAt = src.indexOf('<table className="entry-table">');
    expect(cardsAt).toBeGreaterThan(-1);
    expect(tableAt).toBeGreaterThan(cardsAt);
    const branch = src.slice(cardsAt, tableAt); // 卡片分支源码（互斥断言由 TC-ENT-03 兜住）

    // 已录格：来源徽标（同锚去重，无纠正通道如实标注）
    expect(branch, '卡片缺「已录」来源徽标').toContain('badge gray">已录 · ');
    // 停赛：整卡置灰标红类 + 一行说明（v6.45.0 起训练营不再锁行，改按场次记）
    expect(branch, '卡片缺 row-suspended 置灰类').toContain('row-suspended');
    expect(branch, '卡片缺「本场停赛」标注').toContain('suspendedText(r.suspended)');
    // 训练营：仅徽标（不再禁用输入）
    expect(branch, '卡片缺「训练营」徽标').toContain('badge gray">训练营<');
    // 校验问题：徽标 + invalid 类（评分 7-10 闸）
    expect(branch, '卡片缺「校验问题」徽标').toContain('校验问题');
    expect(branch, '卡片缺 invalid 校验类').toContain("' invalid' : ''");
    // 已录格锁定：只读数值格
    expect(branch, '卡片缺 readOnly 锁定格（entry-num）').toContain('readOnly tabIndex={-1}');
    // 脏行：dirty 描边类 + 行保存禁用条件与桌面一致（ro/保存中/无脏行/有校验问题）
    expect(branch, '卡片缺 dirty 脏行类').toContain("' dirty' : ''");
    expect(branch, '卡片行保存禁用条件与桌面表格不一致').toContain('disabled={ro || saving !== null || !dirtyRow || issues.length > 0}');
  });

  it('TC-BRD-02 · 品牌卡片流契约：类名 + 对等元信息行（P2-4）+ 死规则不回归（P2-3）', () => {
    const src = read(BRANDS_PAGE);
    expect(src).toContain("const NARROW_QUERY = '(max-width: 760px)'");
    expect(src).toContain('className="brand-cards"');
    expect(src).toContain('className="brand-card"');
    expect(src).toContain('className="brand-card-grid"');
    expect(src).toContain('className="brand-new-form"');

    // P2-4：窄屏卡与桌面「来源/状态/生效冠名」三列对等（判定式与桌面 td 同式）
    expect(src, '品牌卡缺 brand-card-meta 元信息行').toContain('className="brand-card-meta"');
    expect(src, '品牌卡缺「来源」判定式（与桌面 td 同口径）').toContain("row.source === 'custom' ? '自定义' : '种子'");
    expect(src, '品牌卡缺「状态」判定式（与桌面 td 同口径）').toContain("row.status === 'adopted' ? '在池' : '已弃用'");
    expect(src, '品牌卡缺「生效冠名」字段').toContain('row.active_contracts');

    // 互斥：窄屏卡片流在前、桌面表格流在后
    const cardsAt = src.indexOf('className="brand-cards"');
    const tableAt = src.indexOf('<div className="table-wrap">');
    expect(cardsAt).toBeGreaterThan(-1);
    expect(tableAt).toBeGreaterThan(cardsAt);

    // styles.css：卡片流规则齐 + 死规则（P2-3 已删）不再回来
    const rules = stylesRules();
    for (const cls of ['brand-cards', 'brand-card', 'brand-card-grid', 'brand-new-form', 'brand-card-meta']) {
      const hit = rules.filter((r) => token(cls).test(r.selector));
      expect(hit.length, `styles.css 找不到 .${cls} 规则块（v6.21.0 品牌卡类名契约）`).toBeGreaterThan(0);
    }
    const css = read(STYLES_CSS);
    expect(css, '.brand-card-head 是死规则（TSX 用 <b>，P2-3 已删），不许回来').not.toMatch(token('brand-card-head'));
    expect(css, '.brand-card-foot 是死规则（TSX 用 .btn-row，P2-3 已删），不许回来').not.toMatch(token('brand-card-foot'));
  });

  it('TC-IMP-03 · imports 表单 ≤760 重排：.admin-section label.field 单列全宽 + .seg 折行（styles.css）', () => {
    // 规则活在最后一个 ≤760 媒体块（③ imports 块）；面里对得上——ImportsPage 真在用这些类
    const src = read(IMPORTS_PAGE);
    expect((src.match(/className="field"/g) ?? []).length, 'ImportsPage 的 label.field 面变少了，CSS 块前提失效').toBeGreaterThanOrEqual(5);
    expect(src, 'ImportsPage 缺 admin-section 段（.admin-section label.field 前提失效）').toContain('card admin-section');

    const css = read(STYLES_CSS);
    // 按块头注释锚定（v6.22.0 后文件尾部又追加了新的 ≤760 块，lastIndexOf 会锚错块）
    const anchor = css.indexOf('/* ---- ③ 导入页表单重排（v6.21.0）');
    expect(anchor, 'styles.css 找不到 ③ imports 块头注释——块被改名/挪动，锚点需同步').toBeGreaterThan(-1);
    // P2-3：tail 切到本块为止（原来切到 EOF，规则被挪进后面的其他媒体块时仍然绿）
    const start = css.indexOf('@media', anchor);
    const next = css.indexOf('@media', start + 1);
    const block = css.slice(start, next === -1 ? undefined : next);
    expect(block, '≤760 块缺 .admin-section label.field 单列全宽规则').toMatch(/\.admin-section label\.field\s*\{[^}]*width:\s*100%/);
    expect(block, '≤760 块缺 .admin-section label.field .seg 折行规则').toMatch(/\.admin-section label\.field \.seg\s*\{[^}]*flex-wrap:\s*wrap/);
  });
});

describe('v6.22.0 公开阅读窄屏静态契约（docs/test-plans/v6.22.0-public-reading-mobile.md，spec §4）', () => {
  /** 类名独立记号匹配（防 table-sticky-2-broken 式子串假绿，与上方 token 同口径） */
  const token = (cls: string) => new RegExp(`(?<![\\w-])${cls}(?![\\w-])`);
  const rules = () => stylesRules();

  it('公开阅读 · 球员页事件卡契约（TC-PLR）：断点字面 + 卡片/表格互斥 + 类名规则在 CSS + transfer-table nowrap 保留', () => {
    const src = read(PLAYER_PAGE);
    // 断点常量字面（V2 同款变异：改 800 会在 761 档漏卡片流）
    expect(src).toContain("const PLAYER_CARDS_QUERY = '(max-width: 760px)'");
    // 互斥分支：narrow ? 事件卡 : .transfer-table 表格（卡片在前、else 接表格；转会页签）
    const cardsAt = src.indexOf('<div className="event-cards">');
    const elseAt = src.indexOf(') : (', cardsAt);
    const tableAt = src.indexOf('transfer-table', elseAt);
    expect(cardsAt, 'Player.tsx 缺事件卡分支 event-cards').toBeGreaterThan(-1);
    expect(elseAt, '事件卡与表格之间找不到三元 else').toBeGreaterThan(cardsAt);
    expect(tableAt, 'Player.tsx 桌面分支缺 .transfer-table 表格').toBeGreaterThan(elseAt);
    expect(tableAt - elseAt, 'else 与 transfer-table 距离过远——互斥断言可能匹配到别的三元').toBeLessThan(2000);

    // styles.css 规则级：五类名各有规则块（TSX 有类、CSS 没规则 = 死类名）
    for (const cls of ['event-cards', 'event-card', 'event-card-head', 'event-card-grid', 'event-card-foot']) {
      const hit = rules().filter((r) => token(cls).test(r.selector));
      expect(hit.length, `styles.css 找不到 .${cls} 规则块（v6.22.0 事件卡类名契约）`).toBeGreaterThan(0);
    }
    // 桌面 1280 零变化的锚：.transfer-table 的 nowrap 规则不许被顺手删掉
    const nowrap = rules().filter((r) => r.selector.includes('transfer-table') && /white-space:\s*nowrap/.test(r.body));
    expect(nowrap.length, '.transfer-table 的 nowrap 规则缺失（桌面表格分支被改）').toBeGreaterThan(0);
  });

  it('公开阅读 · table-sticky-2 两表挂类 + ≤760 粘性规则 + coach-sticky 原块仍在（TC-STK）', () => {
    // 两张参考型宽表各恰好挂一次（转会记录表 transfer-table 不在本闸门内，恒不挂该类）
    // v6.37.0：SquadTab 阵容名单表弃表改卡退出本闸（弃表断言挪进下方 v6.37.0 用例）
    for (const [file, name] of [
      [MARKET_INTEL, 'MarketIntelPage'],
      [MARKET_OVERLAY, 'MarketListingOverlay'],
    ] as const) {
      const hits = read(file).match(/className="table-sticky-2"/g)?.length ?? 0;
      expect(hits, `${name} 应恰好挂一处 className="table-sticky-2"，实挂 ${hits}`).toBe(1);
    }
    // ≤760 块：sticky 规则 + 列宽变量定义
    const stky = rules().filter((r) => token('table-sticky-2').test(r.selector) && /position:\s*sticky/.test(r.body));
    expect(stky.length, 'styles.css 缺 .table-sticky-2 的 position:sticky 规则（≤760 块）').toBeGreaterThan(0);
    const varDef = rules().filter((r) => token('table-sticky-2').test(r.selector) && /--stky-c1/.test(r.body));
    expect(varDef.length, 'styles.css 缺 .table-sticky-2 的 --stky-c1 列宽变量定义').toBeGreaterThan(0);
    // coach-sticky（≤640，v6.21.0）原块不动：粘性规则仍在（TC-SWP-05 的同类断言再兜一层）
    const coach = rules().filter((r) => token('coach-sticky').test(r.selector) && /position:\s*sticky/.test(r.body));
    expect(coach.length, 'styles.css 缺 .coach-sticky 的 position:sticky 规则（≤640 原块被动了）').toBeGreaterThan(0);
  });

  it('v6.37.0 · 球队页两表弃表改卡：SquadTab/DeskTab 名单区无 <table>，旧粘性覆盖（:has 认表选择器）不得残留', () => {
    // 阵容名单（SquadTab）与注册名单（DeskTab）弃表改「位置四组容器 + 行解剖卡」（card-parts.tsx）。
    // v6.30.0 C 段为这两张表写的粘性列位覆盖（:has(td.marker-cell) / :has(td:nth-child(1) .seg)
    // 两族认表选择器）随表删除——卡片化后这些选择器永远匹配不到，残留即死 CSS。
    // 死选择器锁：若将来重新引入同构表格，此红提醒同步重审粘性规则，而不是悄悄复活死覆盖。
    const squadSrc = read(SQUAD_TAB);
    const deskSrc = read(DESK_TAB);
    expect(squadSrc, 'SquadTab 不应再渲染 <table>（v6.37.0 已弃表改卡）').not.toMatch(/<table[\s>]/);
    expect(squadSrc, 'SquadTab 不应再挂 table-sticky-2 / coach-sticky 类').not.toMatch(/className="[^"]*(table-sticky-2|coach-sticky)/);
    expect(deskSrc, 'DeskTab 注册名单区不应再渲染名单 <table>（只剩事件表的 1 处，已由 TABLES_BY_FILE_MIN 点名）').not.toMatch(/table-sticky-2|coach-sticky/);

    const css = read(STYLES_CSS);
    // 死选择器锁（按选择器判定，注释里的历史提及不误伤）：卡片化后这两族 :has 认表选择器永远匹配不到。
    // 若将来重新引入同构表格，此红提醒同步重审粘性规则，而不是悄悄复活死覆盖。
    const deadSelectors = rules().filter(
      (r) =>
        /:has\(/.test(r.selector) && (/marker-cell/.test(r.selector) || /nth-child\(1\) \.seg/.test(r.selector)),
    );
    expect(deadSelectors.map((r) => r.selector), 'styles.css 残留已删表格的 :has 认表选择器（死 CSS）').toEqual([]);
    expect(css, 'styles.css 残留 --coach-sticky-c1 的 10.5em 覆盖（只服务已删的注册名单表）').not.toMatch(
      /--coach-sticky-c1:\s*10\.5em/,
    );
    // table-sticky-2 家族不得再钉第 4 列（原阵容姓名列的冻结点随表删除；现役两表都只钉前两列）
    const col4Sticky = rules().filter(
      (r) => token('table-sticky-2').test(r.selector) && /nth-child\(4\)/.test(r.selector) && /position:\s*sticky/.test(r.body),
    );
    expect(col4Sticky.length, 'table-sticky-2 家族残留第 4 列粘性规则（原阵容姓名列冻结点，表已删）').toBe(0);
  });

  it('公开阅读 · TopBar 渐隐提档 ≤1024：mask 规则整体挪入 1024 块（TC-TOP）', () => {
    // 横滑容器（.nav-links overflow-x:auto + contain:inline-size）是全局基础规则，无需提档；
    // 提档的只有「还有页签没露出来」的渐隐 mask（原 ≤640 块）。
    const css = read(STYLES_CSS);
    const i1024 = css.indexOf('(max-width: 1024px)');
    expect(i1024, 'styles.css 缺 (max-width: 1024px) 块（渐隐提档）').toBeGreaterThan(-1);
    const after = css.slice(i1024 + '(max-width: 1024px)'.length);
    const nextMedia = after.indexOf('@media');
    const block = nextMedia === -1 ? after : after.slice(0, nextMedia);
    expect(block, '≤1024 块缺 .nav-links.can-left 渐隐 mask 规则').toMatch(/\.nav-links\.can-left/);
    // 计划 TC-TOP-01 字面还要求「可横滑」：横滑能力（.nav-links overflow-x:auto + min-width:0）
    // 是全局基础规则，无人钉住时删掉它 mask 无从谈起、全套仍绿（评审 P3 补齐）
    const ovx = declarations(rules(), 'nav-links', 'overflow-x');
    expect(ovx.some((d) => d.value === 'auto'), `.nav-links 应有全局 overflow-x:auto（横滑容器能力），实见 ${JSON.stringify(ovx)}`).toBe(true);
    const minw = declarations(rules(), 'nav-links', 'min-width');
    expect(minw.some((d) => d.value === '0' || d.value === '0px'), `.nav-links 应有 min-width:0（允许收缩进顶栏），实见 ${JSON.stringify(minw)}`).toBe(true);
    // 挪走而非复制：.nav-links.can-left 的每一处出现都落在 1024 块内（两块规则漂移比缺失更难查）
    const idxs = [...css.matchAll(/\.nav-links\.can-left/g)].map((m) => m.index ?? 0);
    expect(idxs.length, 'styles.css 找不到 .nav-links.can-left 渐隐规则').toBeGreaterThan(0);
    for (const i of idxs) {
      expect(i, `.nav-links.can-left 出现在 ≤1024 块之外（index=${i} < ${i1024}）——渐隐应整体提档而非复制`).toBeGreaterThanOrEqual(i1024);
    }
  });

  it('公开阅读 · toast 不再吃点击：pointer-events 让位（TC-TST，spec ⑤）', () => {
    const decls = declarations(rules(), 'toast', 'pointer-events');
    expect(
      decls.some((d) => d.value === 'none'),
      `.toast 应 pointer-events: none（z-index 100 盖住 fixed 汇总条时点击要穿透），实见 ${JSON.stringify(decls)}`,
    ).toBe(true);
  });

  it('公开阅读 · 球员页双翼单列断点 1050：.player-wings 单列规则在场（TC-PLR，v6.56.0 替代旧 dossier 900 档）', () => {
    const css = read(STYLES_CSS);
    // v6.56.0 全页重排：旧 .dossier 双栏与它的 900 单列档退役，单列塌缩改由 .player-wings 的 1050 断点承担。
    // 块体 = 首个 @media 起到下一个 @media（与下方②③④同一手法）。
    const at = css.indexOf('@media (max-width: 1050px)');
    expect(at, 'styles.css 找不到 (max-width: 1050px) 块——双翼临界断点被删/改').toBeGreaterThan(-1);
    const after = css.slice(at + '@media (max-width: 1050px)'.length);
    const next = after.indexOf('@media');
    const block = next === -1 ? after : after.slice(0, next);
    expect(block, '≤1050 块缺 .player-wings 单列 grid 规则').toMatch(/\.player-wings\s*\{[^}]*grid-template-columns:\s*1fr/);
    // 旧档必须退役：全文不得再出现任何 .dossier 布局规则（双份单列规则会让 900–1050 区间行为不明）
    expect(css, 'styles.css 仍有旧 .dossier 布局规则（v6.56.0 应退役）').not.toMatch(/\.dossier\s*\{[^}]*grid-template-columns/);
  });

  it('公开阅读 · 媒体块归属（P1-1/P2-1）：② 页签横滑 / ③ 事件卡 / ④ sticky-2 规则必须钉在各自的 ≤760 块内', () => {
    // V4 类变异（把规则从 ≤760 挪进 ≤640 等别的块）对 375 几何断言免疫（641–760 区间「DOM 有、
    // 样式不在」仍全绿）、对全局规则扫描也免疫（只查「存在」不查「在哪个块」）。锚 = v6.22.0 段头
    // 注释（styles.css 尾部新块全部带「---- 」注释头）；块体 = 首个 @media 起到下一个 @media。
    const css = read(STYLES_CSS);
    const blockOf = (header: string, label: string) => {
      const at = css.indexOf(header);
      expect(at, `styles.css 找不到 ${label} 块头注释「${header}」——块被改名/挪动，锚点需同步`).toBeGreaterThan(-1);
      const start = css.indexOf('@media', at);
      expect(start, `${label} 块头注释后找不到 @media`).toBeGreaterThan(at);
      const next = css.indexOf('@media', start + 1);
      return css.slice(start, next === -1 ? undefined : next);
    };
    // ② 页签横滑：overflow-x:auto + flex-wrap:nowrap——删任一条页签会折行，375 文档溢出断言察觉不到
    const b2 = blockOf('/* ---- ② 卷宗页签横滑（v6.22.0）', '②');
    expect(b2, '② ≤760 块缺 .dossier-tabs overflow-x:auto（页签横滑规则被挪块/删除）').toMatch(/\.dossier-tabs\s*\{[^}]*overflow-x:\s*auto/);
    expect(b2, '② ≤760 块缺 .dossier-tabs flex-wrap:nowrap（页签横滑规则被挪块/删除）').toMatch(/\.dossier-tabs\s*\{[^}]*flex-wrap:\s*nowrap/);
    // ③ 事件卡：五类名规则都必须落在 ③ 块内
    const b3 = blockOf('/* ---- ③ 事件卡片流（v6.22.0）', '③');
    for (const cls of ['event-cards', 'event-card', 'event-card-head', 'event-card-grid', 'event-card-foot']) {
      expect(b3, `③ ≤760 块内找不到 .${cls} 规则（媒体块归属被挪走）`).toMatch(token(cls));
    }
    // ④ sticky-2：粘性规则 + 列宽变量都必须落在 ④ 块内
    const b4 = blockOf('/* ---- ④ 参考型宽表粘前两列（v6.22.0）', '④');
    expect(b4, '④ ≤760 块内找不到 table-sticky-2 粘性规则（媒体块归属被挪走）').toMatch(/table\.table-sticky-2 th:nth-child\(1\)[^}]*position:\s*sticky/);
    expect(b4, '④ ≤760 块内找不到 --stky-c1 列宽变量（媒体块归属被挪走）').toContain('--stky-c1');
  });
});

describe('v6.23.0 转会中心导航静态契约（docs/test-plans/v6.23.0-transfer-hub.md）', () => {
  // 为什么还要静态扫描：TC-LNK-01 / 变异 V5、V8 的靶子是「链接指向」——指向错了页面照样渲染、
  // e2e 的结构断言全绿（只有点进去才红），而 /offers?box=in 这种旧写法在 SideOps 的教练分支里
  // 本地夹具根本渲染不出来。所以用全树文本扫描兜「下批重构又写回旧路由」。
  const APP = `${WEB_SRC}/App.tsx`;
  const TOPBAR = `${WEB_SRC}/components/TopBar.tsx`;
  const SHARED = `${WEB_SRC}/pages/market/shared.tsx`;
  const SIDE_OPS = `${WEB_SRC}/pages/player/SideOps.tsx`;
  const DESK = `${WEB_SRC}/pages/market/desk/MarketDeskPage.tsx`;

  it('旧链接零残留：web/src 全树没有 to="/offers"、to="/negotiations"、to="/market/mine"（TC-LNK-01）', () => {
    const offenders: string[] = [];
    for (const file of TSX_FILES) {
      const src = read(file);
      // 只认 Link/NavLink 的 to= 字面量：App.tsx 的 <Route path="/offers"> 是换址入口必须留着，
      // 而「旧页退役」这类注释里出现 /market/mine 不算残留（与 v6.21 P2-2 同口径：按形态计数，不数裸文本）
      if (/to="\/offers["?]/.test(src) || /to="\/negotiations["?]/.test(src) || /to="\/market\/mine["?]/.test(src)) offenders.push(file);
    }
    expect(offenders, `旧路由残留（应指向 /market/desk）：${offenders.join('、')}`).toEqual([]);
    // 三处入口各自的正确落点（V8：SideOps 忘了改就红）
    expect(read(SIDE_OPS), 'SideOps 的「我收到的报价」应指向转会台报价区').toContain('to="/market/desk?tab=offers&box=in"');
    expect(read(SHARED), 'MarketNav 的「我的转会台」应指向 /market/desk').toContain('to="/market/desk"');
  });

  it('导航收敛：TopBar 单入口「转会中心」、MarketNav 六项（V3/V5 红点，v6.31.0 加广告板）', () => {
    const top = read(TOPBAR);
    expect(top, 'TopBar 缺「转会中心」入口').toContain('转会中心');
    expect(top, 'TopBar 仍留着「转会报价」旧入口').not.toContain('转会报价');
    expect(top, 'TopBar 仍留着「签约谈判」旧入口').not.toContain('签约谈判');

    const nav = read(SHARED);
    // v6.73.0 期 B（owner Q9 A）：我的转会台挪到第 2 位，紧跟「在售市场」；
    // 广告板自 v6.31.0 起顺延为第 3 位——与 e2e ⑤c 的 href 清单同源
    const labels = ['在售市场', '我的转会台', '广告板', '海捞', '激活', '市场情报'];
    let prev = -1;
    for (const label of labels) {
      const at = nav.indexOf(label);
      expect(at, `MarketNav 找不到「${label}」`).toBeGreaterThan(-1);
      expect(at, `MarketNav「${label}」顺序不对（应排在上一项之后）`).toBeGreaterThan(prev);
      prev = at;
    }
    for (const href of ['to="/market"', 'to="/market/board"', 'to="/market/free"', 'to="/market/activation"', 'to="/market/desk"', 'to="/market/intel"']) {
      expect(nav, `MarketNav 缺 ${href} 入口`).toContain(href);
    }
    // v6.73.0 期 B：待办数字与顶栏/桌内同源（0 不渲染由组件条件保证）
    expect(nav, 'MarketNav 缺待办数字 .seg-count').toContain('seg-count');
  });

  it('换址入口保留 box 映射 + 转会台默认落在谈判区（V1 红点）', () => {
    const app = read(APP);
    expect(app, '/offers 换址应按 in/out 归一 box').toContain("params.get('box') === 'out' ? 'out' : 'in'");
    expect(app, '/offers 换址应带上 tab=offers 与 box').toContain('/market/desk?tab=offers&box=${box}');
    expect(app, '/negotiations 换址应带上 tab=nego').toContain('to="/market/desk?tab=nego"');
    expect(app, '换址要用 replace（旧路由不留历史栈）').toMatch(/<Navigate\s+replace/);
    expect(app, 'App.tsx 不应再挂 /market/mine 路由').not.toContain('path="/market/mine"');

    const desk = read(DESK);
    expect(desk, '?tab 只认 nego|offers|bids（mine 是 bids 的 alias）').toContain(
      "tabRaw === 'offers' || tabRaw === 'bids' || tabRaw === 'mine'",
    );
    expect(desk, 'v6.73.0 期 B：缺省无 player 时仍落 nego').toContain(": 'nego'");
    expect(desk, 'v6.73.0 期 B：只有 player 没有 tab 时默认落 bids').toContain('focusPlayerId !== null');
    // v6.32.0 页签化：流水线说明条精简一行徽标链（机制句唯一讲解点在报价区块 hint，页面不得再重复）；
    // 待办速览条退役（计数进页签），三区块条件挂载（照球队中心 dossier-tabs 模式）
    expect(desk, '转会台缺流水线说明条').toContain('aria-label="转会流水线"');
    expect(desk, '流水线一行缺徽标链（管理组审核段）').toContain('管理组审核');
    expect(desk, '流水线说明条又把机制句抄回来了（唯一讲解点在报价区块 hint）').not.toContain('报价被接受 ≠ 成交');
    expect(desk, '待办速览条应已退役（计数进页签）').not.toContain('待办速览');
    expect(desk, '页签条未用 dossier-tabs（应照球队中心模式）').toContain('seg dossier-tabs');
    // 三个锚 id 分别住在三区组件里，desk 页按页签条件挂载（JSX 里仍按 谈判 → 报价 → 出价 排布）
    for (const [file, id] of [
      ['web/src/pages/market/desk/NegotiationsSection.tsx', 'desk-nego'],
      ['web/src/pages/market/desk/OffersSection.tsx', 'desk-offers'],
      ['web/src/pages/market/desk/ListingsBidsSection.tsx', 'desk-bids'],
    ] as const) {
      expect(read(file), `${file} 缺区块锚 id="${id}"`).toContain(`id="${id}"`);
    }
    const order = ['<NegotiationsSection', '<OffersSection', '<ListingsBidsSection'].map((tag) => desk.indexOf(tag));
    expect(order.every((i) => i > -1), '转会台缺区块组件渲染').toBe(true);
    expect(order, '页签排布顺序应为 签约谈判 → 报价 → 我的出价').toEqual([...order].sort((a, b) => a - b));
    // v6.32.0 IA 裁决：已落定谈判表删除（历史归球队中心转会页签队史）
    expect(read(`${WEB_SRC}/pages/market/desk/NegotiationsSection.tsx`), '「已落定的谈判」表应已删除').not.toContain('已落定的谈判');
    expect(read(`${WEB_SRC}/pages/market/desk/OffersSection.tsx`), '报价区块应承接「报价被接受 ≠ 成交」机制讲解').toContain('报价被接受 ≠ 成交');
  });

  it('激活拆成独立页：/market/activation 路由 + 首价入口；海捞页只剩查询（TC-C03）', () => {
    const app = read(APP);
    expect(app, 'App.tsx 缺 /market/activation 路由').toContain('path="/market/activation"');

    const activation = read(`${WEB_SRC}/pages/market/MarketActivationPage.tsx`);
    expect(activation, '激活页缺激活端点调用').toContain('/api/market/activations');
    expect(activation, '激活页缺「落激活首价」入口（activation-first）').toContain('mode="activation-first"');

    const free = read(`${WEB_SRC}/pages/market/MarketFreePage.tsx`);
    expect(free, '海捞页仍留着激活逻辑（应只剩海捞查询）').not.toContain('/api/market/activations');
    expect(free, '海捞页缺海捞查询区').toContain('SeaLookupSection');
  });
});

// v6.39.0 消费中心过宽修复（用户令 2026-10-06）的静态锁：声明必须落在 styles.css 类上，
// 运行时几何（375 零溢出 / 页签可横滑）由 e2e ⑱ 的 375 段验。
describe('v6.39.0 消费中心窄屏静态锁（消费中心过宽修复）', () => {
  it('TC-SHOP-01 · 两栏 min-width:0 落在 .shop-main/.shop-side（不在内联 style）', () => {
    const rules = stylesRules();
    for (const cls of ['.shop-main', '.shop-side']) {
      const mw = declarations(rules, cls, 'min-width', true);
      expect(mw.length, `${cls} 缺 min-width 声明（窄屏两栏会被子设施行/工单内容顶宽）`).toBeGreaterThan(0);
      expect(mw.every((d) => d.value === '0'), `${cls} 的 min-width 应为 0，实见 ${JSON.stringify(mw)}`).toBe(true);
    }
    const page = read('web/src/pages/shop/ShopPage.tsx');
    expect(page, '消费中心左主栏应挂 .shop-main').toContain('className="shop-main"');
    expect(page, '消费中心右栏应挂 .shop-side').toContain('className="shop-side"');
    expect(page, '两栏不应回退成内联 minWidth（TC-SWP-02 禁令）').not.toContain('minWidth: 0');
  });

  it('TC-SHOP-02 · 窄屏页签横滑 + 子设施行可换行', () => {
    const rules = stylesRules();
    const ovx = declarations(rules, '.seg', 'overflow-x');
    expect(
      ovx.some((d) => d.value === 'auto'),
      `.seg 缺 overflow-x:auto（窄屏页签条比视口宽时会被裁掉且滑不动），实见 ${JSON.stringify(ovx)}`,
    ).toBe(true);
    const venue = read('web/src/pages/shop/venueCards.tsx');
    expect(venue, '子设施行应挂 .facility-row（v6.59.0 起换行规则在样式表）').toContain('className="facility-row"');
    const wrap = declarations(rules, '.facility-row', 'flex-wrap');
    expect(
      wrap.some((d) => d.value === 'wrap'),
      `.facility-row 缺 flex-wrap:wrap（子设施行窄屏会被顶宽溢出），实见 ${JSON.stringify(wrap)}`,
    ).toBe(true);
  });
});

// v6.39.1 桌面宽卡回归（用户报 2026-10-08：桌面球队页每行渲染成窄卡）的静态锁。
// 根因：v6.37.1 把基类 .sqc-m 由 flex 改 grid（窄屏网格），但 .sqc-card.wide .sqc-m 覆盖块
// 从来没写过 display——原先靠基类的 flex 被改掉后，桌面值区回退成 repeat(3, 48px) 定宽三列，
// 13 个指标折多行。此类回归只在真浏览器几何里可见，所以 e2e ⑨ 桌面分支量 computed display +
// 值格同行（顶差 ≤3px）；这里再钉文本级：wide 块必须显式声明 display:flex，且基类仍是 grid
// （两边任一被改走都要有人来看一眼——若将来基类改回 flex，这条会提示同步更新）。
describe('v6.39.2 桌面宽卡静态锁（列头与值区同款等宽轨网格 + 逐列对齐的几何账）', () => {
  it('TC-WIDE-01 · 列头 .sqc-glegend 与值区 .sqc-card.wide .sqc-m 的轨模板逐字相同（同 minmax/同 gap）', () => {
    const rules = stylesRules();
    const legendCols = declarations(rules, '.sqc-glegend', 'grid-template-columns');
    const wideCols = declarations(rules, '.sqc-card.wide .sqc-m', 'grid-template-columns');
    const want = 'repeat(auto-fit, minmax(var(--sqc-wmin, 58px), 1fr))';
    expect(
      legendCols.some((d) => d.value === want),
      `列头 .sqc-glegend 的 grid-template-columns 应为 ${want}（v6.39.2 起列头是网格，不再是 join(' ') 标签串），实见 ${JSON.stringify(legendCols)}`,
    ).toBe(true);
    expect(
      wideCols.some((d) => d.value === want),
      `值区 .sqc-card.wide .sqc-m 的 grid-template-columns 应与列头逐字相同，实见 ${JSON.stringify(wideCols)}`,
    ).toBe(true);
    for (const sel of ['.sqc-glegend', '.sqc-card.wide .sqc-m']) {
      const display = declarations(rules, sel, 'display');
      expect(display.some((d) => d.value === 'grid'), `${sel} 缺 display:grid，实见 ${JSON.stringify(display)}`).toBe(true);
      const gap = declarations(rules, sel, 'gap');
      expect(gap.some((d) => d.value === '4px var(--sqc-wgap, 6px)'), `${sel} 的 gap 应与对方一致（4px var(--sqc-wgap, 6px)），实见 ${JSON.stringify(gap)}`).toBe(true);
    }
    const base = declarations(rules, '.sqc-m', 'display', true);
    expect(
      base.some((d) => d.value === 'grid'),
      `.sqc-m 基类应仍是 grid（窄屏 --sqc-mcols × --sqc-cw 网格）；若基类改回 flex，请同步改本条与 e2e ⑨ 桌面断言，实见 ${JSON.stringify(base)}`,
    ).toBe(true);
  });

  it('TC-WIDE-02 · 列头左右边界对齐值区的几何账（身份列定宽 + 列距 + 组头 11/14 padding）', () => {
    const rules = stylesRules();
    // 组头内容盒 = 行卡内容盒（行卡 padding 14/14 无边框；组头有 3px 色条 ⇒ 左 11 + 3 = 14、右 14），
    // 标题列定宽 = 身份列宽、组头 gap = 列距 ⇒ 列头网格与值区网格同起点同宽（e2e ⑨ 量轨右缘差 ≤2px）。
    const headPad = declarations(rules, '.sqc-group.wide .sqc-ghead', 'padding');
    expect(
      headPad.some((d) => d.value === '8px 14px 8px 11px'),
      `组头 padding 应为 8px 14px 8px 11px（11 + 3px 色条 = 14 = 行卡左内边距），实见 ${JSON.stringify(headPad)}`,
    ).toBe(true);
    const headGap = declarations(rules, '.sqc-group.wide .sqc-ghead', 'gap');
    expect(
      headGap.some((d) => d.value === 'var(--sqc-cgap)'),
      `组头 gap 应取 --sqc-cgap（标题列→列头网格 = 身份列→值区），实见 ${JSON.stringify(headGap)}`,
    ).toBe(true);
    const titleW = declarations(rules, '.sqc-group.wide .sqc-ghead .sqc-gtitle', 'width');
    const idW = declarations(rules, '.sqc-card.wide .sqc-id', 'width');
    for (const [sel, got] of [['.sqc-group.wide .sqc-ghead .sqc-gtitle', titleW], ['.sqc-card.wide .sqc-id', idW]] as const) {
      expect(
        got.some((d) => d.value === 'var(--sqc-idw)'),
        `${sel} 应取 var(--sqc-idw)（标题列与身份列同宽，列头网格才对得上值区），实见 ${JSON.stringify(got)}`,
      ).toBe(true);
    }
    const tokens = declarations(rules, '.sqc-group.wide', '--sqc-idw');
    expect(tokens.length, 'token --sqc-idw 应在 .sqc-group.wide 上有唯一定义').toBe(1);
    expect(
      parseFloat(tokens[0]!.value) >= 200,
      `--sqc-idw=${tokens[0]!.value}：用户报「名字列宽度太低」，v6.39.2 起应 ≥200px`,
    ).toBe(true);
    const cgap = declarations(rules, '.sqc-group.wide', '--sqc-cgap');
    expect(cgap.length, 'token --sqc-cgap 应在 .sqc-group.wide 上有唯一定义').toBe(1);
    expect(
      parseFloat(cgap[0]!.value) >= 20,
      `--sqc-cgap=${cgap[0]!.value}：用户报「与后面数据距离太近」，v6.39.2 起应 ≥20px`,
    ).toBe(true);
  });

  it('TC-WIDE-03 · 注册名单行尾分配列定宽 + 列头右侧让出同宽（否则列头比值区宽一截）', () => {
    const rules = stylesRules();
    const assignW = declarations(rules, '.sqc-card.wide.has-assign .sqc-assign', 'width');
    expect(
      assignW.some((d) => d.value === 'var(--sqc-assignw)'),
      `宽卡分配列应定宽 var(--sqc-assignw)（按钮文案变宽窄会把值区挤歪），实见 ${JSON.stringify(assignW)}`,
    ).toBe(true);
    const headPadR = declarations(rules, '.sqc-group.wide .sqc-ghead.has-assign', 'padding-right');
    expect(
      headPadR.some((d) => d.value === 'calc(14px + var(--sqc-assignw) + var(--sqc-cgap))'),
      `带分配列的组头右侧应让出「分配列 + 列距」，实见 ${JSON.stringify(headPadR)}`,
    ).toBe(true);
    // 两处使用点（SquadTab 阵容 / DeskTab 注册名单）都要把 wide 接到卡上，否则桌面落到窄卡分支；
    // 只有 DeskTab 有分配列 ⇒ 它的 CardGroup 必须传 assign（列头才知道要右侧让位）
    const squad = read(SQUAD_TAB);
    const desk = read(DESK_TAB);
    expect(squad, 'SquadTab 应把 wide 传给分组/卡片').toContain('wide=');
    expect(desk, 'DeskTab 应把 wide 传给分组/卡片').toContain('wide=');
    const deskGroup = desk.slice(desk.indexOf('<CardGroup'), desk.indexOf('</CardGroup>'));
    // v6.67.0 D1：名单由合同推导，注册台不再有「分配 ▾」列 —— 两个名单页签都不传 assign
    expect(deskGroup, 'DeskTab 的 CardGroup 不该再传 assign（分配列已随手动名单一起退役）').not.toContain('assign');
    const squadGroup = squad.slice(squad.indexOf('<CardGroup'), squad.indexOf('</CardGroup>'));
    expect(squadGroup, 'SquadTab 的 CardGroup 不该传 assign（阵容行没有分配列）').not.toContain('assign');
  });

  it('TC-WIDE-04 · 注册台桌面列集 = DESKTOP_CELLS_DESK 11 列，阵容仍全列 13 列（v6.39.2 用户裁决）', () => {
    // 注册台行尾恒有分配列，13 列在 1280 视口放不下会折两行 ⇒ 用户裁决舍「初始CA」「成长空间」保单行；
    // 阵容页签没有分配列，仍用全列。这条静态锁钉住「哪一屏用哪份列集」，防两边漂移回 13 列。
    const cards = read(`${WEB_SRC}/lib/club-cards.ts`);
    expect(cards, 'club-cards.ts 应导出 DESKTOP_CELLS_DESK').toContain('DESKTOP_CELLS_DESK');
    expect(cards, '注册台列集应由全列过滤掉 baseCa / growthGap 得来').toMatch(
      /DESKTOP_CELLS_DESK[\s\S]{0,240}baseCa[\s\S]{0,80}growthGap/,
    );
    const parts = read(`${WEB_SRC}/pages/club/card-parts.tsx`);
    expect(parts, 'RegCard（注册台宽卡）应走 DESKTOP_CELLS_DESK').toContain('DESKTOP_CELLS_DESK');
    expect(parts, 'SquadCard（阵容宽卡）仍应走全列 DESKTOP_CELLS').toMatch(/DESKTOP_CELLS\b/);
    const desk = read(DESK_TAB);
    expect(desk, 'DeskTab 桌面列集应走 DESKTOP_CELLS_DESK').toContain('DESKTOP_CELLS_DESK');
    expect(desk, 'DeskTab 不该再用全列 DESKTOP_CELLS（\\b 不吃 _DESK 后缀）').not.toMatch(/DESKTOP_CELLS\b/);
    const squad = read(SQUAD_TAB);
    expect(squad, 'SquadTab 桌面列集仍应是全列 DESKTOP_CELLS').toMatch(/DESKTOP_CELLS\b/);
    expect(squad, 'SquadTab 不该用注册台列集').not.toContain('DESKTOP_CELLS_DESK');
  });
});

describe('v6.39.3 球员库队徽（TC-CREST-01）', () => {
  const LIB = `${WEB_SRC}/pages/PlayersLibrary.tsx`;
  const SHARED = 'src/worker/club-logos.ts';

  it('TC-CREST-01 · 球员库两处球队渲染都传 logoKey；映射走 club-logos 共用模块', () => {
    // 前端：宽屏球队格（a.lib-club 内 TeamLogo）与窄屏卡片都必须传 logoKey——只传 name 只能出
    // 队名哈希色块，正是 v6.39.3 修掉的老形态（宽屏此前干脆是纯文本链接，连徽都没有）。
    const lib = read(LIB);
    const keyed = lib.match(/logoKey=\{p\.clubLogoKey\}/g)?.length ?? 0;
    expect(keyed, `宽屏与窄屏两处都应传 logoKey={p.clubLogoKey}，实见 ${keyed} 处`).toBeGreaterThanOrEqual(2);
    expect(lib, '宽屏球队格应有 a.lib-club（徽 + 队名同排的链接）').toContain('className="lib-club"');
    const rules = stylesRules();
    expect(
      declarations(rules, '.lib-club', 'display').some((d) => d.value === 'inline-flex'),
      `.lib-club 应 inline-flex 让徽与队名同排，实见 ${JSON.stringify(declarations(rules, '.lib-club', 'display'))}`,
    ).toBe(true);

    // 后端：/api/players 与 /api/clubs 共用同一份映射（真源=比赛系统 team.logo_key）。
    // 抽模块前 clubs.ts 里有本地副本，各端点各写一份就会漂（v6.39.3 顺手收口）。
    const shared = read(SHARED);
    expect(shared, '共用模块应导出 loadClubTourTeams').toContain('export async function loadClubTourTeams');
    expect(shared, '共用模块应导出 loadTeamLogos').toContain('export async function loadTeamLogos');
    const players = read('src/worker/routes/players.ts');
    expect(players, '/api/players 应从 club-logos.ts 取映射').toContain("from '../club-logos.ts'");
    expect(players, '/api/players 应下发 clubLogoKey').toContain('clubLogoKey');
    const clubs = read('src/worker/routes/clubs.ts');
    expect(clubs, '/api/clubs 应从 club-logos.ts 取映射').toContain("from '../club-logos.ts'");
    expect(clubs, 'clubs.ts 不该再有本地 loadClubTourTeams 副本').not.toMatch(/async function loadClubTourTeams/);
    // v6.82.0 契约迁移第 2 批：PlayerLibraryRow 手抄体从 web/src/lib/api.ts 搬进契约真源
    // src/contract/batch2.ts（api.ts 只 re-export），本文本锁断言目标随迁，锁的字段语义不变。
    expect(read('src/contract/batch2.ts'), 'PlayerLibraryRow 应有 clubLogoKey 字段').toMatch(
      /clubLogoKey: string \| null;/,
    );
  });
});

describe('v6.40.0 收件篮窄屏静态锁（TC-NB-STR-01/03）', () => {
  const PAGE = `${WEB_SRC}/pages/Notifications.tsx`;

  it('TC-NB-STR-01 · 两行卡片与 ≥44px 点击区写在 ≤640 块内（桌面仍是单行 flex）', () => {
    const css = read(STYLES_CSS);
    // 收件篮的窄屏规则必须落在 @media (max-width: 640px) 里：若写在桌面块，窄屏依旧单行、
    // 长摘要把时间戳挤出视口（v6.40.0 要修的就是这个），静态门按块归属卡住。
    const narrow = mediaBlocks(css, '@media (max-width: 640px)').filter((b) => /(^|[^\w-])\.inbox-row\s*\{/.test(b));
    expect(narrow.length, '收件篮窄屏规则应恰好写在 ≤640 块内一处').toBe(1);
    const block = narrow[0];
    expect(block, '第一行：head（未读点+徽章）/ time / go').toContain("'head time go'");
    expect(block, '第二行：正文满宽').toContain("'text text text'");
    const mh = block.match(/min-height:\s*(\d+)px/);
    expect(mh && Number(mh[1]) >= 44, `整行点击区应 ≥44px，实见 ${mh ? `${mh[1]}px` : '未声明 min-height'}`).toBe(true);

    // 桌面形态不能被窄屏网格污染：按行号取最早的 display 声明，应是单行 flex
    const displays = declarations(cssRules(css), '.inbox-row', 'display').sort((a, b) => a.line - b.line);
    expect(displays[0]?.value, `桌面 .inbox-row 应单行 flex，实见 ${JSON.stringify(displays)}`).toBe('flex');
  });

  it('TC-NB-STR-03 · 徽章走 NOTIFY_META、分组标签走 dayLabel（不再裸三元 / 自算日历日）', () => {
    const page = read(PAGE);
    expect(page, '徽章不再裸三元模板名').not.toMatch(/template\s*===\s*'(result_confirmed|levelup)'/);
    expect(page, '徽章表真源是 src/core/notify-meta.ts').toContain("from '../../../src/core/notify-meta.ts'");
    expect(page, '未知模板退化成原始模板名').toContain('NOTIFY_META[n.template]');
    expect(page, '日期分组标签走 datetime.ts 的 dayLabel（Intl 只许出现在那里）').toMatch(/dayLabel\(/);
    expect(page, '页面不许自算日历日').not.toMatch(/toISOString\(\)\.slice\(/);
  });

  it('TC-NB-STR-01b · 整行可点：可点行是 button.inbox-row、不可点行是同款 div.inbox-row', () => {
    const page = read(PAGE);
    expect(page, '可点行沿用 .inbox-row 并加 button 语义').toContain('inbox-row inbox-row-btn');
    expect(page, '不可点行仍是 .inbox-row（视觉同款、语义不可点）').toMatch(/className="inbox-row"/);
  });
});

describe('v6.40.2 顶栏双文案静态锁（TC-TOPBAR-01）', () => {
  const TOPBAR = `${WEB_SRC}/components/TopBar.tsx`;

  // 背景：v6.37.2 给顶栏做「桌面全称 / ≤640 短文案」双 span，但 /market 那一条当时被写成裸「转会」，
  // 桌面（>640px）因此误显短文案（用户 2026-10-09 报）。静态门按形态卡住：凡带 aria-label 的顶栏项，
  // 可见文案必须是 .nav-tf + .nav-ts 双 span；首页无 aria-label、保持裸文本是有意的（文案本来就短）。
  it('TC-TOPBAR-01 · 每个带 aria-label 的顶栏项都是 .nav-tf + .nav-ts 双 span，/market 显「转会中心」', () => {
    const top = read(TOPBAR);
    const chunks = top.split('</NavLink>');
    const labeled: string[] = [];
    for (const chunk of chunks) {
      const at = chunk.lastIndexOf('<NavLink');
      if (at === -1) continue;
      const item = chunk.slice(at);
      if (!item.includes('nav-tab')) continue; // 顶栏项之外的 NavLink（品牌链接等）不算
      if (!item.includes('aria-label="')) continue; // 首页：无 aria-label，裸文本
      labeled.push(item);
      const name = item.match(/aria-label="([^"]+)"/)?.[1] ?? '(无名)';
      expect(item, `顶栏项「${name}」缺 .nav-tf（桌面全称）`).toContain('className="nav-tf"');
      expect(item, `顶栏项「${name}」缺 .nav-ts（≤640 短文案）`).toContain('className="nav-ts"');
    }
    // 八项带 aria-label：我的球队 / 球员库 / 球队库 / 转会中心 / 消费中心 / 财政账本 / 管理端 / 报告中心（v6.90.0）
    expect(labeled.length, '带 aria-label 的顶栏项数量变了（少一项=有人把 aria-label 删了，多一项=新入口没配双文案）').toBe(8);

    const market = labeled.find((item) => item.includes('aria-label="转会中心"'));
    expect(market, '顶栏缺 /market 项').toBeTruthy();
    expect(market, '宽屏该显全称「转会中心」').toContain('<span className="nav-tf">转会中心</span>');
    expect(market, '≤640 该显短文案「转会」').toContain('<span className="nav-ts">转会</span>');
  });

  it('TC-TOPBAR-01b · 显隐规则成对：桌面隐藏 .nav-ts、≤640 隐藏 .nav-tf（掉一条就两段文案同时出现）', () => {
    const css = read(STYLES_CSS);
    const desktop = css.match(/\.nav-tab \.nav-ts\s*\{[^}]*display:\s*none/);
    expect(desktop, '桌面块缺 `.nav-tab .nav-ts { display: none }`').toBeTruthy();
    const narrow = mediaBlocks(css, '@media (max-width: 640px)').filter((b) => /\.nav-tab \.nav-tf\s*\{/.test(b));
    expect(narrow.length, '≤640 块缺 `.nav-tab .nav-tf { display: none }`').toBe(1);
    expect(narrow[0], '≤640 块要把短文案放出来').toMatch(/\.nav-tab \.nav-ts\s*\{\s*display:\s*inline/);
  });
});

describe('v6.41.0 顶栏 ≡ 菜单静态锁（TC-MENU-11/12/13）', () => {
  const TOPBAR = `${WEB_SRC}/components/TopBar.tsx`;

  // 背景：v6.25.0 把「显示时区三档」与「退出登录」平铺在顶栏右上角，窄屏首行因此拥挤（登出按钮占 ~76px）。
  // v6.41.0 两件控件并进右上角 ≡ 菜单，未登录也渲染（时区对公开页生效），登出项只在已登录 OIDC 态出现。
  // 交互本身由 TopBar.test.tsx 六例与 e2e ⑰ 真浏览器路径兜；这里卡住形态——类名/aria/顺序被下批重构
  // 挪走时，组件测试仍会绿（它们按 role 找元素），但「登出又回到顶栏平铺」「菜单掉进登录态条件里」这类
  // 回归只有文本扫描看得见。
  it('TC-MENU-11 · ≡ 按钮带完整 aria 契约，图标是三条横线', () => {
    const top = read(TOPBAR);
    expect(top, '缺 ≡ 按钮类名（e2e ⑰ 与样式都锚它）').toContain('className="user-menu-btn"');
    expect(top, '≡ 按钮缺 aria-label（按钮无可读文本，靠它命名）').toContain('aria-label="菜单"');
    expect(top, '≡ 按钮缺 aria-haspopup="menu"').toContain('aria-haspopup="menu"');
    expect(top, '≡ 按钮缺 aria-expanded 展开态').toContain('aria-expanded={menuOpen}');
    expect(top, '图标该是三条横线（M4 7h16M4 12h16M4 17h16）').toContain('M4 7h16M4 12h16M4 17h16');
  });

  it('TC-MENU-12 · 时区三档与退出登录都在 .user-menu 容器内，且登出仍限 OIDC', () => {
    const top = read(TOPBAR);
    const wrapAt = top.indexOf('className="user-menu-wrap"');
    const menuAt = top.indexOf('className="user-menu"');
    const logoutAt = top.indexOf('action="/api/auth/logout"');
    expect(wrapAt, '顶栏缺 .user-menu-wrap 容器').toBeGreaterThan(-1);
    expect(menuAt, '顶栏缺 .user-menu 弹层').toBeGreaterThan(wrapAt);
    expect(logoutAt, '退出登录不在 ≡ 菜单容器之后（=没在菜单里）').toBeGreaterThan(menuAt);

    const menu = top.slice(menuAt, top.indexOf('</div>', logoutAt));
    expect(menu, '菜单缺时区小标题（顶栏没时钟图标了，当前档只在这里可见）').toContain('className="user-menu-head"');
    expect(menu, '时区三档该由 TZ_OPTIONS 渲染').toContain('TZ_OPTIONS.map');
    expect(menu, '时区档缺 menuitemradio 语义').toContain('role="menuitemradio"');
    expect(menu, '时区档缺 aria-checked 选中态').toContain('aria-checked={tz === value}');
    expect(menu, '菜单里该有分隔线把时区与登出隔开').toContain('className="user-menu-sep"');
    expect(menu, '登出项缺 role="menuitem"').toContain('role="menuitem"');
    expect(menu, '登出必须是原生表单整页 POST（302 链由浏览器跟随）').toContain('method="post"');

    const gate = top.slice(Math.max(0, logoutAt - 260), logoutAt);
    expect(gate, '登出项该仍受「已登录 + OIDC」双门控（兼容模式无从登出）').toMatch(
      /user\s*&&\s*authMode\s*===\s*'oidc'/,
    );
  });

  it('TC-MENU-13 · 菜单渲染在 user 三态条件之后（未登录也渲染），旧 .tz-* 类零残留', () => {
    const top = read(TOPBAR);
    const menuWrapAt = top.indexOf('className="user-menu-wrap"');
    const tourLoginAt = top.indexOf('去赛事系统登录');
    expect(tourLoginAt, '顶栏缺兼容模式的赛事系统登录入口').toBeGreaterThan(-1);
    expect(menuWrapAt, '≡ 菜单落进了 user 三态条件内（未登录就不渲染 ⇒ 公开页没法切时区）').toBeGreaterThan(tourLoginAt);

    for (const dead of ['tz-btn', 'tz-pop', 'tz-wrap']) {
      expect(top, `TopBar 仍有 v6.25.0 的旧类名 ${dead}`).not.toContain(dead);
    }
    const css = read(STYLES_CSS);
    expect(css, 'styles.css 仍留着旧的 .tz-* 选择器').not.toMatch(/^\s*\.tz-(wrap|btn|pop)\b/m);
    expect(css, 'CSS 缺 .user-menu 弹层规则').toMatch(/\.user-menu\s*\{/);
    expect(css, 'CSS 缺时区小标题规则').toMatch(/\.user-menu-head\s*\{/);
    expect(css, 'CSS 缺菜单分隔线规则').toMatch(/\.user-menu-sep\s*\{/);
    expect(css, '登出表单会撑高弹层（缺 .user-menu form { margin: 0 }）').toMatch(
      /\.user-menu form\s*\{\s*margin:\s*0;?\s*\}/,
    );
    expect(css, '弹层该右锚（right: 0）——≡ 在最右一格，向左展开').toMatch(/\.user-menu\s*\{[^}]*right:\s*0/);
    expect(css, '选中档样式丢了（用户看不出当前时区）').toMatch(
      /\.user-menu button\[aria-checked='true'\]\s*\{[^}]*color:\s*var\(--terracotta\)/,
    );
  });
});

// v6.49.0 运营时刻表（管理端只读甘特图 + 逐项时段表单）的静态锁：
// 几何口径由 web/src/lib/gantt.test.ts 的纯函数用例兜住（刻度/对齐/范围/条），这里只兜「声明落在哪」——
// 横滑与 min-width 必须在样式表（TC-SWP-02 禁内联）、不引图表库、时间换算与渲染口径不许旁路。
describe('v6.49.0 运营时刻表静态锁（甘特图 + 逐项时段）', () => {
  const CHART = `${WEB_SRC}/components/GanttChart.tsx`;
  const SCHEDULE_PAGE = `${WEB_SRC}/pages/admin/SchedulePage.tsx`;

  it('TC-SCH-01 · 窄屏横滑与定宽落在样式表（不在内联 style）', () => {
    const rules = stylesRules();
    const ovx = declarations(rules, '.gantt-scroll', 'overflow-x');
    expect(
      ovx.some((d) => d.value === 'auto'),
      `.gantt-scroll 缺 overflow-x:auto（窄屏甘特图比视口宽时会被裁掉且滑不动），实见 ${JSON.stringify(ovx)}`,
    ).toBe(true);
    const mw = declarations(rules, '.gantt-svg', 'min-width');
    expect(mw.length, '.gantt-svg 缺 min-width（窄屏会被压扁到刻度看不清）').toBeGreaterThan(0);

    const chart = read(CHART);
    expect(chart, '甘特图不应内联 minWidth（TC-SWP-02 禁令）').not.toContain('minWidth');
    expect(chart, '甘特图外层应挂 .gantt-scroll').toContain('className="gantt-scroll"');
    expect(chart, '甘特图应挂 .gantt-svg').toContain('className="gantt-svg"');
  });

  it('TC-SCH-02 · 手绘 SVG 裁决：不引图表库，组件用原生 svg', () => {
    const pkg = JSON.parse(read('package.json')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    const all = Object.keys({ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) }).join(' ');
    for (const lib of ['echarts', 'chart.js', 'recharts', 'd3', 'vis-timeline', 'frappe-gantt', 'apexcharts']) {
      expect(all.includes(lib), `引了图表库 ${lib}（v6.49.0 裁决：手绘 SVG，见 memory/design-ops-schedule-expiry.md）`).toBe(false);
    }
    const chart = read(CHART);
    expect(chart, '甘特图应是原生 <svg> 手绘').toContain('<svg');
    expect(chart, '每行应出 <title>（悬停看具体时间）').toContain('<title>');
  });

  it('TC-SCH-03 · 时间口径不许旁路：北京墙钟换算 + 渲染走 useTimeFmt + 校验复用 core', () => {
    const page = read(SCHEDULE_PAGE);
    expect(page, '具体时间提交前应走 zhWallToUtcIso 换 UTC ISO').toContain('zhWallToUtcIso');
    expect(page, '回填表单应走 utcIsoToZhWall').toContain('utcIsoToZhWall');
    expect(page, '锚校验应复用 core 的 validateOpsInput（前后端同一套文案）').toContain('validateOpsInput');
    expect(page, '时间文案应走 useTimeFmt（渲染时间不许裸用 ISO 串）').toContain('useTimeFmt');
    const chart = read(CHART);
    expect(chart, '刻度文案应走 useTimeFmt').toContain('useTimeFmt');
    expect(chart, '刻度对齐偏移应走 zoneOffsetMs（日刻度落显示时区午夜）').toContain('zoneOffsetMs');
  });
});

// v6.50.0 海捞暗标段（教练侧密封标 + 管理端开标口）的静态锁：
// 阶段状态与冻结守恒由 tests/sea-sealed.test.ts 的 25 例兜住（服务端是唯一真源），这里只兜「前端声明落在哪」——
// 收标期入口必须经 useSeaPhase 判阶段（不靠时刻表行状态自算）、时间渲染不许旁路（useTimeFmt）、管理端三操作点名。
describe('v6.50.0 海捞暗标段静态锁（教练侧密封标 + 管理端开标口）', () => {
  const FREE_PAGE = `${WEB_SRC}/pages/market/MarketFreePage.tsx`;
  const SIDE_OPS = `${WEB_SRC}/pages/player/SideOps.tsx`;
  const MARKET_PAGE = `${WEB_SRC}/pages/admin/MarketPage.tsx`;

  it('TC-SEA-01 · 教练侧：阶段数据只走 useSeaPhase，海捞页出横幅/倒计时/公示，球员页出密封标入口', () => {
    const free = read(FREE_PAGE);
    expect(free, '海捞页应读 /api/transfers/sea-sealed 的阶段视图').toContain('useSeaPhase');
    expect(free, '收标中要显示倒计时（复用 use-countdown 单例秒表）').toContain('useCountdown');
    expect(free, '倒计时要走 fmtClock 排版（不自拼 hh:mm:ss）').toContain('fmtClock');
    const side = read(SIDE_OPS);
    expect(side, '球员档案 E 态应有密封标出标端点').toContain('/api/transfers/sea-sealed');
    expect(side, '撤标端点应就位').toContain('/api/transfers/sea-sealed/withdraw');
    expect(side, '阶段判断应走 useSeaPhase（不靠时刻表行状态自算）').toContain('useSeaPhase');
  });

  it('TC-SEA-02 · 管理端开标口：三操作点名 + 墙钟换算复用 datetime 层', () => {
    const page = read(MARKET_PAGE);
    for (const path of ['/api/admin/sea-sealed/open', '/api/admin/sea-sealed/extend', '/api/admin/sea-sealed/cancel']) {
      expect(page, `管理端缺 ${path}`).toContain(path);
    }
    expect(page, '立即开标应走两段式确认（ConfirmButton）').toContain('ConfirmButton');
    expect(page, '延长截止应走 zhWallToUtcIso（北京墙钟 → UTC ISO，提交前换算）').toContain('zhWallToUtcIso');
    expect(page, '回填截止输入框应走 utcIsoToZhWall').toContain('utcIsoToZhWall');
  });

  it('TC-SEA-03 · 新增界面时间渲染不许旁路（设备本地时间格式化零命中，渲染走 useTimeFmt）', () => {
    const LOCAL_DATE_FMT = /new Date\([^)]*\)\.toLocaleString|toLocaleDateString|toLocaleTimeString/;
    for (const f of [FREE_PAGE, SIDE_OPS, MARKET_PAGE]) {
      const text = read(f);
      expect(LOCAL_DATE_FMT.test(text), `${f} 用了设备本地时间格式化（渲染时间一律走 useTimeFmt）`).toBe(false);
      expect(text, `${f} 应至少一处 useTimeFmt`).toContain('useTimeFmt');
    }
  });
});

/* v6.54.0 步骤 8（docs/test-plans/v6.54.0-renewal-demand.md TC-RD-33 / TC-RD-38）：
   超帽确认弹窗与注册工作台窄屏规则的静态契约。组件测试（OverCapDialog.test.tsx）钉结构，
   这里钉「规则活在哪一个断点块里、关键声明没被下批重构删掉」——两条都不靠真渲染才红。 */
describe('v6.54.0 窄屏与超帽确认弹窗静态契约（TC-RD-33 / TC-RD-38）', () => {
  it('TC-RD-38 · ≤760 底部抽屉：动作上下堆叠且触控 ≥44px；≤640 铺成全屏 sheet', () => {
    const css = read(STYLES_CSS);
    const blocks760 = mediaBlocks(css, '@media (max-width: 760px)');
    expect(
      blocks760.some((b) => /\.oc-btn\s*\{[^}]*min-height:\s*44px/.test(b)),
      '≤760 缺 `.oc-btn { min-height: 44px }`（触控目标 ≥44px）',
    ).toBe(true);
    expect(
      blocks760.some((b) => /\.oc-btns\s*\{[^}]*flex-direction:\s*column/.test(b)),
      '≤760 动作栏应上下堆叠（视觉稿「超帽确认」）',
    ).toBe(true);
    const blocks640 = mediaBlocks(css, '@media (max-width: 640px)');
    expect(
      blocks640.some((b) => /\.oc-ov\.mkt-ov-drawer \.oc-panel\s*\{[^}]*height:\s*100dvh/.test(b)),
      '≤640 超帽弹窗应铺成全屏 bottom sheet（height: 100dvh）',
    ).toBe(true);
  });

  it('TC-RD-33 · ≤640 筛选可换行、提交栏吸底、待生效第三行可换行（不横滑）', () => {
    const css = read(STYLES_CSS);
    const blocks640 = mediaBlocks(css, '@media (max-width: 640px)');
    expect(
      blocks640.some((b) => /\.seg\.reg-filter\s*\{[^}]*flex-wrap:\s*wrap/.test(b)),
      '≤640 注册名单筛选应换成可换行 chip 组（4 个按钮一行装不下）',
    ).toBe(true);
    // v6.67.0 D1：没有"提交名单"这回事了，吸底提交栏随之退役
    expect(
      blocks640.some((b) => /\.reg-submit-bar\s*\{[^}]*position:\s*sticky/.test(b)),
      '≤640 提交栏吸底规则应已随提交入口一起移除',
    ).toBe(false);
    // 挂类锁（照 TC-SWP-05 的 className 形态口径）：只锁 CSS 半边是半盲的——
    // 改版时删掉/改名 JSX 上的 reg-filter / reg-submit-bar，规则变死代码、窄屏静默失效，
    // 而上面两条 CSS 断言仍全绿。这里按 token 取，容许类顺序变化与追加类。
    const desk = read(DESK_TAB);
    const classTokens = (pat: RegExp): string[] => {
      const m = pat.exec(desk);
      return m ? m[1]!.split(/\s+/) : [];
    };
    const filterTokens = classTokens(/className=["']([^"']*\breg-filter\b[^"']*)["']/);
    expect(
      filterTokens,
      'DeskTab 的名单筛选必须挂 `seg reg-filter`（≤640 可换行 chip 规则挂在它上面）',
    ).toContain('seg');
    // 同理锁 JSX 半边：提交栏类名不许再出现（防有人只删 CSS 留死代码 / 或把入口偷偷加回来）
    expect(desk, 'DeskTab 不应再渲染 reg-submit-bar（名单是只读镜像）').not.toContain('reg-submit-bar');
    // 第三行可换行、不截断：§10.4 明令窄屏不隐藏 pending 小字
    expect(/\.sqc-pend-row\s*\{[^}]*white-space:\s*normal/.test(css), '待生效第三行必须允许换行').toBe(true);
    // 值格内第二行（桌面形态）与第三行共用同一份断行保险
    expect(
      /\.sqc-pend,\s*\.sqc-pend-row\s*\{[^}]*overflow-wrap:\s*anywhere/.test(css),
      '待生效小字/第三行应允许任意断行（不截断）',
    ).toBe(true);
  });
});

