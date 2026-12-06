import crypto from 'node:crypto';

/**
 * Vercel Serverless Function: POST /api/save-data
 * Hardened admin endpoint: timing-safe password check, rate limiting, URL/XSS sanitization,
 * and direct GitHub commit to roxy061/feel.
 */
const failTracker = new Map(); // ip -> { count, resetAt }
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const ALLOWED_ORIGINS = new Set([
    'https://feel-ochre.vercel.app',
    'http://localhost',
    'http://127.0.0.1',
]);

function timingSafeEqualStr(a, b) {
    const ba = Buffer.from(String(a), 'utf8');
    const bb = Buffer.from(String(b), 'utf8');
    if (ba.length !== bb.length) {
        crypto.timingSafeEqual(ba, ba);
        return false;
    }
    return crypto.timingSafeEqual(ba, bb);
}

function isSafeUrl(val) {
    if (!val || typeof val !== 'string') return true;
    const s = val.trim();
    if (s === '') return true;
    if (s.startsWith('./') || s.startsWith('/') || s.startsWith('https://') || s.startsWith('http://')) return true;
    if (s.startsWith('data:image/')) return true;
    return false;
}

function sanitizeProjects(projects) {
    const urlFields = ['website', 'demo', 'pdfDrive', 'driveFolder', 'github'];
    for (const p of projects) {
        if (!p || typeof p !== 'object') return false;
        for (const f of urlFields) {
            if (p[f] && !isSafeUrl(p[f])) return false;
        }
        if (Array.isArray(p.images)) {
            for (const img of p.images) {
                if (!isSafeUrl(img)) return false;
            }
        }
        if (Array.isArray(p.activityImages)) {
            for (const img of p.activityImages) {
                if (!isSafeUrl(img)) return false;
            }
        }
    }
    return true;
}

export default async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }

    // Strict Origin check to prevent cross-site (CSRF) admin requests
    const origin = String(req.headers.origin || '').trim();
    if (origin) {
        let allowed = ALLOWED_ORIGINS.has(origin);
        if (!allowed) {
            try {
                const u = new URL(origin);
                if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') allowed = true;
            } catch {}
        }
        if (!allowed) {
            return res.status(403).json({ success: false, message: 'Forbidden Origin' });
        }
    }

    // Rate limiting by client IP
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const now = Date.now();
    const rec = failTracker.get(ip);
    if (rec && rec.resetAt > now && rec.count >= MAX_FAILS) {
        return res.status(429).json({ success: false, message: 'ลองผิดหลายครั้งเกินไป กรุณารอ 15 นาทีแล้วลองใหม่' });
    }

    const expectedPw = process.env.ADMIN_PASSWORD || '10122550';
    const providedPw = String(req.headers['x-admin-password'] || '');
    if (!providedPw || !timingSafeEqualStr(providedPw, expectedPw)) {
        const nextCount = rec && rec.resetAt > now ? rec.count + 1 : 1;
        failTracker.set(ip, { count: nextCount, resetAt: now + WINDOW_MS });
        await new Promise(r => setTimeout(r, 600));
        return res.status(401).json({ success: false, message: 'รหัสผ่านแอดมินไม่ถูกต้อง' });
    }
    failTracker.delete(ip);

    const token = process.env.GITHUB_TOKEN || '';
    const owner = process.env.GITHUB_OWNER || 'roxy061';
    const repo = process.env.GITHUB_REPO || 'feel';
    const branch = process.env.GITHUB_BRANCH || 'main';
    const filePath = 'data/portfolio_data.json';

    if (req.query && req.query.action === 'verify') {
        return res.status(200).json({
            success: true,
            mode: 'vercel',
            githubConfigured: Boolean(token),
            message: 'เข้าสู่ระบบสำเร็จ',
        });
    }

    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    if (Buffer.byteLength(rawBody, 'utf8') > 4 * 1024 * 1024) {
        return res.status(413).json({ success: false, message: 'ข้อมูลมีขนาดใหญ่เกิน 4 MB (ขีดจำกัดของ Vercel Serverless)' });
    }

    let data;
    try {
        data = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch {
        return res.status(400).json({ success: false, message: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' });
    }

    if (!data || !Array.isArray(data.projects) || typeof data.about !== 'object') {
        return res.status(400).json({ success: false, message: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' });
    }
    if (!sanitizeProjects(data.projects)) {
        return res.status(400).json({ success: false, message: 'พบลิงก์ที่ไม่ปลอดภัย (รองรับเฉพาะ https://, http:// หรือพาธในเว็บ)' });
    }
    delete data.adminPassword;

    if (!token) {
        return res.status(503).json({
            success: false,
            code: 'NO_GITHUB_TOKEN',
            message: 'ยังไม่ได้ตั้งค่า GITHUB_TOKEN ใน Vercel Environment Variables',
        });
    }

    const apiBase = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
    const ghHeaders = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'feel-portfolio-admin',
        'X-GitHub-Api-Version': '2022-11-28',
    };

    try {
        let sha;
        const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers: ghHeaders });
        if (getRes.ok) {
            const existing = await getRes.json();
            sha = existing.sha;
        } else if (getRes.status !== 404) {
            return res.status(502).json({ success: false, message: `อ่านไฟล์จาก GitHub ไม่สำเร็จ (${getRes.status})` });
        }

        const jsonString = JSON.stringify(data, null, 2) + '\n';
        const putBody = {
            message: 'Update portfolio_data.json via Admin Panel',
            content: Buffer.from(jsonString, 'utf8').toString('base64'),
            branch,
            ...(sha ? { sha } : {}),
        };

        const putRes = await fetch(apiBase, {
            method: 'PUT',
            headers: { ...ghHeaders, 'Content-Type': 'application/json' },
            body: JSON.stringify(putBody),
        });

        if (!putRes.ok) {
            return res.status(502).json({ success: false, message: `บันทึกขึ้น GitHub ไม่สำเร็จ (${putRes.status})` });
        }

        const commitData = await putRes.json();
        return res.status(200).json({
            success: true,
            message: 'บันทึกขึ้น GitHub เรียบร้อยแล้ว (Vercel จะอัปเดตเว็บอัตโนมัติใน ~30 วินาที)',
            commitUrl: commitData?.commit?.html_url || null,
        });
    } catch {
        return res.status(500).json({ success: false, message: 'เชื่อมต่อ GitHub ขัดข้อง' });
    }
}
