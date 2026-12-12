// Drawing primitives shared by the illustrated board and the expedition journal.
export const TAU = Math.PI * 2;
export const ink = '#093f3c', gold = '#ffcf68', paper = '#fff3cd';
export const serif = '"Times New Roman", "Liberation Serif", serif';
export const sans = '"Arial", "Liberation Sans", sans-serif';

export function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas.getContext('2d');
}

export function shade(c, x1, y1, x2, y2, ...colors) {
  const paint = c.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((v, i) => paint.addColorStop(i / (colors.length - 1), v));
  return paint;
}

export function glow(c, x, y, r, ...colors) {
  const paint = c.createRadialGradient(x, y, 0, x, y, r);
  colors.forEach((v, i) => paint.addColorStop(i / (colors.length - 1), v));
  disc(c, x, y, r, paint);
}

export function paint(c, fill, stroke, width) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width || 1;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

export function box(c, x, y, w, h, fill, radius = 0, stroke, width) {
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  paint(c, fill, stroke, width);
}

export function disc(c, x, y, r, fill, stroke, width) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  paint(c, fill, stroke, width);
}

export function oval(c, x, y, w, h, fill, stroke, width) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, TAU);
  paint(c, fill, stroke, width);
}

export function poly(c, coords, fill, stroke, width) {
  c.beginPath();
  c.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
  c.closePath();
  paint(c, fill, stroke, width);
}

export function line(c, coords, stroke, width = 1) {
  c.beginPath();
  c.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
  paint(c, null, stroke, width);
}

export function path(c, data, fill, stroke, width = 1) {
  const shape = new Path2D(data);
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

export function diamond(c, x, y, w, h, fill, stroke, width) {
  poly(c, [x, y-h, x+w, y, x, y+h, x-w, y], fill, stroke, width);
}

export function label(c, text, x, y, size, color, options = {}) {
  const { font = sans, weight = 700, align = 'center', spacing = 0, outline, width, max = 1280 } = options;
  c.font = weight + ' ' + size + 'px ' + font;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.letterSpacing = spacing + 'px';
  if (outline) {
    c.lineWidth = width || 3;
    c.strokeStyle = outline;
    c.strokeText(text, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(text, x, y, max);
  c.letterSpacing = '0px';
}

export function star(c, x, y, r, color = '#fff9bc', ratio = 1) {
  c.save();
  c.translate(x, y);
  c.scale(r * ratio, r);
  path(c, 'M0 -1 Q.08 -.12 .79 0 Q.1 .1 0 1 Q-.1 .12 -.79 0 Q-.08 -.1 0 -1', color);
  c.restore();
}

export function bevel(c, x, y, w, h, cut, fill, stroke, width) {
  poly(c, [x+cut,y,x+w-cut,y,x+w,y+cut,x+w,y+h-cut,x+w-cut,y+h,x+cut,y+h,x,y+h-cut,x,y+cut],
    fill, stroke, width);
}

export function shadow(c, color, blur = 0, y = 0, x = 0) {
  c.shadowColor = color;
  c.shadowBlur = blur;
  c.shadowOffsetY = y;
  c.shadowOffsetX = x;
}
