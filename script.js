const navLinks = document.querySelectorAll('a[href^="#"]');
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (targetId && targetId.startsWith('#')) {
      const target = document.querySelector(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Dynamic background theme switching
const bg = document.getElementById('dynamic-bg');
const sections = [
  { id: 'about', class: 'theme-about' },
  { id: 'education', class: 'theme-education' },
  { id: 'experience', class: 'theme-experience' },
  { id: 'internship', class: 'theme-internship' },
  { id: 'skills', class: 'theme-skills' },
  { id: 'projects', class: 'theme-projects' },
  { id: 'volunteer', class: 'theme-volunteer' },
  { id: 'interests', class: 'theme-interests' },
  { id: 'strengths', class: 'theme-strengths' },
  { id: 'objective', class: 'theme-objective' }
];

const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.45
};

function clearThemes() {
  bg.className = '';
}

function applyTheme(themeClass) {
  if (!bg.classList.contains(themeClass)) {
    bg.className = '';
    void bg.offsetWidth; // force reflow for transition restart
    bg.classList.add(themeClass);
  }
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      const match = sections.find((s) => s.id === id);
      if (match) applyTheme(match.class);
      // reveal animation: add class when element is visible
      entry.target.classList.add('in-view');
    } else {
      // remove reveal when element leaves viewport
      entry.target.classList.remove('in-view');
    }
  });
}, observerOptions);

sections.forEach((s) => {
  const el = document.getElementById(s.id);
  if (el) observer.observe(el);
});

// Add reveal class to common content blocks so they animate on scroll
const toReveal = document.querySelectorAll('.section, .card, .project-card, .experience-card, .skill-group, .hero-card');
toReveal.forEach((el) => {
  el.classList.add('reveal');
  observer.observe(el);
});

// Set initial theme on load
window.addEventListener('load', () => {
  const first = sections[0];
  applyTheme(first.class);
});

// Mobile assembly animation
(function initMobileAnimation(){
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = window.devicePixelRatio || 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  window.addEventListener('resize', resize);
  resize();

  let time = 0;
  const animationCycle = 8;
  let lastTime = performance.now();

  // Circuit node positions
  const nodes = [];
  const numNodes = 8;
  for (let i = 0; i < numNodes; i++) {
    const angle = (i / numNodes) * Math.PI * 2;
    nodes.push({
      x: w * 0.5 + Math.cos(angle) * w * 0.25,
      y: h * 0.5 + Math.sin(angle) * h * 0.25,
      id: i
    });
  }

  function drawCircuitPath(fromNode, toNode, phase, pathIndex) {
    const pathDelay = (pathIndex * 0.08) % 1;
    const adjustedPhase = (phase + pathDelay) % 1;

    // Draw the circuit trace
    ctx.strokeStyle = 'rgba(46, 196, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.lineDashOffset = -adjustedPhase * 100;
    ctx.beginPath();
    ctx.moveTo(fromNode.x, fromNode.y);
    ctx.lineTo(toNode.x, toNode.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw glowing current flow
    const flowProgress = adjustedPhase % 1;
    const glowX = fromNode.x + (toNode.x - fromNode.x) * flowProgress;
    const glowY = fromNode.y + (toNode.y - fromNode.y) * flowProgress;

    // Current particle with glow
    ctx.save();
    const gradient = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 20);
    gradient.addColorStop(0, 'rgba(255, 216, 107, 0.8)');
    gradient.addColorStop(0.5, 'rgba(46, 196, 255, 0.4)');
    gradient.addColorStop(1, 'rgba(46, 196, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(glowX, glowY, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 216, 107, 0.9)';
    ctx.beginPath();
    ctx.arc(glowX, glowY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawNode(node, phase) {
    const pulse = Math.sin(phase * Math.PI * 2 + node.id * 0.5) * 0.5 + 0.5;
    const baseSize = 12;
    const size = baseSize + pulse * 8;

    ctx.save();

    // Outer glow
    ctx.shadowColor = 'rgba(255, 46, 75, 0.6)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = 'rgba(255, 46, 75, 0.4)';
    ctx.beginPath();
    ctx.arc(node.x, node.y, size * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Middle glow
    ctx.shadowColor = 'rgba(46, 196, 255, 0.5)';
    ctx.shadowBlur = 15;
    ctx.fillStyle = 'rgba(46, 196, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, Math.PI * 2);
    ctx.fill();

    // Core node
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCircuit(phase) {
    ctx.save();

    // Draw all circuit paths in sequence
    for (let i = 0; i < nodes.length; i++) {
      const fromNode = nodes[i];
      const toNode = nodes[(i + 1) % nodes.length];
      drawCircuitPath(fromNode, toNode, phase, i);
    }

    // Draw cross-connections
    for (let i = 0; i < nodes.length; i++) {
      const fromNode = nodes[i];
      const toNode = nodes[(i + 2) % nodes.length];
      const fadedPhase = (phase + 0.3) % 1;
      
      ctx.save();
      ctx.globalAlpha = 0.4;
      drawCircuitPath(fromNode, toNode, fadedPhase, i + nodes.length);
      ctx.restore();
    }

    // Draw all nodes
    for (let i = 0; i < nodes.length; i++) {
      drawNode(nodes[i], phase);
    }

    // Draw central hub
    const hubRadius = 30 + Math.sin(phase * Math.PI * 2) * 10;
    const hubPulse = Math.sin(phase * Math.PI * 2 + 1) * 0.5 + 0.5;

    ctx.save();
    ctx.shadowColor = 'rgba(182, 77, 255, 0.8)';
    ctx.shadowBlur = 25;
    
    ctx.fillStyle = 'rgba(182, 77, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, hubRadius * 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(182, 77, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, hubRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 1)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.restore();
  }

  function render(timestamp) {
    const now = timestamp || performance.now();
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    time = (time + dt) % animationCycle;
    const phase = time / animationCycle;

    ctx.clearRect(0, 0, w, h);
    drawCircuit(phase);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
