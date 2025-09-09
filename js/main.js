
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const window_height = window.innerHeight;
const window_width  = window.innerWidth;
canvas.height = window_height;
canvas.width  = window_width;
canvas.style.background = "#ff8";

class Circle {
  constructor(x, y, radius, color, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.baseColor = color;
    this.text = text;
    this.speed = speed;
    this.dx = (Math.random() < 0.5 ? -1 : 1) * this.speed;
    this.dy = (Math.random() < 0.5 ? -1 : 1) * this.speed;
    this.flashUntil = 0;
  }

  setFlash(ms = 180) {
    this.flashUntil = performance.now() + ms;
  }

  draw(context) {
    const now = performance.now();
    const strokeColor = (now < this.flashUntil) ? "red" : this.baseColor;

    context.beginPath();
    context.strokeStyle = strokeColor;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "16px Arial";
    context.fillText(this.text, this.posX, this.posY);
    context.lineWidth = 2;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.stroke();
    context.closePath();
  }

  update(context) {
    if ((this.posX + this.radius) > window_width || (this.posX - this.radius) < 0) {
      this.dx = -this.dx;
    }
    if ((this.posY + this.radius) > window_height || (this.posY - this.radius) < 0) {
      this.dy = -this.dy;
    }
    this.posX += this.dx;
    this.posY += this.dy;
    this.draw(context);
  }
}

// Detectar colisión entre dos círculos
function detectCollision(c1, c2) {
  const dx = c2.posX - c1.posX;
  const dy = c2.posY - c1.posY;
  const dist = Math.hypot(dx, dy);
  return dist < (c1.radius + c2.radius);
}

// Resolver colisión (rebote simple)
function resolveCollision(c1, c2) {
  let dx = c2.posX - c1.posX;
  let dy = c2.posY - c1.posY;
  let dist = Math.hypot(dx, dy) || 1;
  let nx = dx / dist;
  let ny = dy / dist;

  const overlap = (c1.radius + c2.radius) - dist;
  const sep = overlap / 2;
  c1.posX -= nx * sep;
  c1.posY -= ny * sep;
  c2.posX += nx * sep;
  c2.posY += ny * sep;

  const kx = c1.dx - c2.dx;
  const ky = c1.dy - c2.dy;
  const p = 2 * (nx * kx + ny * ky) / 2;

  c1.dx -= p * nx;
  c1.dy -= p * ny;
  c2.dx += p * nx;
  c2.dy += p * ny;
}

// ---- Crear N círculos ----
const N = 10; // 👈 cantidad de círculos
const circles = [];

for (let i = 0; i < N; i++) {
  const radius = Math.floor(Math.random() * 40) + 20;
  const x = Math.random() * (window_width - radius * 2) + radius;
  const y = Math.random() * (window_height - radius * 2) + radius;
  const speed = Math.floor(Math.random() * 3) + 5; // más rápidos
  const color = `hsl(${Math.random() * 360}, 80%, 50%)`; // colores random
  circles.push(new Circle(x, y, radius, color, (i + 1).toString(), speed));
}

// ---- Animación ----
function updateAll() {
  requestAnimationFrame(updateAll);
  ctx.clearRect(0, 0, window_width, window_height);

  // Actualizar todos
  circles.forEach(c => c.update(ctx));

  // Detectar colisiones entre pares
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      if (detectCollision(circles[i], circles[j])) {
        resolveCollision(circles[i], circles[j]);
        circles[i].setFlash(200);
        circles[j].setFlash(200);
      }
    }
  }
}

updateAll();

