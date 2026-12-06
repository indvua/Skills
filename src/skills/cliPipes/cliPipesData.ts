import type { SkillSeedItem } from '../../core/types';

export interface PipeBlockSpec {
  id: string;
  cmd: string;
  shortDesc: string;
  apply: (lines: string[]) => string[];
}

export const SAMPLE_LOG_LINES: string[] = [
  '2026-12-06 ERROR auth 401',
  '2026-12-06 INFO api 200',
  '2026-12-06 ERROR db 504',
  '2026-12-06 WARN api 429',
  '2026-12-06 ERROR auth 401',
  '2026-12-06 INFO cdn 200',
  '2026-12-06 ERROR auth 401',
  '2026-12-06 WARN db 502',
];

export const PIPE_BLOCKS: PipeBlockSpec[] = [
  {
    id: 'grep-err',
    cmd: 'grep ERROR',
    shortDesc: 'Keep only lines containing ERROR',
    apply: (lines) => lines.filter((l) => l.includes('ERROR')),
  },
  {
    id: 'grep-warn',
    cmd: 'grep WARN',
    shortDesc: 'Keep only lines containing WARN',
    apply: (lines) => lines.filter((l) => l.includes('WARN')),
  },
  {
    id: 'grep-v-info',
    cmd: 'grep -v INFO',
    shortDesc: 'Exclude lines containing INFO',
    apply: (lines) => lines.filter((l) => !l.includes('INFO')),
  },
  {
    id: 'cut-f2',
    cmd: "cut -d' ' -f2",
    shortDesc: 'Extract 2nd space-delimited field (LEVEL)',
    apply: (lines) => lines.map((l) => l.trim().split(/\s+/)[1] ?? ''),
  },
  {
    id: 'cut-f3',
    cmd: "cut -d' ' -f3",
    shortDesc: 'Extract 3rd space-delimited field (SERVICE)',
    apply: (lines) => lines.map((l) => l.trim().split(/\s+/)[2] ?? ''),
  },
  {
    id: 'sort',
    cmd: 'sort',
    shortDesc: 'Sort lines alphabetically (required before uniq)',
    apply: (lines) => [...lines].sort((a, b) => a.localeCompare(b)),
  },
  {
    id: 'uniq-c',
    cmd: 'uniq -c',
    shortDesc: 'Collapse adjacent identical lines with counts',
    apply: (lines) => {
      const out: string[] = [];
      for (const line of lines) {
        const prev = out[out.length - 1];
        if (prev && prev.slice(4) === line) {
          const count = Number(prev.slice(0, 3).trim()) + 1;
          out[out.length - 1] = `${String(count).padStart(3, ' ')} ${line}`;
        } else {
          out.push(`  1 ${line}`);
        }
      }
      return out;
    },
  },
  {
    id: 'wc-l',
    cmd: 'wc -l',
    shortDesc: 'Count total lines in the stream',
    apply: (lines) => [String(lines.length)],
  },
];

export function runPipeline(lines: string[], blockIds: string[]): string[] {
  return blockIds.reduce((acc, id) => {
    const block = PIPE_BLOCKS.find((b) => b.id === id);
    return block ? block.apply(acc) : acc;
  }, lines);
}

export interface PipeDrillChallenge {
  itemId: string;
  label: string;
  goal: string;
  expectedIds: string[];
  availableIds: string[];
}

export const PIPE_DRILLS: PipeDrillChallenge[] = [
  {
    itemId: 'pipe-count-err',
    label: 'Count ERROR lines',
    goal: 'Count how many ERROR lines appear in app.log (2 stages)',
    expectedIds: ['grep-err', 'wc-l'],
    availableIds: ['grep-err', 'grep-v-info', 'sort', 'wc-l', 'cut-f3'],
  },
  {
    itemId: 'pipe-err-services',
    label: 'Count errors per service',
    goal: 'Filter ERROR lines, extract SERVICE (col 3), sort, and count unique (4? No: 3 stages: cut col 3, sort, uniq -c on already filtered or grep+cut+sort)',
    expectedIds: ['grep-err', 'cut-f3', 'sort'],
    availableIds: ['grep-err', 'cut-f3', 'sort', 'wc-l', 'grep-warn'],
  },
  {
    itemId: 'pipe-uniq-levels',
    label: 'Count each log level',
    goal: 'Extract LEVEL (col 2), sort alphabetically, and count occurrences with uniq -c (3 stages)',
    expectedIds: ['cut-f2', 'sort', 'uniq-c'],
    availableIds: ['cut-f2', 'cut-f3', 'sort', 'uniq-c', 'wc-l'],
  },
  {
    itemId: 'pipe-non-info-count',
    label: 'Count non-INFO lines',
    goal: 'Exclude INFO lines and count the remaining warning/error lines (2 stages)',
    expectedIds: ['grep-v-info', 'wc-l'],
    availableIds: ['grep-v-info', 'grep-err', 'wc-l', 'sort', 'uniq-c'],
  },
  {
    itemId: 'pipe-warn-svc',
    label: 'List WARN services',
    goal: 'Keep only WARN lines and extract the SERVICE name in column 3 (2 stages)',
    expectedIds: ['grep-warn', 'cut-f3'],
    availableIds: ['grep-warn', 'grep-err', 'cut-f3', 'cut-f2', 'wc-l'],
  },
  {
    itemId: 'pipe-err-uniq',
    label: 'Frequency of ERROR services',
    goal: 'Keep ERROR lines, sort them, and count identical lines with uniq -c (3 stages)',
    expectedIds: ['grep-err', 'sort', 'uniq-c'],
    availableIds: ['grep-err', 'sort', 'uniq-c', 'wc-l', 'cut-f2'],
  },
];

// Fix goal wording on pipe-err-services to be crystal clear
PIPE_DRILLS[1].goal =
  'Keep ERROR lines, extract SERVICE (col 3), and sort alphabetically (3 stages)';

export function pipeFromItemId(itemId: string): PipeDrillChallenge {
  return PIPE_DRILLS.find((d) => d.itemId === itemId) ?? PIPE_DRILLS[0];
}

export function createCliPipesSeedItems(): SkillSeedItem[] {
  return PIPE_DRILLS.map((d) => ({ itemId: d.itemId, label: d.label }));
}
