/**
 * Vercel Serverless Function: POST /api/save-data
 * Verifies admin password and commits data/portfolio_data.json directly to GitHub (roxy061/feel).
 *
 * Required Vercel Environment Variable:
 *   GITHUB_TOKEN   = Fine-grained PAT with Contents (Read & Write) on roxy061/feel
 * Optional:
 *   ADMIN_PASSWORD = Admin password (default: 10122550)
 *   GITHUB_OWNER   = roxy061
 *   GITHUB_REPO    = feel
 *   GITHUB_BRANCH  = main
 */
export default async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }

    const expectedPw = process.env.ADMIN_PASSWORD || '10122550';
    const providedPw = String(req.headers['x-admin-password'] || '');
    if (!providedPw || providedPw !== expectedPw) {
        return res.status(401).json({ success: false, message: 'รหัสผ่านแอดมินไม่ถูกต้อง' });
    }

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

    const data = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!data || !Array.isArray(data.projects) || typeof data.about !== 'object') {
        return res.status(400).json({ success: false, message: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' });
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
        // 1. Get current file SHA (required by GitHub Contents API for updates)
        let sha;
        const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers: ghHeaders });
        if (getRes.ok) {
            const existing = await getRes.json();
            sha = existing.sha;
        } else if (getRes.status !== 404) {
            const errTxt = await getRes.text();
            return res.status(502).json({ success: false, message: `อ่านไฟล์จาก GitHub ไม่สำเร็จ (${getRes.status}): ${errTxt.slice(0, 140)}` });
        }

        // 2. Commit updated JSON directly to GitHub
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
            const errTxt = await putRes.text();
            return res.status(502).json({ success: false, message: `บันทึกขึ้น GitHub ไม่สำเร็จ (${putRes.status}): ${errTxt.slice(0, 140)}` });
        }

        const commitData = await putRes.json();
        return res.status(200).json({
            success: true,
            message: 'บันทึกขึ้น GitHub เรียบร้อยแล้ว (Vercel จะอัปเดตเว็บอัตโนมัติใน ~30 วินาที)',
            commitUrl: commitData?.commit?.html_url || null,
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'เชื่อมต่อ GitHub ขัดข้อง: ' + (err?.message || err) });
    }
}
