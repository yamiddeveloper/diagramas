import { SHAPE_CONFIGS, CONNECTION_POINTS } from '../utils/shapes';

export function getShapePath(type, w, h) {
  const hw = w / 2;
  const hh = h / 2;

  switch (type) {
    case 'terminator':
    case 'start':
    case 'end': {
      const r = Math.min(hh, 30);
      return `M ${r} 0 L ${w - r} 0 A ${r} ${hh} 0 0 1 ${w - r} ${h} L ${r} ${h} A ${r} ${hh} 0 0 1 ${r} 0 Z`;
    }
    case 'process': {
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
    }
    case 'decision': {
      return `M ${hw} 0 L ${w} ${hh} L ${hw} ${h} L 0 ${hh} Z`;
    }
    case 'data': {
      const skew = 20;
      return `M ${skew} 0 L ${w} 0 L ${w - skew} ${h} L 0 ${h} Z`;
    }
    case 'document': {
      const wave = 12;
      const waveW = w / 3;
      return `M 0 0 L ${w} 0 L ${w} ${h - wave} Q ${w - waveW * 0.5} ${h + wave * 0.5} ${w - waveW} ${h - wave} Q ${w - waveW * 1.5} ${h + wave * 0.5} ${w - waveW * 2} ${h - wave} Q ${w - waveW * 2.5} ${h + wave * 0.5} 0 ${h - wave} Z`;
    }
    case 'predefined_process': {
      const line = 15;
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z M ${line} 0 L ${line} ${h} M ${w - line} 0 L ${w - line} ${h}`;
    }
    case 'manual_input': {
      const cut = 25;
      return `M 0 ${cut} L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
    }
    case 'manual_loop': {
      const bump = 15;
      return `M 0 0 L ${w} 0 L ${w} ${h - bump} Q ${hw} ${h + bump * 2} 0 ${h - bump} Z`;
    }
    case 'delay': {
      const r = Math.min(hh, 20);
      return `M 0 0 L ${w - r * 2} 0 A ${r} ${hh} 0 0 1 ${w - r * 2} ${h} L 0 ${h} Q 0 ${hh} 0 0 Z`;
    }
    case 'preparation': {
      const cut = 20;
      return `M ${cut} 0 L ${w - cut} 0 L ${w} ${hh} L ${w - cut} ${h} L ${cut} ${h} L 0 ${hh} Z`;
    }
    case 'display': {
      const cut = 20;
      return `M 0 0 L ${w - cut} 0 L ${w} ${hh} L ${w - cut} ${h} L 0 ${h} L ${cut} ${hh} Z`;
    }
    case 'storage': {
      const curve = 15;
      return `M 0 0 L ${w - curve} 0 Q ${w} ${hh} ${w - curve} ${h} L 0 ${h} Q ${curve} ${hh} 0 0 Z`;
    }
    case 'merge': {
      return `M 0 0 L ${w} 0 L ${w * 0.65} ${hh} L ${w} ${h} L 0 ${h} L ${w * 0.35} ${hh} Z`;
    }
    case 'or_gate': {
      return `M ${hw} 0 Q ${w} ${hh * 0.3} ${w} ${hh} Q ${w} ${hh * 1.7} ${hw} ${h} Q 0 ${hh * 1.7} 0 ${hh} Q 0 ${hh * 0.3} ${hw} 0 Z`;
    }
    case 'summing_junction': {
      return `M ${hw} 0 L ${w} ${hh * 0.5} L ${w} ${hh * 1.5} L ${hw} ${h} L 0 ${hh * 1.5} L 0 ${hh * 0.5} Z`;
    }
    case 'collate': {
      const inset = 15;
      return `M 0 0 L ${w} 0 L ${w} ${inset} L ${hw} ${hh} L ${w} ${h - inset} L ${w} ${h} L 0 ${h} L 0 ${h - inset} L ${hw} ${hh} L 0 ${inset} Z`;
    }
    case 'sort': {
      const notch = 20;
      return `M 0 0 L ${hw - notch} 0 L ${hw} ${notch} L ${hw + notch} 0 L ${w} 0 L ${w} ${h} L ${hw + notch} ${h} L ${hw} ${h - notch} L ${hw - notch} ${h} L 0 ${h} Z`;
    }
    case 'extract': {
      const tip = Math.min(30, w * 0.2);
      return `M ${tip * 0.7} 0 L ${w - tip * 1.3} 0 L ${w} ${h / 2} L ${w - tip * 1.3} ${h} L ${tip * 0.7} ${h} L 0 ${h / 2} Z`;
    }
    case 'direct_access': {
      const rx = hh;
      const ry = Math.min(15, hh * 0.7);
      return `M ${rx} 0 L ${w - rx} 0 A ${ry} ${rx} 0 0 1 ${w - rx} ${h} L ${rx} ${h} A ${ry} ${rx} 0 0 1 ${rx} 0 Z M ${rx} ${hh} L ${w - rx} ${hh} M ${hw} 0 L ${hw} ${h}`;
    }
    case 'internal_storage': {
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z M 0 0 L ${hw} ${hh} M ${w} 0 L ${hw} ${hh} M 0 ${h} L ${hw} ${hh} M ${w} ${h} L ${hw} ${hh}`;
    }
    case 'sequential_access': {
      const curve = 12;
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Q ${curve} ${hh} 0 0 Z`;
    }
    case 'database': {
      const rx = hw;
      const ry = 12;
      return `M 0 ${ry} A ${rx} ${ry} 0 0 1 ${w} ${ry} L ${w} ${h - ry} A ${rx} ${ry} 0 0 1 0 ${h - ry} Z M 0 ${ry} A ${rx} ${ry} 0 0 0 ${w} ${ry}`;
    }
    case 'comment': {
      const tab = 20;
      const tabH = 15;
      return `M 0 0 L ${w - tab} 0 L ${w} ${tabH} L ${w} ${h} L ${tab} ${h} L 0 ${h - tabH} Z`;
    }
    case 'annotation': {
      const line = 30;
      return `M ${line} 0 L ${w} 0 L ${w} ${h} L ${line} ${h} L ${line} ${h * 0.6} L 0 ${h * 0.5} L ${line} ${h * 0.4} Z`;
    }
    case 'card': {
      const cut = 20;
      return `M 0 0 L ${w - cut} 0 L ${w} ${cut} L ${w} ${h} L ${cut} ${h} L 0 ${h - cut} Z`;
    }
    case 'paper_tape': {
      const notch = 15;
      return `M ${notch} 0 L ${w - notch} 0 L ${w - notch} ${h * 0.3} L ${w} ${h * 0.3} L ${w} ${h} L 0 ${h} L 0 ${h * 0.3} L ${notch} ${h * 0.3} Z`;
    }
    case 'manual_operation': {
      const cut = 20;
      return `M 0 ${cut} L ${w} 0 L ${w} ${h - cut} L 0 ${h} Z`;
    }
    case 'parallel_mode': {
      const gap = 10;
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z M 0 ${gap} L ${w} ${gap} M 0 ${h - gap} L ${w} ${h - gap}`;
    }
    case 'loop_limit': {
      const cut = 20;
      return `M ${cut} 0 L ${w - cut} 0 L ${w} ${hh} L ${w - cut} ${h} L ${cut} ${h} L 0 ${hh} Z`;
    }
    case 'on_page_ref': {
      const r = Math.min(w, h) / 2;
      const cx = w / 2;
      const cy = h / 2;
      return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`;
    }
    case 'off_page_ref': {
      return `M 0 0 L ${w} 0 L ${w} ${hh} L ${hw} ${h} L 0 ${hh} Z`;
    }
    case 'control_transfer': {
      return `M 0 0 L ${w - 20} 0 L ${w} ${hh} L ${w - 20} ${h} L 0 ${h} Z`;
    }
    case 'dynamic_connector': {
      const r = 8;
      return `M ${hw} 0 L ${w} ${hh} L ${hw} ${h} L 0 ${hh} Z M ${hw - r} ${hh - r} L ${hw + r} ${hh + r} M ${hw + r} ${hh - r} L ${hw - r} ${hh + r}`;
    }
    case 'line_curve_connector': {
      const inset = 15;
      return `M ${inset} 0 L ${w - inset} 0 Q ${w} ${hh} ${w - inset} ${h} L ${inset} ${h} Q 0 ${hh} ${inset} 0 Z`;
    }
    case 'auto_height_text': {
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
    }
    case 'flowchart_shapes': {
      const m = 10;
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z M ${m} ${m} L ${w - m} ${m} L ${w - m} ${h - m} L ${m} ${h - m} Z`;
    }
    default:
      return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
  }
}

export function getConnectionPoint(shape, point) {
  const cp = CONNECTION_POINTS[point];
  if (!cp) return { x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 };

  return {
    x: shape.x + cp.x * shape.width,
    y: shape.y + cp.y * shape.height,
  };
}

export function generateConnectionPath(fromShape, fromPoint, toShape, toPoint) {
  const from = getConnectionPoint(fromShape, fromPoint);
  const to = getConnectionPoint(toShape, toPoint);

  const dx = to.x - from.x;
  const dy = to.y - from.y;

  let cp1x, cp1y, cp2x, cp2y;

  if (Math.abs(dx) > Math.abs(dy)) {
    const offset = Math.abs(dx) * 0.4;
    if (fromPoint === 'left') {
      cp1x = from.x - offset;
      cp1y = from.y;
    } else if (fromPoint === 'right') {
      cp1x = from.x + offset;
      cp1y = from.y;
    } else {
      cp1x = from.x;
      cp1y = from.y + (dy > 0 ? offset : -offset);
    }

    if (toPoint === 'left') {
      cp2x = to.x - offset;
      cp2y = to.y;
    } else if (toPoint === 'right') {
      cp2x = to.x + offset;
      cp2y = to.y;
    } else {
      cp2x = to.x;
      cp2y = to.y + (dy > 0 ? -offset : offset);
    }
  } else {
    const offset = Math.abs(dy) * 0.4;
    if (fromPoint === 'top') {
      cp1x = from.x;
      cp1y = from.y - offset;
    } else if (fromPoint === 'bottom') {
      cp1x = from.x;
      cp1y = from.y + offset;
    } else {
      cp1x = from.x + (dx > 0 ? offset : -offset);
      cp1y = from.y;
    }

    if (toPoint === 'top') {
      cp2x = to.x;
      cp2y = to.y - offset;
    } else if (toPoint === 'bottom') {
      cp2x = to.x;
      cp2y = to.y + offset;
    } else {
      cp2x = to.x + (dx > 0 ? -offset : offset);
      cp2y = to.y;
    }
  }

  return `M ${from.x} ${from.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${to.x} ${to.y}`;
}

export function getConnectionMidPoint(fromShape, fromPoint, toShape, toPoint) {
  const from = getConnectionPoint(fromShape, fromPoint);
  const to = getConnectionPoint(toShape, toPoint);

  const dx = to.x - from.x;
  const dy = to.y - from.y;

  let cp1x, cp1y, cp2x, cp2y;

  if (Math.abs(dx) > Math.abs(dy)) {
    const offset = Math.abs(dx) * 0.4;
    if (fromPoint === 'left') {
      cp1x = from.x - offset;
      cp1y = from.y;
    } else if (fromPoint === 'right') {
      cp1x = from.x + offset;
      cp1y = from.y;
    } else {
      cp1x = from.x;
      cp1y = from.y + (dy > 0 ? offset : -offset);
    }

    if (toPoint === 'left') {
      cp2x = to.x - offset;
      cp2y = to.y;
    } else if (toPoint === 'right') {
      cp2x = to.x + offset;
      cp2y = to.y;
    } else {
      cp2x = to.x;
      cp2y = to.y + (dy > 0 ? -offset : offset);
    }
  } else {
    const offset = Math.abs(dy) * 0.4;
    if (fromPoint === 'top') {
      cp1x = from.x;
      cp1y = from.y - offset;
    } else if (fromPoint === 'bottom') {
      cp1x = from.x;
      cp1y = from.y + offset;
    } else {
      cp1x = from.x + (dx > 0 ? offset : -offset);
      cp1y = from.y;
    }

    if (toPoint === 'top') {
      cp2x = to.x;
      cp2y = to.y - offset;
    } else if (toPoint === 'bottom') {
      cp2x = to.x;
      cp2y = to.y + offset;
    } else {
      cp2x = to.x + (dx > 0 ? -offset : offset);
      cp2y = to.y;
    }
  }

  const t = 0.5;
  const t2 = t * t;
  const t3 = t2 * t;
  const u = 1 - t;
  const u2 = u * u;
  const u3 = u2 * u;

  const mx = u3 * from.x + 3 * u2 * t * cp1x + 3 * u * t2 * cp2x + t3 * to.x;
  const my = u3 * from.y + 3 * u2 * t * cp1y + 3 * u * t2 * cp2y + t3 * to.y;

  const tangentX = derivativeBezier(from.x, cp1x, cp2x, to.x, t);
  const tangentY = derivativeBezier(from.y, cp1y, cp2y, to.y, t);

  const length = Math.sqrt(tangentX * tangentX + tangentY * tangentY);
  const nx = tangentX / length;
  const ny = tangentY / length;

  const perpX = -ny;
  const perpY = nx;

  return { mx, my, perpX, perpY };
}

function derivativeBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2);
}
