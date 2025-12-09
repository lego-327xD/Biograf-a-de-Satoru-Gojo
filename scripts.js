/* Partículas + micro-interacciones: copia este archivo en js/scripts.js */
(function(){
  // --- Canvas particles ---
  const canvas = document.getElementById('particles');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  if(!canvas || !ctx) return;

  let w = innerWidth, h = innerHeight;
  let particles = [];

  function resize(){
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    initParticles();
  }
  window.addEventListener('resize', debounce(resize, 120));
  resize();

  function rand(min,max){ return Math.random()*(max-min)+min }

  function initParticles(){
    particles = [];
    const area = w * h;
    const count = Math.max(24, Math.round(area / 9000)); // escala con pantalla
    for(let i=0;i<count;i++){
      particles.push({
        x: rand(0,w),
        y: rand(0,h),
        r: rand(0.6,3.4),
        vx: rand(-0.2,0.2),
        vy: rand(-0.08,0.08),
        a: rand(0.06,0.28)
      });
    }
  }

  function draw(){
    ctx.clearRect(0,0,w,h);

    // sutil gradiente
    const g = ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'rgba(0,0,0,0.0)');
    g.addColorStop(1,'rgba(0,0,0,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    // draw particles
    for(let p of particles){
      p.x += p.vx;
      p.y += p.vy;

      if(p.x < -30) p.x = w + 30;
      if(p.x > w + 30) p.x = -30;
      if(p.y < -30) p.y = h + 30;
      if(p.y > h + 30) p.y = -30;

      // glow dot
      ctx.beginPath();
      ctx.fillStyle = `rgba(0,170,255,${p.a})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();

      // small tail
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx*6, p.y - p.vy*6);
      ctx.lineTo(p.x, p.y);
      ctx.lineWidth = Math.max(0.4, p.r/2);
      ctx.strokeStyle = `rgba(0,170,255,${p.a*0.36})`;
      ctx.stroke();
    }

    // connect nearby
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if(d < 140){
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,170,255,${0.03 * (1 - d/140)})`;
          ctx.lineWidth = 1;
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();

  // --- Button ripple effect ---
  document.addEventListener('click', function(e){
    const el = e.target.closest('.cta, .nav-link, .btn-back, .card');
    if(!el) return;
    const rect = el.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top = (e.clientY - rect.top) + 'px';
    ripple.style.width = '12px';
    ripple.style.height = '12px';
    ripple.style.background = 'rgba(0,170,255,0.16)';
    ripple.style.pointerEvents = 'none';
    ripple.style.position = 'absolute';
    ripple.style.borderRadius = '50%';
    ripple.style.transform = 'translate(-50%,-50%) scale(0.2)';
    ripple.style.transition = 'transform .6s ease-out, opacity .6s ease-out';
    el.style.position = el.style.position || 'relative';
    el.appendChild(ripple);
    requestAnimationFrame(()=> {
      ripple.style.transform = 'translate(-50%,-50%) scale(20)';
      ripple.style.opacity = '0';
    });
    setTimeout(()=> ripple.remove(),650);
  }, false);

  // tiny debounce util
  function debounce(fn,t){ let to; return function(){ clearTimeout(to); to = setTimeout(()=>fn.apply(this,arguments), t); } }

})();


// Animación de aparición por scroll
const elements = document.querySelectorAll('.scroll-anim');

function checkScroll() {
    elements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 80) {
            el.classList.add('visible');
        }
    });
}

window.addEventListener('scroll', checkScroll);
window.addEventListener('load', checkScroll);


// Loader desaparece al terminar la carga
window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    if (!loader) return;
    loader.style.opacity = "10";
    loader.style.transition = "10s ease";
    setTimeout(() => { loader.style.display = "none"; }, 2500);
});

document.addEventListener('DOMContentLoaded', () => {
  const imgs = Array.from(document.querySelectorAll('.peleas-img'));
  if (!imgs.length) {
    console.warn('No se encontraron imágenes con la clase .peleas-img. Revisa que las etiquetas <img> estén en la sección "peleas".');
    return;
  }

  // Preload GIFs para que no se vea lag al pasar el cursor
  imgs.forEach(img => {
    const gif = img.dataset.gif;
    const stat = img.dataset.static;
    if (!gif || !stat) {
      console.warn('Falta data-gif o data-static en:', img);
      return;
    }
    // Preload gif
    const pre = new Image();
    pre.src = gif;
  });

  imgs.forEach(img => {
    const gif = img.dataset.gif;
    const stat = img.dataset.static;

    // Protección: si el src ya es el gif (por algún motivo), no rompas nada
    img.addEventListener('mouseenter', () => {
      if (!gif) return;
      img.dataset._prev = img.src; // guarda por si acaso
      img.src = gif;
    });

    img.addEventListener('mouseleave', () => {
      // vuelve a la imagen estática registrada
      if (stat) {
        img.src = stat;
      } else if (img.dataset._prev) {
        img.src = img.dataset._prev;
      }
    });

    // Para dispositivos táctiles: al tocar cambia una vez (opcional)
    img.addEventListener('touchstart', (e) => {
      if (!gif) return;
      // evita que el toque haga scroll inmediato
      e.preventDefault();
      img.src = img.src === gif ? stat : gif;
    }, { passive: false });
  });
});

