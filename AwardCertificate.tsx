import React, { useRef, useState } from 'react';

export interface AwardRow {
  title: string;
  /** Ranked entries formatted as "Name (value)"; the first one receives the award */
  list: string[];
}

// ─── Palette ────────────────────────────────────────────────────────────────────

const C = {
  ink: '#16302B',
  green: '#174D3C',
  tower: '#2F5D50',
  gold: '#C9963F',
  goldLight: '#E3B55A',
  red: '#A63D40',
  redDark: '#6E2A2C',
  paper: '#F7EBCF',
  sand: '#E8CF94',
  brown: '#7A3B2E',
  text: '#3B2F25',
  muted: '#7A6A55',
  winYellow: '#E9C46A',
  winOrange: '#C9764A',
};

const FONT = "'Noto Sans TC','PingFang TC','Microsoft JhengHei','Heiti TC',sans-serif";
const W = 1200;
const H = 850;

const CITATIONS: Record<string, string> = {
  '嬴哂啲錢': '以過人牌技橫掃四方，袋袋平安，特此表揚。',
  '輸哂啲錢': '以無私奉獻之精神，成就雀壇繁榮，特此表揚。',
  '至尊雀聖': '食出驚世大牌，技驚四座，特此表揚。',
  '連莊王': '穩坐莊位，屹立不倒，特此表揚。',
  '自摸王': '自力更生，萬事不求人，特此表揚。',
  '出統王': '慷慨解囊，有求必應，特此表揚。',
  '首席見證官': '風雨不改，場場有份，特此表揚。',
};
const DEFAULT_CITATION = '表現出眾，有目共睹，特此表揚。';

// ─── Helpers ────────────────────────────────────────────────────────────────────

function splitEntry(text: string | undefined): { name: string; value: string } | null {
  if (!text) return null;
  const m = text.match(/^(.+?)\s*\((.+)\)$/);
  return m ? { name: m[1], value: m[2] } : { name: text, value: '' };
}

function prettyValue(raw: string): string {
  const money = raw.match(/^\$(-?)(\d+(?:\.\d+)?)$/);
  if (money) {
    const amount = Number(money[2]).toLocaleString('en-US');
    return `${money[1] ? '−' : '+'}$${amount}`;
  }
  if (/^\d+%$/.test(raw)) return `出席率 ${raw}`;
  const streak = raw.match(/^連(\d+)$/);
  if (streak) return `連莊 ${streak[1]} 次`;
  return raw;
}

function todayLabel(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

// ─── Decorative pieces ──────────────────────────────────────────────────────────

function Tower({ x, signSide }: { x: number; signSide: 'left' | 'right' }) {
  const top = 144;
  const height = 436;
  const rows = Array.from({ length: 10 }, (_, i) => top + 22 + i * 40);
  const signX = signSide === 'right' ? x + 48 : x - 8;
  return (
    <g>
      <rect x={x} y={top} width={72} height={height} fill={C.ink} />
      <rect x={x + 6} y={top + 8} width={60} height={height - 8} fill={C.tower} />
      {rows.map((y) => (
        <g key={y}>
          <rect x={x + 12} y={y} width={18} height={22} fill={C.winYellow} />
          <rect x={x + 42} y={y} width={18} height={22} fill={C.winOrange} />
          <rect x={x + 6} y={y + 26} width={60} height={3} fill={C.ink} />
        </g>
      ))}
      {/* Awning */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={x + i * 12} y={top + height} width={12} height={16} fill={i % 2 ? C.paper : C.red} />
      ))}
      {/* Hanging sign */}
      <rect x={signX} y={226} width={42} height={142} fill={C.ink} />
      <rect x={signX + 4} y={230} width={34} height={134} fill={C.goldLight} />
      <rect x={signX + 8} y={234} width={26} height={126} fill={C.red} />
      {[250, 270, 290, 310, 330].map((y, i) => (
        <rect key={y} x={signX + (i % 2 ? 16 : 12)} y={y} width={i % 2 ? 10 : 18} height={3} fill={C.paper} />
      ))}
    </g>
  );
}

const SKYLINE: { x: number; w: number; h: number; dark?: boolean }[] = [
  { x: 86, w: 54, h: 46, dark: true }, { x: 146, w: 62, h: 62 }, { x: 216, w: 38, h: 38, dark: true },
  { x: 260, w: 68, h: 50 }, { x: 336, w: 48, h: 34, dark: true }, { x: 388, w: 72, h: 64 },
  { x: 468, w: 30, h: 42, dark: true }, { x: 506, w: 84, h: 54 }, { x: 598, w: 48, h: 30, dark: true },
  { x: 654, w: 60, h: 54 }, { x: 720, w: 48, h: 42, dark: true }, { x: 776, w: 64, h: 64 },
  { x: 848, w: 36, h: 38, dark: true }, { x: 892, w: 74, h: 56 }, { x: 974, w: 54, h: 46, dark: true },
  { x: 1034, w: 80, h: 62 },
];

function Skyline() {
  const ground = 740;
  return (
    <g>
      <rect x={86} y={676} width={1028} height={ground - 676} fill={C.sand} />
      {SKYLINE.map((b) => {
        const cols = Math.max(1, Math.floor((b.w - 10) / 14));
        const rowsN = Math.max(1, Math.floor((b.h - 12) / 14));
        const pad = (b.w - (cols * 14 - 8)) / 2;
        return (
          <g key={b.x}>
            <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={b.dark ? C.ink : C.tower} />
            <rect x={b.x + b.w / 2 - 3} y={ground - b.h - 10} width={6} height={10} fill={b.dark ? C.ink : C.tower} />
            {Array.from({ length: rowsN }, (_, r) =>
              Array.from({ length: cols }, (_, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={b.x + pad + c * 14}
                  y={ground - b.h + 10 + r * 14}
                  width={6}
                  height={7}
                  fill={b.dark ? C.paper : C.sand}
                />
              ))
            )}
          </g>
        );
      })}
      <rect x={86} y={ground} width={1028} height={32} fill={C.ink} />
      <line x1={110} y1={ground + 16} x2={1090} y2={ground + 16} stroke={C.tower} strokeWidth={4} strokeDasharray="22 22" />
    </g>
  );
}

function Tile({ x, y, rotate, char, color }: { x: number; y: number; rotate: number; char: string; color: string }) {
  return (
    <g transform={`rotate(${rotate} ${x + 38} ${y + 42})`}>
      <rect x={x + 6} y={y + 6} width={76} height={84} fill={C.tower} />
      <rect x={x} y={y} width={76} height={84} fill={C.paper} stroke={C.tower} strokeWidth={4} />
      <rect x={x + 8} y={y + 8} width={60} height={68} fill="none" stroke={C.gold} strokeWidth={1.5} />
      <text x={x + 38} y={y + 56} textAnchor="middle" fontSize={38} fontWeight={900} fill={color}>{char}</text>
    </g>
  );
}

// ─── Certificate ────────────────────────────────────────────────────────────────

const CertificateSvg = React.forwardRef<SVGSVGElement, { year: number; title: string; name: string; value: string }>(
  ({ year, title, name, value }, ref) => {
    const nameSize = name.length > 10 ? 52 : name.length > 6 ? 68 : 84;
    const titleSize = title.length > 6 ? 50 : 60;
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        fontFamily={FONT}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        {/* Frame */}
        <rect width={W} height={H} fill={C.ink} />
        <rect x={14} y={14} width={W - 28} height={H - 28} fill="none" stroke={C.gold} strokeWidth={6} />
        <rect x={32} y={32} width={W - 64} height={H - 64} fill="none" stroke={C.goldLight} strokeWidth={3} />
        <rect x={52} y={46} width={W - 104} height={H - 92} fill={C.red} />
        <rect x={70} y={62} width={W - 140} height={H - 140} fill={C.paper} />
        <line x1={96} y1={80} x2={W - 96} y2={80} stroke={C.goldLight} strokeWidth={4} strokeDasharray="4 12" />
        {[[52, 46], [W - 52, 46], [52, H - 46], [W - 52, H - 46]].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`} fill={C.goldLight}>
            <rect x={cx - 9} y={cy - 3} width={18} height={6} />
            <rect x={cx - 3} y={cy - 9} width={6} height={18} />
          </g>
        ))}

        {/* Header banner */}
        <rect x={184} y={52} width={832} height={68} fill={C.ink} />
        <rect x={198} y={62} width={804} height={48} fill={C.red} stroke={C.goldLight} strokeWidth={5} />
        <text x={600} y={95} textAnchor="middle" fontSize={24} fontWeight={900} letterSpacing={5} fill={C.paper}>
          漢奸撚麻雀龍龍榜
        </text>

        <Tower x={76} signSide="right" />
        <Tower x={1052} signSide="left" />

        {/* Body */}
        <text x={600} y={162} textAnchor="middle" fontSize={22} fontWeight={700} letterSpacing={4} fill={C.brown}>
          {year} 年度頒獎典禮　•　榮譽獎狀
        </text>

        <rect x={206} y={184} width={800} height={90} fill={C.redDark} />
        <rect x={198} y={176} width={800} height={90} fill={C.red} />
        <rect x={204} y={182} width={788} height={78} fill="none" stroke={C.goldLight} strokeWidth={3} />
        <text x={598} y={221 + titleSize * 0.36} textAnchor="middle" fontSize={titleSize} fontWeight={900} letterSpacing={6} fill={C.paper}>
          {title}
        </text>

        <text x={600} y={314} textAnchor="middle" fontSize={20} letterSpacing={8} fill={C.muted}>謹頒予</text>

        <text x={604} y={404} textAnchor="middle" fontSize={nameSize} fontWeight={900} fill={C.goldLight}>{name}</text>
        <text x={600} y={400} textAnchor="middle" fontSize={nameSize} fontWeight={900} fill={C.ink}>{name}</text>

        {value && (
          <>
            <rect x={302} y={452} width={610} height={50} fill={C.gold} />
            <rect x={296} y={446} width={610} height={50} fill={C.green} stroke={C.gold} strokeWidth={3} />
            <text x={601} y={482} textAnchor="middle" fontSize={30} fontWeight={700} letterSpacing={1} fill={C.paper}>
              {value}
            </text>
          </>
        )}

        <text x={600} y={556} textAnchor="middle" fontSize={20} fontWeight={700} fill={C.text}>
          {CITATIONS[title] || DEFAULT_CITATION}
        </text>

        {/* Signature & date */}
        <line x1={258} y1={628} x2={545} y2={628} stroke={C.muted} strokeWidth={1.5} />
        <text x={401} y={654} textAnchor="middle" fontSize={16} fill={C.text}>漢奸撚</text>
        <line x1={654} y1={628} x2={941} y2={628} stroke={C.muted} strokeWidth={1.5} />
        <text x={797} y={654} textAnchor="middle" fontSize={16} fill={C.text}>{todayLabel()}</text>

        <Skyline />

        {/* Tiles & seal */}
        <Tile x={86} y={604} rotate={-7} char="發" color={C.ink} />
        <Tile x={1020} y={604} rotate={9} char="中" color={C.red} />
        <rect x={962} y={592} width={90} height={92} fill={C.paper} stroke={C.red} strokeWidth={6} />
        <text textAnchor="middle" fontSize={18} fontWeight={900} letterSpacing={1} fill={C.red}>
          <tspan x={1007} y={634}>龍龍榜</tspan>
          <tspan x={1007} y={658}>認證</tspan>
        </text>
      </svg>
    );
  }
);

// ─── Modal ──────────────────────────────────────────────────────────────────────

export function AwardCertificateModal({ year, awards, onClose }: {
  year: number;
  awards: AwardRow[];
  onClose: () => void;
}) {
  const firstWithWinner = Math.max(0, awards.findIndex((a) => a.list.length > 0));
  const [active, setActive] = useState(firstWithWinner);
  const [isSaving, setIsSaving] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const award = awards[active];
  const winner = splitEntry(award?.list[0]);

  const handleSave = async () => {
    const svg = svgRef.current;
    if (!svg || !award) return;
    setIsSaving(true);
    try {
      const source = new XMLSerializer().serializeToString(svg);
      const svgUrl = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Certificate render failed'));
        img.src = svgUrl;
      });
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * scale;
      canvas.height = H * scale;
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(svgUrl);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Certificate export failed');
      const pngUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `獎狀-${year}-${award.title}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    } catch {
      alert('儲存獎狀失敗，請再試一次。');
    }
    setIsSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3" onClick={onClose}>
      <div
        className="bg-[#1A1D24] rounded-2xl w-full max-w-3xl max-h-[94vh] flex flex-col shadow-2xl border border-[#2A2D33]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A2D33]">
          <h3 className="font-bold text-[#E0E6ED]">
            <i className="fas fa-award text-[#FFD700] mr-2" />
            即時頒獎狀 <span className="text-xs font-normal text-[#707A8A]">{year}</span>
          </h3>
          <button onClick={onClose} className="text-[#707A8A] hover:text-[#E0E6ED] px-2">
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="overflow-y-auto p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {awards.map((a, i) => (
              <button
                key={a.title}
                onClick={() => setActive(i)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  i === active
                    ? 'bg-[#3df2bc] text-[#0B0E14]'
                    : a.list.length > 0
                      ? 'bg-[#0B0E14] text-[#E0E6ED] border border-[#2A2D33] hover:border-[#3df2bc]'
                      : 'bg-[#0B0E14] text-[#707A8A]/60 border border-[#2A2D33]'
                }`}
              >
                {a.title}
              </button>
            ))}
          </div>

          {award && (
            <CertificateSvg
              ref={svgRef}
              year={year}
              title={award.title}
              name={winner ? winner.name : '從缺'}
              value={winner ? prettyValue(winner.value) : '暫時未有得主'}
            />
          )}

          <button
            onClick={handleSave}
            disabled={isSaving || !winner}
            className="w-full px-4 py-2 rounded-xl font-medium bg-[#3df2bc] text-[#0B0E14] hover:bg-[#2fd8a5] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <i className={`fas ${isSaving ? 'fa-spinner fa-spin' : 'fa-download'} mr-2`} />
            儲存獎狀圖片
          </button>
        </div>
      </div>
    </div>
  );
}
