(function () {
	'use strict';

	const OVERLAY_ID = 'playtest-gate-overlay';

	function isIOS() {
		return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
			(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	}

	function isStandalone() {
		return window.navigator.standalone === true ||
			(window.matchMedia && (
				window.matchMedia('(display-mode: fullscreen)').matches ||
				window.matchMedia('(display-mode: standalone)').matches
			));
	}

	function isNativeFullscreen() {
		return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
	}

	function isFullscreen() {
		return isNativeFullscreen() || isStandalone();
	}

	function canRequestFullscreen() {
		const el = document.documentElement;
		return Boolean(el && (el.requestFullscreen || el.webkitRequestFullscreen)) && !isIOS();
	}

	function isPortrait() {
		return window.innerHeight >= window.innerWidth;
	}

	async function enterFullscreenAndLandscape() {
		const el = document.documentElement;
		try {
			if (el.requestFullscreen) {
				await el.requestFullscreen({ navigationUI: 'hide' });
			} else if (el.webkitRequestFullscreen) {
				el.webkitRequestFullscreen();
			}
		} catch (_) {
			// Ignore rejection; overlay remains active until fullscreen succeeds.
		}
		try {
			if (screen.orientation && screen.orientation.lock) {
				await screen.orientation.lock('landscape');
			}
		} catch (_) {
			// Orientation lock is optional (some browsers require physical rotation).
		}
		setTimeout(function () {
			window.dispatchEvent(new Event('resize'));
			const canvas = document.getElementById('canvas');
			if (canvas && !canvas.inert) canvas.focus();
			updateGate();
		}, 120);
	}

	function injectStyles() {
		if (document.getElementById('playtest-gate-style')) return;
		const style = document.createElement('style');
		style.id = 'playtest-gate-style';
		style.textContent = `
			html, body {
				width: 100%;
				height: 100%;
				overflow: hidden !important;
				overscroll-behavior: none !important;
				background: #000 !important;
				touch-action: none !important;
			}
			#${OVERLAY_ID} {
				position: fixed;
				inset: 0;
				z-index: 99999;
				background: #090c12;
				color: #f3f5f8;
				font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
				display: none;
				align-items: center;
				justify-content: center;
				padding: 24px;
				text-align: center;
				user-select: none;
				-webkit-user-select: none;
				touch-action: manipulation;
			}
			#pg-clock {
				position: fixed;
				top: max(6px, env(safe-area-inset-top));
				left: 50%;
				transform: translateX(-50%);
				z-index: 99998;
				pointer-events: none;
				color: white;
				background: #090c12cf;
				border-radius: 20px;
				padding: 4px 9px;
				font: 600 12px system-ui;
				font-variant-numeric: tabular-nums;
			}
			#${OVERLAY_ID} a.pg-btn {
				display: block;
				box-sizing: border-box;
				text-decoration: none;
			}
			#${OVERLAY_ID} a.pg-btn + a { background: #29354b; margin-top: 8px; }
			@media (max-height: 400px) {
				#${OVERLAY_ID} .pg-icon { display: none; }
				#${OVERLAY_ID} .pg-card { padding: 12px; }
			}
			#${OVERLAY_ID}.visible {
				display: flex;
			}
			#${OVERLAY_ID} .pg-card {
				width: 100%;
				max-width: 390px;
				background: #141923;
				border: 1px solid #2a3447;
				border-radius: 20px;
				padding: 26px 22px;
				box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55);
			}
			#${OVERLAY_ID} .pg-icon {
				width: 56px;
				height: 56px;
				margin: 0 auto 14px;
				border-radius: 16px;
				background: rgba(37, 99, 235, 0.16);
				border: 1px solid rgba(96, 165, 250, 0.35);
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 28px;
			}
			#${OVERLAY_ID} .pg-icon.rotate {
				animation: pg-tilt 1.8s ease-in-out infinite;
			}
			@keyframes pg-tilt {
				0%, 100% { transform: rotate(0deg); }
				45%, 65% { transform: rotate(-90deg); }
			}
			#${OVERLAY_ID} h2 {
				margin: 0 0 8px;
				font-size: 20px;
				font-weight: 700;
				letter-spacing: -0.01em;
			}
			#${OVERLAY_ID} p {
				margin: 0;
				color: #a5b0c0;
				font-size: 14px;
				line-height: 1.5;
			}
			#${OVERLAY_ID} .pg-steps {
				text-align: left;
				margin: 14px 0 0;
				padding: 12px 14px;
				background: #0e121a;
				border: 1px solid #232c3d;
				border-radius: 12px;
				font-size: 13px;
				line-height: 1.65;
				color: #d6dde8;
			}
			#${OVERLAY_ID} .pg-btn {
				margin-top: 18px;
				width: 100%;
				border: 0;
				border-radius: 14px;
				padding: 14px 18px;
				background: #2563eb;
				color: #fff;
				font-size: 16px;
				font-weight: 700;
				cursor: pointer;
			}
			#${OVERLAY_ID} .pg-btn:active {
				transform: scale(0.98);
				background: #1d4ed8;
			}
		`;
		document.head.appendChild(style);
	}

	function ensureOverlay() {
		let overlay = document.getElementById(OVERLAY_ID);
		if (overlay) return overlay;

		overlay = document.createElement('div');
		overlay.id = OVERLAY_ID;
		overlay.innerHTML = `
			<div class="pg-card">
				<div class="pg-icon" id="pg-icon"></div>
				<h2 id="pg-title"></h2>
				<p id="pg-desc"></p>
				<div class="pg-steps" id="pg-steps" style="display:none"></div>
				<button class="pg-btn" id="pg-btn" type="button" style="display:none"></button>
			</div>
		`;

		const stop = function (e) {
			if (overlay.classList.contains('visible')) {
				e.stopPropagation();
			}
		};
		overlay.addEventListener('touchstart', stop, { passive: true });
		overlay.addEventListener('pointerdown', stop);
		overlay.addEventListener('click', function (e) {
			if (!finished && canRequestFullscreen()) {
				e.preventDefault();
				e.stopPropagation();
				enterFullscreenAndLandscape();
			}
		});

		document.body.appendChild(overlay);
		return overlay;
	}

	const key = 'demo-ms:' + location.pathname.replace(/index[.]html$/, '');
	let remaining = 300000;
	let started = null;
	let finished = false;
	let suspended = false;
	let interval;
	const clock = document.createElement('div');
	clock.id = 'pg-clock';
	clock.hidden = true;

	function updateGate() {
		if (finished) return;
		const now = performance.now();
		if (started !== null) remaining = Math.max(0, remaining - (now - started));
		let storageError = false;
		try {
			const saved = localStorage.getItem(key);
			if (saved !== null) remaining = Math.min(remaining, Number(saved));
			if (!Number.isFinite(remaining) || remaining < 0) remaining = 0;
			if (saved !== String(remaining)) localStorage.setItem(key, String(remaining));
		} catch {
			storageError = true;
		}

		const overlay = ensureOverlay();
		const canvas = document.getElementById('canvas');
		const blocked = storageError || remaining === 0 || isPortrait() || !isFullscreen();
		if (canvas) {
			canvas.inert = blocked;
			canvas.style.pointerEvents = blocked ? 'none' : '';
			if (blocked && document.pointerLockElement) document.exitPointerLock();
		}
		const active = !blocked && !document.hidden && !suspended && !document.getElementById('status');
		started = active ? now : null;
		clock.hidden = !active;
		if (active) {
			const seconds = Math.ceil(remaining / 1000);
			const label = 'Demo ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
			if (clock.textContent !== label) clock.textContent = label;
		}

		if (storageError || remaining === 0) {
			finished = true;
			clearInterval(interval);
			const message = storageError
				? '<h2>Storage Required</h2><p>Allow site storage and reload to track your demo time.</p>'
				: '<h2>5-Minute Demo Complete</h2><p>This is just a trial! Thanks for trying the 5-minute demo.</p>';
			overlay.innerHTML = `<div class="pg-card">${message}
				<a class="pg-btn" href="../">More Demos</a>
				<a class="pg-btn" href="../../">GreatestDev Home</a></div>`;
			overlay.classList.add('visible');
			if (typeof engine !== 'undefined') engine.requestQuit?.();
			return;
		}
		if (!blocked) {
			if (overlay.classList.contains('visible') && canvas) canvas.focus();
			overlay.classList.remove('visible');
			return;
		}
		if (!overlay.classList.contains('visible') || overlay.dataset.mode !== gateMode()) showGate();
	}

	function gateMode() {
		return [isPortrait(), isFullscreen(), canRequestFullscreen()].join();
	}

	function showGate() {
		const overlay = ensureOverlay();
		overlay.dataset.mode = gateMode();
		const icon = document.getElementById('pg-icon');
		const title = document.getElementById('pg-title');
		const desc = document.getElementById('pg-desc');
		const steps = document.getElementById('pg-steps');
		const btn = document.getElementById('pg-btn');

		const portrait = isPortrait();
		const full = isFullscreen();
		const canFS = canRequestFullscreen();

		if (!full && !canFS) {
			// iPhone / iPad Safari (not launched from Home Screen)
			icon.className = 'pg-icon';
			icon.textContent = '⛶';
			title.textContent = 'Full Screen Required';
			desc.textContent = 'iPhone Safari hides the address bar only when opened from your Home Screen.';
			steps.style.display = 'block';
			steps.innerHTML =
				'1. Tap the <strong>Share</strong> button in Safari<br>' +
				'2. Tap <strong>Add to Home Screen</strong><br>' +
				'3. Open the game icon from your Home Screen, then rotate sideways';
			btn.style.display = 'none';
			overlay.classList.add('visible');
			return;
		}

		if (portrait) {
			icon.className = 'pg-icon rotate';
			icon.textContent = '📱';
			title.textContent = 'Rotate Your Screen';
			desc.textContent = 'Turn your device sideways (landscape) in full screen to play.';
			steps.style.display = 'none';
			if (canFS) {
				btn.style.display = 'block';
				btn.textContent = 'Go Full Screen & Rotate';
			} else {
				btn.style.display = 'none';
			}
			overlay.classList.add('visible');
			return;
		}

		if (!full) {
			icon.className = 'pg-icon';
			icon.textContent = '⛶';
			title.textContent = 'Full Screen Required';
			desc.textContent = 'Tap below to hide the browser bar and play in full screen.';
			steps.style.display = 'none';
			btn.style.display = 'block';
			btn.textContent = 'Play Full Screen';
			overlay.classList.add('visible');
			return;
		}

		overlay.classList.remove('visible');
	}

	function init() {
		injectStyles();
		document.body.appendChild(clock);
		interval = setInterval(updateGate, 250);
		updateGate();

		window.addEventListener('resize', updateGate);
		window.addEventListener('orientationchange', function () {
			setTimeout(updateGate, 100);
		});
		document.addEventListener('fullscreenchange', updateGate);
		document.addEventListener('webkitfullscreenchange', updateGate);
		document.addEventListener('visibilitychange', updateGate);
		window.addEventListener('pagehide', () => { suspended = true; updateGate(); });
		window.addEventListener('pageshow', () => { suspended = false; updateGate(); });
		window.addEventListener('storage', event => {
			if (event.key === key && event.newValue === '0') updateGate();
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
