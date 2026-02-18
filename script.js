// Wait for DOM to load before starting canvas
document.addEventListener("DOMContentLoaded", function () {
  const canvas = document.getElementById("asteroidsCanvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const asteroids = [];
  const stars = []; // NEW: Twinkling stars array

  // Create twinkling stars
  function createStars() {
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 1 + Math.random() * 2,
        brightness: Math.random(),
        maxBrightness: 0.8 + Math.random() * 0.2,
        twinkleSpeed: 0.02 + Math.random() * 0.03,
      });
    }
  }
  createStars();

  function createAsteroid() {
    asteroids.push({
      x: Math.random() * canvas.width,
      y: canvas.height + 100, // Start lower for bigger asteroids
      vx: (Math.random() - 0.5) * 80, // Slightly slower for visibility
      vy: -Math.random() * 60 - 15,
      life: 1,
      maxLife: 1.2 + Math.random() * 0.6,
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. NEBULA BACKGROUND
    const gradient = ctx.createRadialGradient(
      canvas.width * 0.2,
      canvas.height * 0.8,
      0,
      canvas.width * 0.2,
      canvas.height * 0.8,
      400,
    );
    gradient.addColorStop(0, "rgba(120, 119, 198, 0.25)");
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. TWINKLING STARS (NEW!)
    ctx.shadowBlur = 0;
    stars.forEach((star) => {
      star.brightness += (Math.random() - 0.5) * star.twinkleSpeed;
      star.brightness = Math.max(
        0.1,
        Math.min(star.maxBrightness, star.brightness),
      );

      ctx.save();
      ctx.globalAlpha = star.brightness;
      ctx.shadowBlur = star.size * 10;
      ctx.shadowColor = "#ffffff";

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
    });

    // 3. LARGER FIERY ASTEROIDS
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.x += a.vx * 0.016;
      a.y += a.vy * 0.016;
      a.life -= 0.01 / a.maxLife;

      if (a.life <= 0 || a.y < -100 || a.x < -100 || a.x > canvas.width + 100) {
        asteroids.splice(i, 1);
        continue;
      }

      // BIGGER asteroid core (doubled size!)
      const glow = a.life * 50; // Bigger glow
      ctx.shadowBlur = glow;
      ctx.shadowColor = "#ff8800";
      ctx.beginPath();
      ctx.arc(a.x, a.y, 6 + a.life * 4, 0, Math.PI * 2); // LARGER: 6-10px
      ctx.fillStyle = "#ffaa00";
      ctx.fill();

      // Bigger fire trail
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(255, 140, 0, ${a.life})`;
      ctx.lineWidth = 4; // THICKER trail
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x - a.vx * 5, a.y - a.vy * 5); // Longer trail
      ctx.stroke();

      // MORE fire particles
      for (let p = 0; p < 6; p++) {
        // Doubled particles
        ctx.beginPath();
        ctx.arc(
          a.x - a.vx * (0.8 + Math.random() * 1.5),
          a.y - a.vy * (0.8 + Math.random() * 1.5),
          1.5 + Math.random() * 2, // Bigger sparks
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = `rgba(255, ${80 + Math.random() * 120}, 0, ${a.life * 0.9})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#ff4400";
        ctx.fill();
      }
    }

    requestAnimationFrame(animate);
  }

  // Spawn MORE asteroids + stars
  setInterval(createAsteroid, 500); // Faster spawn
  setInterval(createAsteroid, 900);
  createStars(); // Initial starfield

  animate();
});

// Navigation functions (unchanged)
function toggleSideNav() {
  const sideNav = document.getElementById("sideNav");
  sideNav.classList.toggle("active");
}

document.addEventListener("click", function (e) {
  const sideNav = document.querySelector("#sideNav");
  const toggle = document.querySelector(".mobile-toggle");
  if (!sideNav?.contains(e.target) && !toggle?.contains(e.target)) {
    sideNav?.classList.remove("active");
  }
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    document.getElementById("sideNav").classList.remove("active");
  });
});
