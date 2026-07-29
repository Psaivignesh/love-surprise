/* ==========================================================================
   LUXURY ROMANTIC SURPRISE - JAVASCRIPT ENGINE
   Handles particle canvases, multi-step flow, audio, video events,
   typewriter effect, rose petals, fireworks & heart rain.
   ========================================================================== */

(function () {
    // Configuration & State
    let currentStep = 1;
    let typewriterTimeout = null;
    let audioInstance = null;
    let bgParticlesRunning = true;
    let fxActive = false;
    let activeFxType = null; // 'petals', 'fireworks', 'heartrain'

    // Particle & FX Arrays
    let bgParticles = [];
    let fxParticles = [];

    window.initRomanticApp = function (config) {
        window.APP_CONFIG = config;

        // Initialize Background Music
        if (config.BACKGROUND_MUSIC && config.BACKGROUND_MUSIC !== "Replace") {
            audioInstance = new Audio(config.BACKGROUND_MUSIC);
            audioInstance.loop = true;
            audioInstance.volume = 0.5;
        }

        // Initialize Canvases
        initBgCanvas();
        initFxCanvas();

        // Setup Step Event Listeners
        setupEventListeners();
    };

    /* ==========================================
       BACKGROUND FLOATING PARTICLES CANVAS
       ========================================== */
    function initBgCanvas() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        // Spawn background glowing particles & floating hearts
        const count = Math.min(50, Math.floor(window.innerWidth / 20));
        bgParticles = [];
        for (let i = 0; i < count; i++) {
            bgParticles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 3 + 1,
                speedY: Math.random() * 0.8 + 0.2,
                speedX: (Math.random() - 0.5) * 0.4,
                opacity: Math.random() * 0.6 + 0.2,
                pulse: Math.random() * 0.02,
                isHeart: Math.random() < 0.25
            });
        }

        function drawHeart(ctx, x, y, size, color) {
            ctx.save();
            ctx.beginPath();
            ctx.fillStyle = color;
            ctx.translate(x, y);
            ctx.scale(size / 10, size / 10);
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-5, -5, -10, 0, 0, 10);
            ctx.bezierCurveTo(10, 0, 5, -5, 0, 0);
            ctx.fill();
            ctx.restore();
        }

        function render() {
            if (!bgParticlesRunning) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            bgParticles.forEach(p => {
                p.y -= p.speedY;
                p.x += p.speedX;
                p.opacity += Math.sin(Date.now() * 0.002 + p.x) * 0.005;
                if (p.opacity > 0.8) p.opacity = 0.8;
                if (p.opacity < 0.2) p.opacity = 0.2;

                if (p.y < -20) {
                    p.y = canvas.height + 20;
                    p.x = Math.random() * canvas.width;
                }

                if (p.isHeart) {
                    drawHeart(ctx, p.x, p.y, p.size * 2.2, `rgba(255, 77, 109, ${p.opacity})`);
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(255, 235, 240, ${p.opacity})`;
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = 'rgba(230, 0, 51, 0.8)';
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }
            });

            requestAnimationFrame(render);
        }
        render();
    }

    /* ==========================================
       SPECIAL FX CANVAS (Petals, Fireworks, Heart Rain)
       ========================================== */
    function initFxCanvas() {
        const canvas = document.getElementById('fx-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        function renderFx() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (fxActive) {
                for (let i = fxParticles.length - 1; i >= 0; i--) {
                    const p = fxParticles[i];
                    p.update();
                    p.draw(ctx);
                    if (p.dead) {
                        fxParticles.splice(i, 1);
                    }
                }

                if (activeFxType === 'petals' && fxParticles.length < 40) {
                    fxParticles.push(new Petal(canvas.width, canvas.height));
                } else if (activeFxType === 'heartrain' && fxParticles.length < 60) {
                    fxParticles.push(new RainHeart(canvas.width, canvas.height));
                }
            }

            requestAnimationFrame(renderFx);
        }
        renderFx();
    }

    // Petal Particle Class
    class Petal {
        constructor(w, h) {
            this.w = w;
            this.h = h;
            this.x = Math.random() * w;
            this.y = -20;
            this.size = Math.random() * 12 + 10;
            this.speedY = Math.random() * 2 + 1.2;
            this.speedX = Math.random() * 1.5 - 0.75;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 0.04;
            this.opacity = Math.random() * 0.6 + 0.4;
            this.dead = false;
        }
        update() {
            this.y += this.speedY;
            this.x += Math.sin(this.y * 0.01) + this.speedX;
            this.rotation += this.rotSpeed;
            if (this.y > this.h + 30) this.dead = true;
        }
        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillStyle = `rgba(230, 0, 51, ${this.opacity})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size, this.size / 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Rain Heart Particle Class
    class RainHeart {
        constructor(w, h) {
            this.w = w;
            this.h = h;
            this.x = Math.random() * w;
            this.y = -30;
            this.size = Math.random() * 18 + 12;
            this.speedY = Math.random() * 3 + 2;
            this.speedX = (Math.random() - 0.5) * 1;
            this.opacity = Math.random() * 0.7 + 0.3;
            this.dead = false;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            if (this.y > this.h + 40) this.dead = true;
        }
        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.scale(this.size / 10, this.size / 10);
            ctx.fillStyle = `rgba(255, 77, 109, ${this.opacity})`;
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'rgba(230, 0, 51, 0.9)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-5, -5, -10, 0, 0, 10);
            ctx.bezierCurveTo(10, 0, 5, -5, 0, 0);
            ctx.fill();
            ctx.restore();
        }
    }

    // Firework Explosion Particle
    class FireworkParticle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 7 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.size = Math.random() * 3.5 + 2;
            this.color = color;
            this.opacity = 1;
            this.decay = Math.random() * 0.02 + 0.015;
            this.dead = false;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += 0.08;
            this.opacity -= this.decay;
            if (this.opacity <= 0) this.dead = true;
        }
        draw(ctx) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 12;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function triggerFireworks() {
        const colors = ['#ff4d6d', '#ff85a1', '#ffffff', '#e60033', '#ffd700'];
        const w = window.innerWidth;
        const h = window.innerHeight;

        for (let burst = 0; burst < 5; burst++) {
            setTimeout(() => {
                const bx = Math.random() * (w * 0.8) + w * 0.1;
                const by = Math.random() * (h * 0.5) + h * 0.1;
                const color = colors[Math.floor(Math.random() * colors.length)];
                for (let i = 0; i < 45; i++) {
                    fxParticles.push(new FireworkParticle(bx, by, color));
                }
            }, burst * 350);
        }
    }

    /* ==========================================
       FLOW & NAVIGATION CONTROLLER
       ========================================== */
    window.goToStep = function (stepNum) {
        const currentPane = document.getElementById(`step-${currentStep}`);
        const nextPane = document.getElementById(`step-${stepNum}`);

        if (currentPane) {
            currentPane.classList.add('fade-out');
            setTimeout(() => {
                currentPane.classList.remove('active', 'fade-out');
            }, 600);
        }

        setTimeout(() => {
            currentStep = stepNum;
            if (nextPane) {
                nextPane.classList.add('active');
            }
            onStepActivated(stepNum);
        }, 500);
    };

    function onStepActivated(step) {
        if (step === 2) {
            startCountdown();
        } else if (step === 3) {
            initVideoPlayer('memory-video', 'memory-video-overlay', null);
        } else if (step === 4) {
            startTypewriter();
        } else if (step === 5) {
            fxActive = true;
            activeFxType = 'petals';
            triggerFireworks();
        } else if (step === 7) {
            fxActive = true;
            activeFxType = 'heartrain';
            triggerFireworks();
        }
    }

    function setupEventListeners() {
        document.addEventListener('click', function startAudio() {
            if (audioInstance && audioInstance.paused) {
                audioInstance.play().catch(() => {});
            }
            document.removeEventListener('click', startAudio);
        }, { once: true });
    }

    /* ==========================================
       STEP 2: COUNTDOWN LOGIC
       ========================================== */
    function startCountdown() {
        const numElem = document.getElementById('countdown-num');
        if (!numElem) return;
        let val = 3;
        numElem.textContent = val;

        const timer = setInterval(() => {
            val--;
            if (val > 0) {
                numElem.textContent = val;
            } else {
                clearInterval(timer);
                window.goToStep(3);
            }
        }, 1000);
    }

    /* ==========================================
       VIDEO PLAYERS LOGIC (Step 3)
       ========================================== */
    function initVideoPlayer(videoId, overlayId, nextStepOnEnded) {
        const video = document.getElementById(videoId);
        const overlay = document.getElementById(overlayId);
        if (!video) return;

        video.muted = false;

        const playPromise = video.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                if (overlay) overlay.style.display = 'none';
            }).catch(() => {
                if (overlay) overlay.style.display = 'flex';
            });
        }

        if (nextStepOnEnded) {
            video.onended = function () {
                window.goToStep(nextStepOnEnded);
            };
        }

        if (overlay) {
            overlay.onclick = function () {
                video.muted = false;
                video.play();
                overlay.style.display = 'none';
            };
        }
    }

    /* ==========================================
       STEP 5: TYPEWRITER LOGIC
       ========================================== */
    function startTypewriter() {
        const textElem = document.getElementById('typewriter-text');
        const btnElem = document.getElementById('letter-next-btn');
        if (!textElem) return;

        const message = window.APP_CONFIG.LOVE_MESSAGE || "";
        textElem.textContent = "";
        if (btnElem) btnElem.style.display = 'none';

        let index = 0;
        function typeNextChar() {
            if (index < message.length) {
                textElem.textContent += message.charAt(index);
                index++;
                typewriterTimeout = setTimeout(typeNextChar, 35);
            } else {
                if (btnElem) {
                    btnElem.style.display = 'inline-flex';
                    btnElem.style.animation = 'fadeIn 0.8s ease forward';
                }
            }
        }
        typeNextChar();
    }
})();
