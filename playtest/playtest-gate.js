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
		return window.innerHeight > window.innerWidth;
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
			if (canvas) canvas.focus();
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
				background: rgba(9, 12, 18, 0.96);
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
			if (canRequestFullscreen()) {
				e.preventDefault();
				e.stopPropagation();
				enterFullscreenAndLandscape();
			}
		});

		document.body.appendChild(overlay);
		return overlay;
	}

	function updateGate() {
		const overlay = ensureOverlay();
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
		ensureOverlay();
		updateGate();

		window.addEventListener('resize', updateGate);
		window.addEventListener('orientationchange', function () {
			setTimeout(updateGate, 100);
		});
		document.addEventListener('fullscreenchange', updateGate);
		document.addEventListener('webkitfullscreenchange', updateGate);
		document.addEventListener('visibilitychange', function () {
			if (!document.hidden) setTimeout(updateGate, 100);
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
