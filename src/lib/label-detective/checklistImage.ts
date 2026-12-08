import { CHECKLIST } from './content';

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function lineHeight(font: string): number {
  if (font.includes('54px')) return 64;
  if (font.includes('32px')) return 42;
  if (font.includes('26px')) return 36;
  return 32;
}

/** Draws the three-point checklist. The affiliate link is not on this card. */
export function checklistCanvas(): HTMLCanvasElement {
  const width = 900;
  const pad = 64;
  const max = width - pad * 2;
  const canvas = document.createElement('canvas');
  const measure = canvas.getContext('2d');
  if (!measure) return canvas;

  const blocks: { text: string; font: string; gap: number; color: string }[] = [
    { text: 'Label checklist', font: '600 54px Georgia, serif', gap: 16, color: '#241c14' },
    {
      text: 'Three lines to read on a supplement label.',
      font: '24px Georgia, serif',
      gap: 28,
      color: '#3f342b',
    },
  ];
  CHECKLIST.forEach((item, index) => {
    blocks.push({
      text: `${index + 1}. ${item.title}`,
      font: '600 32px Georgia, serif',
      gap: 10,
      color: '#241c14',
    });
    blocks.push({ text: item.body, font: '26px Georgia, serif', gap: 22, color: '#241c14' });
  });
  blocks.push({ text: 'Source: Thorne product pages.', font: '22px Georgia, serif', gap: 8, color: '#3f342b' });
  blocks.push({
    text: 'Label Detective · What Am I Appreciating Now',
    font: '22px Georgia, serif',
    gap: 0,
    color: '#3f342b',
  });

  const wrapped = blocks.map((block) => {
    measure.font = block.font;
    return { ...block, lines: wrap(measure, block.text, max) };
  });

  let height = pad + 12;
  for (const block of wrapped) height += block.lines.length * lineHeight(block.font) + block.gap;
  height += pad;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#f4ecd9';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#1a140e';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, width - 40, height - 40);
  ctx.fillStyle = '#e07a7a';
  ctx.fillRect(48, 20, 3, height - 40);

  let y = pad + 36;
  for (const block of wrapped) {
    ctx.font = block.font;
    ctx.fillStyle = block.color;
    const step = lineHeight(block.font);
    for (const line of block.lines) {
      ctx.fillText(line, pad, y);
      y += step;
    }
    y += block.gap;
  }
  return canvas;
}

export function downloadChecklist(): Promise<boolean> {
  const canvas = checklistCanvas();
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'label-checklist.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      resolve(true);
    });
  });
}
