/* Feel Web Apps — Shared Navigation Hub, Theme Sync & Page Info Shell */
(function (window, document) {
    'use strict';

    // Apply TH Sarabun PSK + Seamless Cross-Page Transitions globally across all pages
    if (!document.getElementById('feel-global-font-style')) {
        var fontStyle = document.createElement('style');
        fontStyle.id = 'feel-global-font-style';
        fontStyle.textContent =
            "@view-transition { navigation: auto; }" +
            "::view-transition-old(root) { animation: feelPtOut 0.24s cubic-bezier(0.22, 1, 0.36, 1) both; }" +
            "::view-transition-new(root) { animation: feelPtIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }" +
            "@keyframes feelPtOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-6px); } }" +
            "@keyframes feelPtIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }" +
            "html.feel-pt-leave body { opacity: 0; transform: translateY(-6px); transition: opacity 0.18s ease, transform 0.18s ease; }" +
            "@keyframes feelPtEnter { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }" +
            "html.feel-pt-enter body { animation: feelPtEnter 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }" +
            "@media (prefers-reduced-motion: reduce) { ::view-transition-old(root), ::view-transition-new(root), html.feel-pt-enter body { animation: none !important; } html.feel-pt-leave body { transition: none !important; opacity: 1 !important; transform: none !important; } }" +
            "body, h1, h2, h3, h4, h5, h6, p, a, button, input, textarea, select, .font-heading, .font-sans {" +
            " font-family: 'TH Sarabun PSK', 'THSarabunNew', 'Sarabun', system-ui, sans-serif !important; }" +
            " code, pre, kbd, .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important; }";
        (document.head || document.documentElement).appendChild(fontStyle);
    }

    // Smooth page transition fallback for browsers without native MPA View Transitions
    (function initSeamlessPageTransitions() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var hasNativeVT = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name', 'none');
        if (!hasNativeVT) {
            document.documentElement.classList.add('feel-pt-enter');
            setTimeout(function () { document.documentElement.classList.remove('feel-pt-enter'); }, 360);
        }
        window.addEventListener('pageshow', function () {
            document.documentElement.classList.remove('feel-pt-leave');
        });
        document.addEventListener('click', function (e) {
            if (hasNativeVT || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
            if (!a) return;
            if (a.target === '_blank' || a.hasAttribute('download')) return;
            var href = a.getAttribute('href') || '';
            if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
            try {
                var url = new URL(href, window.location.href);
                if (url.origin !== window.location.origin) return;
                if (url.pathname === window.location.pathname && url.hash) return;
                e.preventDefault();
                document.documentElement.classList.add('feel-pt-leave');
                setTimeout(function () { window.location.href = url.href; }, 170);
            } catch (_) {}
        });
    })();

    // Interactive Edge-Pull / Hand-Drag Gesture to pull Next / Previous page into view
    (function initEdgePullNavigation() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        var pullCss = document.createElement('style');
        pullCss.id = 'feel-edge-pull-style';
        pullCss.textContent =
            ".feel-pull-handle{position:fixed;top:50%;transform:translateY(-50%);z-index:9990;width:18px;height:86px;display:flex;align-items:center;justify-content:center;cursor:grab;user-select:none;touch-action:none;opacity:.42;transition:opacity .2s ease,width .2s ease}" +
            ".feel-pull-handle:hover{opacity:.95;width:24px}" +
            ".feel-pull-handle:active{cursor:grabbing}" +
            ".feel-pull-handle.left{left:0;border-radius:0 12px 12px 0;background:rgba(17,17,17,.75);color:#fff}" +
            ".feel-pull-handle.right{right:0;border-radius:12px 0 0 12px;background:rgba(17,17,17,.75);color:#fff}" +
            ".dark .feel-pull-handle{background:rgba(247,247,245,.82);color:#111}" +
            ".feel-pull-curtain{position:fixed;top:0;bottom:0;width:280px;max-width:78vw;z-index:9995;pointer-events:none;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(247,247,245,.96);color:#111;backdrop-filter:blur(16px);box-shadow:0 0 40px rgba(0,0,0,.18);transition:opacity .15s ease;opacity:0}" +
            ".dark .feel-pull-curtain{background:rgba(20,20,19,.96);color:#f5f5f3;box-shadow:0 0 40px rgba(0,0,0,.55)}" +
            ".feel-pull-curtain.left{left:0;transform:translateX(-100%);border-right:1px solid rgba(17,17,17,.12)}" +
            ".feel-pull-curtain.right{right:0;transform:translateX(100%);border-left:1px solid rgba(17,17,17,.12)}" +
            ".feel-pull-pill{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:16px 20px;border-radius:18px;border:1px solid rgba(17,17,17,.12);background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.08);transition:transform .18s ease,background .18s ease,color .18s ease}" +
            ".dark .feel-pull-pill{background:#1f1f1e;border-color:rgba(255,255,255,.14)}" +
            ".feel-pull-curtain.ready .feel-pull-pill{background:#111;color:#fff;transform:scale(1.04)}" +
            ".dark .feel-pull-curtain.ready .feel-pull-pill{background:#f7f7f5;color:#111}";
        (document.head || document.documentElement).appendChild(pullCss);

        document.addEventListener('DOMContentLoaded', function () {
            var pages = [{ file: 'index.html', title: 'หน้าหลัก Portfolio' }].concat(APPS.map(function (a) {
                return { file: a.file, title: a.title };
            }));
            var idx = pages.findIndex(function (p) { return p.file === currentFile; });
            if (idx < 0) idx = 0;
            var prevPage = pages[(idx - 1 + pages.length) % pages.length];
            var nextPage = pages[(idx + 1) % pages.length];

            var leftHandle = document.createElement('div');
            leftHandle.className = 'feel-pull-handle left';
            leftHandle.title = 'ลากไปขวาเพื่อดึงหน้าก่อนหน้า: ' + prevPage.title;
            leftHandle.innerHTML = '<i class="fa-solid fa-chevron-right" style="font-size:10px"></i>';

            var rightHandle = document.createElement('div');
            rightHandle.className = 'feel-pull-handle right';
            rightHandle.title = 'ลากไปซ้ายเพื่อดึงหน้าถัดไป: ' + nextPage.title;
            rightHandle.innerHTML = '<i class="fa-solid fa-chevron-left" style="font-size:10px"></i>';

            var curtain = document.createElement('div');
            curtain.className = 'feel-pull-curtain right';
            curtain.innerHTML = '<div class="feel-pull-pill"><span class="feel-pull-sub" style="font-size:12px;opacity:.7">ดึงค้างไว้เพื่อเปิดหน้า</span><strong class="feel-pull-title" style="font-size:16px"></strong></div>';

            document.body.appendChild(leftHandle);
            document.body.appendChild(rightHandle);
            document.body.appendChild(curtain);

            var titleEl = curtain.querySelector('.feel-pull-title');
            var subEl = curtain.querySelector('.feel-pull-sub');
            var dragging = null; // 'left' | 'right'
            var startX = 0;
            var pullPx = 0;
            var THRESHOLD = 115;

            function beginPull(side, x) {
                dragging = side;
                startX = x;
                pullPx = 0;
                curtain.className = 'feel-pull-curtain ' + side;
                curtain.style.transition = 'none';
                curtain.style.opacity = '1';
                var target = side === 'left' ? prevPage : nextPage;
                titleEl.textContent = target.title;
                subEl.textContent = side === 'left' ? '← ดึงไปขวาเพื่อเปิดหน้าก่อนหน้า' : 'ดึงไปซ้ายเพื่อเปิดหน้าถัดไป →';
            }

            function movePull(x) {
                if (!dragging) return;
                var raw = dragging === 'left' ? (x - startX) : (startX - x);
                pullPx = Math.max(0, Math.min(260, raw));
                var pct = Math.min(100, (pullPx / 220) * 100);
                curtain.style.transform = dragging === 'left'
                    ? 'translateX(' + (-100 + pct).toFixed(1) + '%)'
                    : 'translateX(' + (100 - pct).toFixed(1) + '%)';
                var ready = pullPx >= THRESHOLD;
                curtain.classList.toggle('ready', ready);
                subEl.textContent = ready ? 'ปล่อยมือเพื่อเปิดหน้านี้ทันที' : (dragging === 'left' ? 'ดึงไปขวาอีกนิด...' : 'ดึงไปซ้ายอีกนิด...');
            }

            function endPull() {
                if (!dragging) return;
                var side = dragging;
                dragging = null;
                curtain.style.transition = 'transform .26s cubic-bezier(.22,1,.36,1), opacity .22s ease';
                if (pullPx >= THRESHOLD) {
                    var target = side === 'left' ? prevPage : nextPage;
                    curtain.style.transform = 'translateX(0%)';
                    setTimeout(function () { window.location.href = target.file; }, 160);
                } else {
                    curtain.style.transform = side === 'left' ? 'translateX(-100%)' : 'translateX(100%)';
                    curtain.style.opacity = '0';
                }
            }

            leftHandle.addEventListener('pointerdown', function (e) { e.preventDefault(); beginPull('left', e.clientX); });
            rightHandle.addEventListener('pointerdown', function (e) { e.preventDefault(); beginPull('right', e.clientX); });
            window.addEventListener('pointermove', function (e) { if (dragging) movePull(e.clientX); });
            window.addEventListener('pointerup', endPull);
            window.addEventListener('pointercancel', endPull);
        });
    })();

    var RECENT_KEY = 'feel_recent_apps_v1';
    var THEME_KEY = 'feel_theme';
    var LEGACY_DARK_KEY = 'nst_dark';
    var ALT_THEME_KEY_1 = 'feel_portfolio_theme';
    var ALT_THEME_KEY_2 = 'theme';

    var CATEGORIES = [
        { id: 'all', label: 'ทั้งหมด (21)', icon: 'fa-grip' },
        { id: 'ai-docs', label: 'AI & เอกสาร', icon: 'fa-wand-magic-sparkles' },
        { id: 'media-vault', label: 'สื่อ รูปภาพ & เซฟ', icon: 'fa-photo-film' },
        { id: 'dev-hw', label: 'Dev & อุปกรณ์', icon: 'fa-code' },
        { id: 'nakhon-utils', label: 'นครฯ & ทั่วไป', icon: 'fa-compass' }
    ];

    var APPS = [
        { file: 'southern-food.html', title: 'หรอยเมืองคอน! 48 ร้านเด็ด', sub: 'สุ่ม 48 ร้านอร่อย อ.เมืองนครศรีฯ + แพลน 1 วัน', badge: '48 ร้าน', cat: 'nakhon-utils', icon: 'fa-utensils', color: '#d97706', bg: 'rgba(217,119,6,0.12)', kw: 'food southern nakhon อาหาร นครศรีธรรมราช สุ่มร้าน กินไรดี แผนที่' },
        { file: 'weather.html', title: 'เรดาร์อากาศ & พายุภาคใต้', sub: 'พยากรณ์ 24 ชม./7 วัน 6 พื้นที่ + แผนที่ Windy', badge: 'Radar', cat: 'nakhon-utils', icon: 'fa-cloud-sun-rain', color: '#d97706', bg: 'rgba(217,119,6,0.12)', kw: 'weather rain radar windy อากาศ ฝน ตก พายุ ภาคใต้ นครศรี' },
        { file: 'rubik.html', title: 'จับเวลา & ฝึกแก้รูบิค 3x3', sub: 'WCA Scramble 20 จังหวะ จำลอง 6 ด้าน & CFOP', badge: 'WCA', cat: 'nakhon-utils', icon: 'fa-cube', color: '#d97706', bg: 'rgba(217,119,6,0.12)', kw: 'rubik cube wca cfop timer 3d รูบิค จับเวลา' },
        { file: 'ai-assistant.html', title: 'Feel AI Assistant & สรุปไฟล์', sub: 'ถาม-ตอบจากเว็บจริง สรุปเอกสาร + WebGPU/Ollama/Gemini', badge: 'AI Chat', cat: 'ai-docs', icon: 'fa-wand-magic-sparkles', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'ai assistant chat summarize ollama webgpu gemini สรุป ผู้ช่วย' },
        { file: 'vault.html', title: 'SafeBox คลังไฟล์ชัด 100%', sub: 'เก็บ Bit-for-Bit ตรวจ SHA-256 & แชร์ PIN 6 หลัก', badge: 'SHA-256', cat: 'media-vault', icon: 'fa-vault', color: '#059669', bg: 'rgba(5,150,105,0.12)', kw: 'vault safebox sha256 pin ตู้เซฟ ฝากไฟล์ รูปความชัด' },
        { file: 'photo-studio.html', title: 'Photo Studio & ลบพื้นหลัง', sub: 'ตัดฉากหลังอัตโนมัติ รูปติดบัตร & โหลด PNG ชัดเต็ม', badge: 'Studio', cat: 'media-vault', icon: 'fa-wand-sparkles', color: '#059669', bg: 'rgba(5,150,105,0.12)', kw: 'photo studio remove background แต่งรูป ลบพื้นหลัง ติดบัตร PNG' },
        { file: 'ai-tools.html', title: 'คลัง 166+ เว็บ AI & โฮสต์ฟรี', sub: '130+ เว็บ AI 8 สายงาน + 36+ เว็บรันเว็บฟรี', badge: '166+ เว็บ', cat: 'ai-docs', icon: 'fa-robot', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'ai tools directory hosting free คลัง เครื่องมือ รวมเว็บ' },
        { file: 'dev-tools.html', title: 'Dev Utilities ออฟไลน์', sub: 'JSON Tree, JWT HS256, Base64, URL & Hash/UUID', badge: 'DevTools', cat: 'dev-hw', icon: 'fa-toolbox', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'dev tools json jwt base64 url timestamp hash uuid' },
        { file: 'subnet.html', title: 'IP & Subnet / VLAN', sub: 'คำนวณ CIDR, FLSM/VLSM, Binary 32-Bit & Netplan', badge: 'Network', cat: 'dev-hw', icon: 'fa-network-wired', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'subnet cidr flsm vlsm netplan ipv4 network vlan' },
        { file: 'regex.html', title: 'Regex Tester & 16 สูตร', sub: 'ทดสอบสด Capture Group, Replace & โค้ด JS/PHP/Py', badge: 'Regex', cat: 'dev-hw', icon: 'fa-code', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'regex regular expression preset javascript php python' },
        { file: 'diff.html', title: 'Diff Checker เทียบโค้ด', sub: 'Side-by-Side, Word Diff, จัด JSON & โหลด .diff', badge: 'Diff', cat: 'dev-hw', icon: 'fa-code-compare', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'diff compare word patch code เทียบ โค้ด config' },
        { file: 'keygen.html', title: 'KeyGen, .env & Hash', sub: 'สุ่ม CSPRNG 100% วัด Entropy, UUID v4 & HMAC', badge: 'Security', cat: 'dev-hw', icon: 'fa-key', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'keygen password entropy uuid sha256 hmac env csprng' },
        { file: 'pdf-tools.html', title: 'PDF Merge & Split ออฟไลน์', sub: 'รวม แยกช่วงหน้า หมุน 90° & ลบหน้าในเครื่อง 100%', badge: 'PDF', cat: 'ai-docs', icon: 'fa-file-pdf', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'pdf merge split rotate รวม แยก หมุน ลบหน้า เอกสาร' },
        { file: 'image-converter.html', title: 'Image Compressor & ZIP', sub: 'แปลง JPG/PNG/WebP ย่อขนาดเป็นชุด & โหลด .ZIP', badge: 'Batch ZIP', cat: 'media-vault', icon: 'fa-images', color: '#059669', bg: 'rgba(5,150,105,0.12)', kw: 'image converter webp resize batch zip แปลงรูป ย่อภาพ' },
        { file: 'qr-studio.html', title: 'Custom QR Code Studio', sub: 'QR เว็บ Wi-Fi PromptPay ใส่โลโก้ PNG 2048px/SVG', badge: 'QR/SVG', cat: 'media-vault', icon: 'fa-qrcode', color: '#059669', bg: 'rgba(5,150,105,0.12)', kw: 'qr code studio promptpay wifi emvco svg png คิวอาร์ โลโก้' },
        { file: 'ocr.html', title: 'OCR Image-to-Text', sub: 'ดึงข้อความไทย/อังกฤษจากภาพ & สไลด์ด้วย Tesseract', badge: 'TH / EN', cat: 'ai-docs', icon: 'fa-file-lines', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'ocr image to text tesseract otsu ไทย อังกฤษ ชีทเรียน สไลด์' },
        { file: 'resume-builder.html', title: 'Resume & Portfolio A4 PDF', sub: '20 เทมเพลต A4 + สร้างเองได้, QR พอร์ต & PDF', badge: 'A4 PDF', cat: 'ai-docs', icon: 'fa-id-card', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'resume cv portfolio pdf a4 autofit custom เรซูเม่ พิมพ์' },
        { file: 'e-portfolio.html', title: 'E-Portfolio & A4 Booklet', sub: 'พอร์ตเรียนต่อวิศวะ 4 ปก 12 ธีม เซ็นชื่อ & รูปเล่ม A4 6–7 หน้า', badge: 'E-Portfolio', cat: 'ai-docs', icon: 'fa-book-open-reader', color: '#4f46e5', bg: 'rgba(79,70,229,0.12)', kw: 'e-portfolio booklet rmutsv มทร ศรีวิชัย พอร์ต วิศวกรรมคอมพิวเตอร์ โควตา ปวส sop gpax pdf a4 custom theme cover signature' },
        { file: 'hardware-tester.html', title: 'Hardware Tester เช็กเครื่อง', sub: 'Dead Pixel 12 สี, ไมค์ FFT, กล้อง & คีย์บอร์ด NKRO', badge: 'Hardware', cat: 'dev-hw', icon: 'fa-microchip', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'hardware dead pixel refresh mic fft webcam keyboard nkro' },
        { file: 'web-cloner.html', title: 'Web Source Cloner & ZIP', sub: 'ดึง HTML/CSS/JS/รูปภาพผ่าน Proxy/Bookmarklet -> .ZIP', badge: 'Cloner', cat: 'dev-hw', icon: 'fa-file-zipper', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'web cloner source html css js zip proxy bookmarklet' },
        { file: 'network-diagram.html', title: 'Network Diagram Studio', sub: 'วาดผังเครือข่าย Topology 11×8.5 in + PNG/SVG/PDF', badge: 'Diagram', cat: 'dev-hw', icon: 'fa-diagram-project', color: '#0284c7', bg: 'rgba(2,132,199,0.12)', kw: 'network diagram topology visual paradigm router switch firewall vlan cloud esp32 iot svg png pdf วาดผัง เครือข่าย' }
    ];

    var currentFile = (function () {
        try {
            var p = (window.location.pathname || '').split('/').pop() || 'index.html';
            return p.toLowerCase();
        } catch (e) {
            return 'index.html';
        }
    })();

    var hubState = {
        built: false,
        isOpen: false,
        query: '',
        category: 'all',
        activeIndex: -1,
        filtered: []
    };

    var helpState = {
        built: false,
        isOpen: false
    };

    function syncThemeStorage() {
        try {
            var primary = window.localStorage.getItem(THEME_KEY);
            var legacy = window.localStorage.getItem(LEGACY_DARK_KEY);
            var alt1 = window.localStorage.getItem(ALT_THEME_KEY_1);
            var alt2 = window.localStorage.getItem(ALT_THEME_KEY_2);
            var isDark = false;
            if (primary === 'dark' || primary === 'light') {
                isDark = primary === 'dark';
            } else if (alt1 === 'dark' || alt1 === 'light') {
                isDark = alt1 === 'dark';
            } else if (alt2 === 'dark' || alt2 === 'light') {
                isDark = alt2 === 'dark';
            } else if (legacy === 'true' || legacy === 'false') {
                isDark = legacy === 'true';
            } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                isDark = true;
            }
            if (isDark) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
            var modeStr = isDark ? 'dark' : 'light';
            window.localStorage.setItem(THEME_KEY, modeStr);
            window.localStorage.setItem(ALT_THEME_KEY_1, modeStr);
            window.localStorage.setItem(ALT_THEME_KEY_2, modeStr);
            window.localStorage.setItem(LEGACY_DARK_KEY, String(isDark));
            updateThemeIcons(isDark);
        } catch (e) {}
    }

    function updateThemeIcons(isDark) {
        var iconA = document.getElementById('theme-icon');
        if (iconA) {
            iconA.className = isDark ? 'fa-solid fa-sun text-amber-400' : 'fa-solid fa-moon';
        }
        var iconB = document.getElementById('darkIcon');
        if (iconB) {
            iconB.className = isDark ? 'fa-solid fa-sun text-amber-400' : 'fa-solid fa-moon';
        }
    }

    function persistTheme(isDark) {
        try {
            var modeStr = isDark ? 'dark' : 'light';
            window.localStorage.setItem(THEME_KEY, modeStr);
            window.localStorage.setItem(ALT_THEME_KEY_1, modeStr);
            window.localStorage.setItem(ALT_THEME_KEY_2, modeStr);
            window.localStorage.setItem(LEGACY_DARK_KEY, String(isDark));
        } catch (e) {}
        updateThemeIcons(isDark);
    }

    function installThemeHooks() {
        if (typeof window.toggleTheme === 'function' && !window.toggleTheme.__feelHooked) {
            var origToggle = window.toggleTheme;
            var wrapped = function () {
                var res = origToggle.apply(this, arguments);
                persistTheme(document.documentElement.classList.contains('dark'));
                return res;
            };
            wrapped.__feelHooked = true;
            window.toggleTheme = wrapped;
        }
        if (typeof window.toggleDarkMode === 'function' && !window.toggleDarkMode.__feelHooked) {
            var origDark = window.toggleDarkMode;
            var wrappedDark = function () {
                var res = origDark.apply(this, arguments);
                persistTheme(document.documentElement.classList.contains('dark'));
                return res;
            };
            wrappedDark.__feelHooked = true;
            window.toggleDarkMode = wrappedDark;
        }
    }

    function recordRecentVisit() {
        if (!currentFile || currentFile === 'index.html') return;
        var matched = null;
        for (var i = 0; i < APPS.length; i++) {
            if (APPS[i].file === currentFile) {
                matched = APPS[i].file;
                break;
            }
        }
        if (!matched) return;
        try {
            var raw = window.localStorage.getItem(RECENT_KEY);
            var arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr)) arr = [];
            arr = arr.filter(function (f) { return f !== matched; });
            arr.unshift(matched);
            if (arr.length > 5) arr.length = 5;
            window.localStorage.setItem(RECENT_KEY, JSON.stringify(arr));
        } catch (e) {}
    }

    function getRecentApps() {
        try {
            var raw = window.localStorage.getItem(RECENT_KEY);
            var arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr)) return [];
            var out = [];
            for (var i = 0; i < arr.length; i++) {
                for (var j = 0; j < APPS.length; j++) {
                    if (APPS[j].file === arr[i]) {
                        out.push(APPS[j]);
                        break;
                    }
                }
            }
            return out;
        } catch (e) {
            return [];
        }
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function iconNode(faClass, color) {
        var i = document.createElement('i');
        i.className = 'fa-solid ' + faClass;
        i.setAttribute('aria-hidden', 'true');
        if (color) i.style.color = color;
        return i;
    }

    var hubOverlay, hubSearchInput, hubClearBtn, hubCatsWrap, hubBody;
    var helpOverlay, helpTitleNode, helpBodyNode;

    function buildHub() {
        if (hubState.built) return;
        hubState.built = true;

        hubOverlay = el('div', 'feel-overlay no-print');
        hubOverlay.id = 'feel-app-hub';
        hubOverlay.setAttribute('role', 'dialog');
        hubOverlay.setAttribute('aria-modal', 'true');
        hubOverlay.setAttribute('aria-label', 'เมนูนำทางและศูนย์รวมเว็บแอปทั้ง ' + APPS.length + ' รายการ');
        hubOverlay.setAttribute('aria-hidden', 'true');

        var dialog = el('div', 'feel-dialog');
        var handle = el('div', 'feel-sheet-handle');
        dialog.appendChild(handle);

        var head = el('div', 'feel-hub-head');
        var topRow = el('div', 'feel-hub-top');
        var titleWrap = el('div', 'flex items-center gap-2.5 min-w-0');
        var brandIco = el('span', 'w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0');
        brandIco.appendChild(iconNode('fa-grip'));
        var titleText = el('div', 'min-w-0');
        var titleMain = el('div', 'text-sm font-semibold leading-tight', 'ศูนย์รวม ' + APPS.length + ' เว็บแอป');
        var titleSub = el('div', 'text-xs opacity-70 truncate', 'ค้นหา แยกหมวดหมู่ และสลับใช้งานได้ทันที');
        titleText.appendChild(titleMain);
        titleText.appendChild(titleSub);
        titleWrap.appendChild(brandIco);
        titleWrap.appendChild(titleText);

        var rightBtns = el('div', 'flex items-center gap-1.5 shrink-0');
        if (currentFile !== 'index.html') {
            var homeLink = el('a', 'px-2.5 py-1.5 rounded-full text-xs font-medium border border-[var(--feel-border)] hover:border-[var(--feel-blue)] flex items-center gap-1.5');
            homeLink.href = 'index.html';
            homeLink.appendChild(iconNode('fa-house'));
            homeLink.appendChild(document.createTextNode('หน้าหลัก'));
            rightBtns.appendChild(homeLink);
        }
        var closeBtn = el('button', 'feel-icon-btn w-9 h-9 hover:bg-black/5 dark:hover:bg-white/10');
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'ปิดหน้าต่างเลือกแอป');
        closeBtn.appendChild(iconNode('fa-xmark'));
        closeBtn.addEventListener('click', closeHub);
        rightBtns.appendChild(closeBtn);

        topRow.appendChild(titleWrap);
        topRow.appendChild(rightBtns);
        head.appendChild(topRow);

        var searchWrap = el('div', 'feel-hub-search-wrap');
        var searchIco = el('span', 'feel-hub-search-icon');
        searchIco.appendChild(iconNode('fa-magnifying-glass'));
        hubSearchInput = el('input', 'feel-hub-search');
        hubSearchInput.id = 'feel-hub-search';
        hubSearchInput.type = 'search';
        hubSearchInput.placeholder = 'ค้นหาแอป เช่น QR, OCR, PDF, อาหาร...';
        hubSearchInput.setAttribute('autocomplete', 'off');
        hubSearchInput.setAttribute('spellcheck', 'false');

        hubClearBtn = el('button', 'feel-hub-clear hidden');
        hubClearBtn.type = 'button';
        hubClearBtn.setAttribute('aria-label', 'ล้างคำค้นหา');
        hubClearBtn.appendChild(iconNode('fa-circle-xmark'));
        hubClearBtn.addEventListener('click', function () {
            hubState.query = '';
            hubSearchInput.value = '';
            hubClearBtn.classList.add('hidden');
            hubState.activeIndex = -1;
            renderHubBody();
            hubSearchInput.focus();
        });

        hubSearchInput.addEventListener('input', function () {
            hubState.query = (hubSearchInput.value || '').trim().toLowerCase();
            hubClearBtn.classList.toggle('hidden', !hubState.query);
            hubState.activeIndex = -1;
            renderHubBody();
        });

        searchWrap.appendChild(searchIco);
        searchWrap.appendChild(hubSearchInput);
        searchWrap.appendChild(hubClearBtn);
        head.appendChild(searchWrap);

        hubCatsWrap = el('div', 'feel-hub-cats');
        renderCategoryChips();
        head.appendChild(hubCatsWrap);

        hubBody = el('div', 'feel-hub-body');

        var foot = el('div', 'feel-hub-foot');
        var mobileHint = el('div', 'text-xs opacity-75', 'แตะเพื่อเปิดใช้งานทันที');
        var allLink = el('a', '', 'ดูทั้งหมดใน Portfolio →');
        allLink.href = 'index.html#live-services';
        allLink.addEventListener('click', closeHub);

        foot.appendChild(mobileHint);
        foot.appendChild(allLink);

        dialog.appendChild(head);
        dialog.appendChild(hubBody);
        dialog.appendChild(foot);
        hubOverlay.appendChild(dialog);

        hubOverlay.addEventListener('click', function (e) {
            if (e.target === hubOverlay) closeHub();
        });

        document.body.appendChild(hubOverlay);
        renderHubBody();
    }

    function renderCategoryChips() {
        if (!hubCatsWrap) return;
        hubCatsWrap.textContent = '';
        for (var i = 0; i < CATEGORIES.length; i++) {
            (function (cat) {
                var btn = el('button', 'feel-cat-chip' + (hubState.category === cat.id ? ' is-active' : ''));
                btn.type = 'button';
                btn.appendChild(iconNode(cat.icon));
                btn.appendChild(document.createTextNode(cat.label));
                btn.addEventListener('click', function () {
                    hubState.category = cat.id;
                    hubState.activeIndex = -1;
                    renderCategoryChips();
                    renderHubBody();
                });
                hubCatsWrap.appendChild(btn);
            })(CATEGORIES[i]);
        }
    }

    function createAppItemNode(app, index) {
        var a = el('a', 'feel-hub-item');
        if (app.file === currentFile) a.classList.add('is-current');
        if (index === hubState.activeIndex) a.classList.add('is-kb-active');
        a.href = app.file;
        a.dataset.hubIdx = String(index);

        var icoBox = el('div', 'feel-hub-ico');
        icoBox.style.background = app.bg;
        icoBox.appendChild(iconNode(app.icon, app.color));

        var meta = el('div', 'feel-hub-meta');
        meta.appendChild(el('div', 'feel-hub-title', app.title));
        meta.appendChild(el('div', 'feel-hub-sub', app.sub));

        var badge = el('span', 'feel-hub-badge', app.file === currentFile ? 'ใช้อยู่' : app.badge);

        a.appendChild(icoBox);
        a.appendChild(meta);
        a.appendChild(badge);
        return a;
    }

    function renderHubBody() {
        if (!hubBody) return;
        hubBody.textContent = '';

        var q = hubState.query;
        var cat = hubState.category;

        if (!q && cat === 'all' && currentFile !== 'index.html') {
            var navSec = el('div');
            navSec.appendChild(el('div', 'feel-hub-section-label', 'เมนูด่วนหน้าหลัก & เครื่องมือ'));
            var navRow = el('div', 'feel-hub-quicknav');
            var quickSections = [
                { href: 'index.html#home', icon: 'fa-house', label: 'หน้าหลัก' },
                { href: 'index.html#about', icon: 'fa-id-card', label: 'ประวัติ & การศึกษา' },
                { href: 'index.html#skills', icon: 'fa-microchip', label: 'ทักษะ' },
                { href: 'index.html#projects', icon: 'fa-award', label: 'ผลงาน & รางวัล' },
                { href: 'index.html#contact', icon: 'fa-envelope', label: 'ติดต่อ' }
            ];
            for (var ns = 0; ns < quickSections.length; ns++) {
                var qs = quickSections[ns];
                var qLink = el('a', 'feel-hub-navpill');
                qLink.href = qs.href;
                qLink.appendChild(iconNode(qs.icon, 'var(--feel-blue)'));
                qLink.appendChild(document.createTextNode(qs.label));
                qLink.addEventListener('click', closeHub);
                navRow.appendChild(qLink);
            }
            var infoTrigger = document.querySelector('[data-feel-info-title]');
            if (infoTrigger) {
                var qInfoBtn = el('button', 'feel-hub-navpill');
                qInfoBtn.type = 'button';
                qInfoBtn.appendChild(iconNode('fa-circle-info', 'var(--feel-blue)'));
                qInfoBtn.appendChild(document.createTextNode('คู่มือหน้านี้'));
                qInfoBtn.addEventListener('click', function () {
                    closeHub();
                    infoTrigger.click();
                });
                navRow.appendChild(qInfoBtn);
            }
            navSec.appendChild(navRow);
            hubBody.appendChild(navSec);
        }

        if (!q && cat === 'all') {
            var recent = getRecentApps().filter(function (a) { return a.file !== currentFile; });
            if (recent.length > 0) {
                var recentSec = el('div');
                recentSec.appendChild(el('div', 'feel-hub-section-label', 'เปิดใช้งานล่าสุด'));
                var row = el('div', 'feel-recent-row');
                for (var r = 0; r < recent.length; r++) {
                    var ra = recent[r];
                    var pill = el('a', 'feel-recent-pill');
                    pill.href = ra.file;
                    pill.appendChild(iconNode(ra.icon, ra.color));
                    pill.appendChild(document.createTextNode(ra.title));
                    row.appendChild(pill);
                }
                recentSec.appendChild(row);
                hubBody.appendChild(recentSec);
            }
        }

        var filtered = [];
        for (var i = 0; i < APPS.length; i++) {
            var item = APPS[i];
            if (cat !== 'all' && item.cat !== cat) continue;
            if (q) {
                var hay = (item.title + ' ' + item.sub + ' ' + item.badge + ' ' + item.kw + ' ' + item.file).toLowerCase();
                if (hay.indexOf(q) === -1) continue;
            }
            filtered.push(item);
        }
        hubState.filtered = filtered;

        var listSec = el('div');
        var labelRow = el('div', 'feel-hub-section-label');
        labelRow.appendChild(el('span', '', q ? 'ผลการค้นหา (' + filtered.length + ')' : 'เว็บแอป (' + filtered.length + ')'));
        listSec.appendChild(labelRow);

        if (filtered.length === 0) {
            var empty = el('div', 'text-center py-8 opacity-75 text-sm');
            var emptyIco = el('div', 'text-2xl mb-2 opacity-60');
            emptyIco.appendChild(iconNode('fa-magnifying-glass'));
            empty.appendChild(emptyIco);
            empty.appendChild(el('div', '', 'ไม่พบเว็บแอปที่ตรงกับ "' + hubState.query + '"'));
            listSec.appendChild(empty);
        } else {
            var grid = el('div', 'feel-hub-grid');
            for (var k = 0; k < filtered.length; k++) {
                grid.appendChild(createAppItemNode(filtered[k], k));
            }
            listSec.appendChild(grid);
        }

        hubBody.appendChild(listSec);
    }

    function updateKbHighlight() {
        if (!hubBody) return;
        var nodes = hubBody.querySelectorAll('.feel-hub-item');
        for (var i = 0; i < nodes.length; i++) {
            var active = i === hubState.activeIndex;
            nodes[i].classList.toggle('is-kb-active', active);
            if (active && typeof nodes[i].scrollIntoView === 'function') {
                nodes[i].scrollIntoView({ block: 'nearest' });
            }
        }
    }

    function openHub() {
        buildHub();
        if (helpState.isOpen) closeHelp();
        hubState.isOpen = true;
        hubOverlay.classList.add('is-open');
        hubOverlay.setAttribute('aria-hidden', 'false');
        var trigger = document.getElementById('app-switcher-btn') || document.getElementById('google-apps-btn');
        if (trigger) trigger.setAttribute('aria-expanded', 'true');
        renderHubBody();
        window.setTimeout(function () {
            if (hubSearchInput && window.innerWidth >= 640) {
                hubSearchInput.focus();
            }
        }, 40);
    }

    function closeHub() {
        if (!hubState.built) return;
        hubState.isOpen = false;
        hubOverlay.classList.remove('is-open');
        hubOverlay.setAttribute('aria-hidden', 'true');
        var trigger = document.getElementById('app-switcher-btn') || document.getElementById('google-apps-btn');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
    }

    function toggleHub(forceState) {
        var next = typeof forceState === 'boolean' ? forceState : !hubState.isOpen;
        if (next) openHub();
        else closeHub();
    }

    function buildHelpSheet() {
        if (helpState.built) return;
        helpState.built = true;

        helpOverlay = el('div', 'feel-overlay no-print');
        helpOverlay.id = 'feel-help-sheet';
        helpOverlay.setAttribute('role', 'dialog');
        helpOverlay.setAttribute('aria-modal', 'true');
        helpOverlay.setAttribute('aria-hidden', 'true');

        var dialog = el('div', 'feel-dialog feel-help-dialog');
        dialog.appendChild(el('div', 'feel-sheet-handle'));

        var head = el('div', 'feel-hub-head');
        var topRow = el('div', 'feel-hub-top');
        var titleWrap = el('div', 'flex items-center gap-2.5 min-w-0');
        var infoIco = el('span', 'w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0');
        infoIco.appendChild(iconNode('fa-circle-info'));
        helpTitleNode = el('div', 'text-sm font-semibold truncate', 'รายละเอียดเครื่องมือ');
        titleWrap.appendChild(infoIco);
        titleWrap.appendChild(helpTitleNode);

        var closeBtn = el('button', 'feel-icon-btn w-9 h-9 hover:bg-black/5 dark:hover:bg-white/10');
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'ปิดคำแนะนำ');
        closeBtn.appendChild(iconNode('fa-xmark'));
        closeBtn.addEventListener('click', closeHelp);

        topRow.appendChild(titleWrap);
        topRow.appendChild(closeBtn);
        head.appendChild(topRow);

        helpBodyNode = el('div', 'feel-hub-body text-sm leading-relaxed');
        dialog.appendChild(head);
        dialog.appendChild(helpBodyNode);
        helpOverlay.appendChild(dialog);

        helpOverlay.addEventListener('click', function (e) {
            if (e.target === helpOverlay) closeHelp();
        });

        document.body.appendChild(helpOverlay);
    }

    function openHelp(title, bullets) {
        buildHelpSheet();
        if (hubState.isOpen) closeHub();
        helpTitleNode.textContent = title || 'รายละเอียดเครื่องมือ';
        helpBodyNode.textContent = '';

        var list = Array.isArray(bullets) ? bullets : (bullets ? [String(bullets)] : []);
        for (var i = 0; i < list.length; i++) {
            var card = el('div', 'p-3 rounded-xl border border-[var(--feel-border)] bg-[var(--feel-surface-2)] flex items-start gap-2.5');
            var dot = el('span', 'text-blue-500 mt-0.5 shrink-0');
            dot.appendChild(iconNode('fa-check-circle'));
            var txt = el('div', 'text-[13px] leading-relaxed', list[i]);
            card.appendChild(dot);
            card.appendChild(txt);
            helpBodyNode.appendChild(card);
        }

        helpState.isOpen = true;
        helpOverlay.classList.add('is-open');
        helpOverlay.setAttribute('aria-hidden', 'false');
    }

    function closeHelp() {
        if (!helpState.built) return;
        helpState.isOpen = false;
        helpOverlay.classList.remove('is-open');
        helpOverlay.setAttribute('aria-hidden', 'true');
    }

    function wireInfoButtons() {
        var btns = document.querySelectorAll('[data-feel-info-title], [data-feel-info]');
        for (var i = 0; i < btns.length; i++) {
            (function (btn) {
                if (btn.__feelInfoBound) return;
                btn.__feelInfoBound = true;
                btn.addEventListener('click', function () {
                    var title = btn.getAttribute('data-feel-info-title') || document.title;
                    var raw = btn.getAttribute('data-feel-info') || '';
                    var lines = raw.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
                    if (lines.length === 0) {
                        var metaDesc = document.querySelector('meta[name="description"]');
                        if (metaDesc && metaDesc.getAttribute('content')) {
                            lines = [metaDesc.getAttribute('content')];
                        }
                    }
                    openHelp(title, lines);
                });
            })(btns[i]);
        }
    }

    function isShortcutSuspended() {
        if (document.fullscreenElement) return true;
        var fsOv = document.getElementById('screen-fullscreen-overlay') || document.getElementById('screen-test-overlay');
        if (fsOv && !fsOv.classList.contains('hidden')) return true;
        var kbdLock = document.getElementById('kbd-lock-keys');
        if (kbdLock && kbdLock.checked) return true;
        if (document.body && document.body.dataset.feelSuspendShortcuts === '1') return true;
        return false;
    }

    function handleGlobalKeydown(e) {
        if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
            if (isShortcutSuspended()) return;
            e.preventDefault();
            toggleHub();
            return;
        }
        if (e.key === 'Escape') {
            if (hubState.isOpen) {
                e.stopPropagation();
                closeHub();
                return;
            }
            if (helpState.isOpen) {
                e.stopPropagation();
                closeHelp();
                return;
            }
        }
        if (!hubState.isOpen) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (hubState.filtered.length > 0) {
                hubState.activeIndex = (hubState.activeIndex + 1) % hubState.filtered.length;
                updateKbHighlight();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (hubState.filtered.length > 0) {
                hubState.activeIndex = (hubState.activeIndex - 1 + hubState.filtered.length) % hubState.filtered.length;
                updateKbHighlight();
            }
        } else if (e.key === 'Enter' && hubState.activeIndex >= 0 && hubState.filtered[hubState.activeIndex]) {
            e.preventDefault();
            window.location.href = hubState.filtered[hubState.activeIndex].file;
        }
    }

    function ensureSkipLink() {
        try {
            var mainEl = document.querySelector('main');
            if (mainEl) {
                if (!mainEl.id) mainEl.id = 'main-content';
                if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
            }
            if (mainEl && !document.querySelector('.feel-skip-link')) {
                var skip = el('a', 'feel-skip-link no-print', 'ข้ามไปยังเนื้อหาหลัก');
                skip.href = '#' + mainEl.id;
                document.body.insertBefore(skip, document.body.firstChild);
            }
        } catch (_) {}
    }

    function ensureUnifiedSubAppChrome() {
        var hdr = document.querySelector('header');
        if (hdr && !hdr.classList.contains('feel-header-refined')) {
            hdr.classList.add('feel-header-refined');
        }
        if (hdr && currentFile && currentFile !== 'index.html') {
            hdr.classList.add('feel-subapp-hdr');
            try {
                var h1 = hdr.querySelector('h1');
                if (h1 && h1.parentElement) {
                    var sibs = h1.parentElement.children;
                    for (var s = 0; s < sibs.length; s++) {
                        if (sibs[s] !== h1 && sibs[s].tagName === 'SPAN') {
                            sibs[s].classList.add('feel-hdr-badge');
                        }
                    }
                }
                var leftZone = hdr.querySelector(':scope > div:first-child') || hdr;
                var iconBoxes = leftZone.querySelectorAll('div.w-9.h-9, div.w-10.h-10');
                for (var b = 0; b < iconBoxes.length; b++) {
                    var box = iconBoxes[b];
                    if (!box.querySelector('a, button, h1, input') && box.querySelector('i')) {
                        box.classList.add('feel-hdr-app-icon');
                    }
                }
                var switcher = document.getElementById('app-switcher-btn');
                if (switcher) {
                    switcher.setAttribute('title', 'เปิดเมนูและศูนย์รวมเว็บแอป ' + APPS.length + ' ระบบ');
                    switcher.setAttribute('aria-label', 'เปิดเมนูและศูนย์รวมเว็บแอป ' + APPS.length + ' ระบบ');
                    var gripIcon = switcher.querySelector('i.fa-grip');
                    if (gripIcon && !switcher.querySelector('.feel-mob-hamburger')) {
                        gripIcon.classList.add('hidden', 'sm:inline-block');
                        var bars = el('i', 'fa-solid fa-bars text-google-blue dark:text-sky-400 sm:hidden feel-mob-hamburger');
                        bars.setAttribute('aria-hidden', 'true');
                        switcher.insertBefore(bars, gripIcon);
                    }
                }
            } catch (_) {}
        }
        if (!currentFile || currentFile === 'index.html') return;
        if (document.body && document.body.dataset.feelNoFooter === '1') return;
        if (document.getElementById('feel-unified-footer')) return;

        var appMeta = null;
        for (var i = 0; i < APPS.length; i++) {
            if (APPS[i].file === currentFile) {
                appMeta = APPS[i];
                break;
            }
        }
        if (!appMeta) return;

        // Replace outdated legacy multi-link sub-app footers cleanly unless opted in to keep custom credits
        var existingFooters = document.querySelectorAll('body > footer, main > footer, footer');
        for (var f = 0; f < existingFooters.length; f++) {
            var ft = existingFooters[f];
            if (ft.dataset && ft.dataset.feelKeepFooter === '1') {
                return;
            }
            ft.remove();
        }

        var footer = el('footer', 'feel-unified-footer no-print');
        footer.id = 'feel-unified-footer';
        var inner = el('div', 'feel-unified-footer-inner');

        var brand = el('div', 'feel-unified-footer-brand');
        var pill = el('span', 'feel-unified-footer-pill');
        pill.appendChild(iconNode(appMeta.icon, appMeta.color));
        pill.appendChild(document.createTextNode(appMeta.title));
        brand.appendChild(pill);
        brand.appendChild(el('span', '', '© 2026 แฟ้มสะสมผลงาน นายภคพล สมัยแก้ว (ฟีล)'));

        var actions = el('div', 'feel-unified-footer-actions');

        var homeLink = el('a', 'feel-unified-footer-btn');
        homeLink.href = 'index.html';
        homeLink.appendChild(iconNode('fa-house', 'var(--feel-blue)'));
        homeLink.appendChild(document.createTextNode('หน้าหลัก Portfolio'));
        actions.appendChild(homeLink);

        var hubBtn = el('button', 'feel-unified-footer-btn');
        hubBtn.type = 'button';
        hubBtn.appendChild(iconNode('fa-grip', 'var(--feel-blue)'));
        hubBtn.appendChild(document.createTextNode('สลับเว็บแอป (24)'));
        hubBtn.addEventListener('click', function () { openHub(); });
        actions.appendChild(hubBtn);

        var infoTrigger = document.querySelector('[data-feel-info-title]');
        if (infoTrigger) {
            var infoBtn = el('button', 'feel-unified-footer-btn');
            infoBtn.type = 'button';
            infoBtn.appendChild(iconNode('fa-circle-info'));
            infoBtn.appendChild(document.createTextNode('คู่มือระบบ'));
            infoBtn.addEventListener('click', function () { infoTrigger.click(); });
            actions.appendChild(infoBtn);
        }

        inner.appendChild(brand);
        inner.appendChild(actions);
        footer.appendChild(inner);
        document.body.appendChild(footer);
    }

    function ensureAccessibleControls() {
        try {
            const cleanText = (node) => {
                if (!node) return '';
                const clone = node.cloneNode(true);
                clone.querySelectorAll('select, input, textarea, option').forEach((el) => el.remove());
                return (clone.textContent || '').replace(/\s+/g, ' ').trim();
            };

            const fields = document.querySelectorAll('input, select, textarea');
            fields.forEach((el) => {
                if (el.type === 'hidden' || el.getAttribute('aria-hidden') === 'true') return;
                if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return;
                if (el.id) {
                    const escId = (window.CSS && CSS.escape) ? CSS.escape(el.id) : el.id.replace(/([^\w-])/g, '\\$1');
                    const explicitLabel = document.querySelector(`label[for="${escId}"]`);
                    if (explicitLabel && cleanText(explicitLabel)) return;
                }
                if (el.getAttribute('title') || el.getAttribute('placeholder')) return;

                let labelText = '';
                const wrappingLabel = el.closest('label');
                if (wrappingLabel) labelText = cleanText(wrappingLabel);
                if (!labelText && el.previousElementSibling) {
                    labelText = cleanText(el.previousElementSibling);
                }
                if (!labelText && el.parentElement) {
                    const sib = el.parentElement.querySelector('label, span, p, h3, h4');
                    if (sib && sib !== el) labelText = cleanText(sib);
                }
                if (!labelText) {
                    const box = el.closest('section, form, div');
                    const lbl = box && box.querySelector('label, h3, h4');
                    if (lbl && !lbl.contains(el)) labelText = cleanText(lbl);
                }
                if (labelText.length > 60) labelText = labelText.slice(0, 60).trim();
                if (!labelText) {
                    if (el.tagName === 'SELECT') labelText = 'เลือกตัวเลือก';
                    else if (el.type === 'checkbox' || el.type === 'radio') labelText = 'เลือกตัวเลือก';
                    else labelText = 'กรอกข้อมูล';
                }
                el.setAttribute('aria-label', labelText);
            });

            const buttons = document.querySelectorAll('button, [role="button"], a[href]');
            buttons.forEach((btn) => {
                if (btn.getAttribute('aria-hidden') === 'true') return;
                const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
                const hasImgAlt = Array.from(btn.querySelectorAll('img')).some((img) => (img.getAttribute('alt') || '').trim());
                if (text || hasImgAlt || btn.getAttribute('aria-label') || btn.getAttribute('aria-labelledby') || btn.getAttribute('title')) {
                    return;
                }
                const icon = btn.querySelector('i[class*="fa-"]');
                const cls = icon ? icon.className : '';
                let fallback = 'ปุ่มดำเนินการ';
                if (/times|xmark|close/.test(cls)) fallback = 'ปิด';
                else if (/bars|menu/.test(cls)) fallback = 'เปิดเมนูนำทาง';
                else if (/moon|sun/.test(cls)) fallback = 'สลับโหมดสีหน้าจอ';
                else if (/trash|delete/.test(cls)) fallback = 'ลบรายการ';
                else if (/copy/.test(cls)) fallback = 'คัดลอก';
                else if (/heart/.test(cls)) fallback = 'ถูกใจ';
                else if (/play/.test(cls)) fallback = 'เล่น';
                else if (/pause/.test(cls)) fallback = 'หยุดชั่วคราว';
                else if (/plus|add/.test(cls)) fallback = 'เพิ่ม';
                else if (/minus/.test(cls)) fallback = 'ลด';
                else if (/download/.test(cls)) fallback = 'ดาวน์โหลด';
                btn.setAttribute('aria-label', fallback);
            });
        } catch (_) {}
    }

    function initDom() {
        ensureSkipLink();
        syncThemeStorage();
        installThemeHooks();
        recordRecentVisit();
        wireInfoButtons();
        ensureUnifiedSubAppChrome();
        ensureAccessibleControls();
        setTimeout(ensureAccessibleControls, 450);

        window.addEventListener('storage', function (ev) {
            if (ev.key === THEME_KEY || ev.key === LEGACY_DARK_KEY) {
                syncThemeStorage();
            }
        });
    }

    // Immediate theme bootstrap before first paint when included in <head>
    syncThemeStorage();

    // Compatibility globals replacing legacy dropdown switchers
    window.toggleSubAppSwitcher = function (forceState) {
        toggleHub(forceState);
    };

    window.toggleGoogleAppsMenu = function (forceState) {
        toggleHub(forceState);
    };

    window.openFeelAppHub = openHub;
    window.openFeelPageInfo = openHelp;

    window.FeelShell = {
        APPS: APPS,
        CATEGORIES: CATEGORIES,
        openHub: openHub,
        closeHub: closeHub,
        toggleHub: toggleHub,
        openInfo: openHelp,
        closeInfo: closeHelp,
        syncTheme: syncThemeStorage
    };

    document.addEventListener('keydown', handleGlobalKeydown);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDom);
    } else {
        initDom();
    }
})(window, document);
