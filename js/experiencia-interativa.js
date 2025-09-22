const scene = document.querySelector('[data-parallax-root]');
const layers = document.querySelectorAll('[data-depth]');
const cards = document.querySelectorAll('[data-tilt]');
const dots = document.querySelectorAll('.dot');
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let mouseX = 0;
let mouseY = 0;
let frameId;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function updateParallax(x, y) {
  layers.forEach((layer) => {
    const depth = parseFloat(layer.dataset.depth || '0');
    const translateX = x * depth * 18;
    const translateY = y * depth * 18;

    layer.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
  });
}

scene.addEventListener('pointermove', (event) => {
  const { innerWidth, innerHeight } = window;
  const normalizedX = (event.clientX / innerWidth - 0.5) * 2;
  const normalizedY = (event.clientY / innerHeight - 0.5) * 2;

  mouseX = normalizedX;
  mouseY = normalizedY;

  updateParallax(normalizedX, normalizedY);
});

scene.addEventListener('pointerleave', () => {
  mouseX = 0;
  mouseY = 0;
  updateParallax(0, 0);
});

cards.forEach((card) => {
  function handleMove(event) {
    const cardRect = card.getBoundingClientRect();
    const relativeX = event.clientX - cardRect.left;
    const relativeY = event.clientY - cardRect.top;
    const centerX = cardRect.width / 2;
    const centerY = cardRect.height / 2;

    const rotateX = ((relativeY - centerY) / centerY) * -10;
    const rotateY = ((relativeX - centerX) / centerX) * 10;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    card.style.setProperty('--glow-x', `${(relativeX / cardRect.width) * 100}%`);
    card.style.setProperty('--glow-y', `${(relativeY / cardRect.height) * 100}%`);
  }

  function resetCard() {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
  }

  card.addEventListener('pointermove', handleMove);
  card.addEventListener('pointerleave', resetCard);
});

dots.forEach((dot) => {
  const magneticStrength = 18;

  function handlePointer(event) {
    const rect = dot.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);

    dot.style.transform = `translate(${offsetX / magneticStrength}px, ${offsetY / magneticStrength}px) scale(1.35)`;
  }

  function reset() {
    dot.style.transform = '';
  }

  dot.addEventListener('pointermove', handlePointer);
  dot.addEventListener('pointerleave', reset);
});

const PARTICLE_COUNT = 120;
const particles = [];
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };

function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 2.2 + 0.4,
    velocityX: (Math.random() - 0.5) * 0.6,
    velocityY: (Math.random() - 0.5) * 0.6,
    baseAlpha: Math.random() * 0.5 + 0.2,
  };
}

for (let index = 0; index < PARTICLE_COUNT; index += 1) {
  particles.push(createParticle());
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach((particle) => {
    const dx = particle.x - pointer.x;
    const dy = particle.y - pointer.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxDistance = pointer.active ? 160 : 80;

    if (pointer.active && distance < maxDistance) {
      const force = (maxDistance - distance) / maxDistance;
      const angle = Math.atan2(dy, dx);
      particle.velocityX += Math.cos(angle) * force * 0.4;
      particle.velocityY += Math.sin(angle) * force * 0.4;
    }

    particle.x += particle.velocityX;
    particle.y += particle.velocityY;

    if (particle.x < 0 || particle.x > canvas.width) {
      particle.velocityX *= -1;
    }

    if (particle.y < 0 || particle.y > canvas.height) {
      particle.velocityY *= -1;
    }

    particle.velocityX *= 0.99;
    particle.velocityY *= 0.99;

    const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.radius * 8);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${particle.baseAlpha})`);
    gradient.addColorStop(1, 'rgba(124, 58, 237, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius * 4, 0, Math.PI * 2);
    ctx.fill();
  });

  frameId = requestAnimationFrame(drawParticles);
}

drawParticles();

canvas.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});

canvas.addEventListener('pointerleave', () => {
  pointer.active = false;
});

canvas.addEventListener('click', () => {
  particles.forEach((particle) => {
    particle.velocityX += (Math.random() - 0.5) * 6;
    particle.velocityY += (Math.random() - 0.5) * 6;
  });
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(frameId);
  } else {
    drawParticles();
  }
});

