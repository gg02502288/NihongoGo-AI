// 支援平板觸控筆（Apple Pencil / Stylus）、手指與滑鼠的高 DPI 手寫描紅畫布

export class HandwritingCanvas {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.isDrawing = false;
    this.strokes = [];
    this.currentStroke = [];
    this.strokeColor = '#1f2937';
    this.lineWidth = 10;

    this.resize();
    this.bindEvents();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.redraw();
  }

  getPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.canvas.setPointerCapture?.(e.pointerId);
      this.isDrawing = true;
      const pt = this.getPoint(e);
      this.currentStroke = [pt];
      this.drawDot(pt);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      const pt = this.getPoint(e);
      const prev = this.currentStroke[this.currentStroke.length - 1];
      this.currentStroke.push(pt);
      this.drawSegment(prev, pt);
    });

    const endStroke = (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      this.isDrawing = false;
      if (this.currentStroke.length > 0) {
        this.strokes.push(this.currentStroke);
        this.currentStroke = [];
      }
    };

    this.canvas.addEventListener('pointerup', endStroke);
    this.canvas.addEventListener('pointercancel', endStroke);
  }

  drawDot(pt) {
    this.ctx.fillStyle = this.strokeColor;
    this.ctx.beginPath();
    this.ctx.arc(pt.x, pt.y, this.lineWidth / 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawSegment(p1, p2) {
    this.ctx.strokeStyle = this.strokeColor;
    this.ctx.lineWidth = this.lineWidth;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(p1.x, p1.y);
    this.ctx.lineTo(p2.x, p2.y);
    this.ctx.stroke();
  }

  redraw() {
    const rect = this.canvas.getBoundingClientRect();
    this.ctx.clearRect(0, 0, rect.width, rect.height);
    for (const stroke of this.strokes) {
      if (stroke.length === 1) {
        this.drawDot(stroke[0]);
      } else {
        for (let i = 1; i < stroke.length; i++) {
          this.drawSegment(stroke[i - 1], stroke[i]);
        }
      }
    }
  }

  undo() {
    this.strokes.pop();
    this.redraw();
  }

  clear() {
    this.strokes = [];
    this.currentStroke = [];
    this.redraw();
  }
}
