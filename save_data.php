<?php
/**
 * Backend Data Saver for Portfolio Admin (admin.html)
 * Saves site data to data/portfolio_data.json — requires admin password.
 *   POST save_data.php                 -> save full JSON body
 *   POST save_data.php?action=verify   -> check password only
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/private/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    feel_admin_json(405, ['success' => false, 'message' => 'Method Not Allowed']);
}

feel_require_admin();

if (($_GET['action'] ?? '') === 'verify') {
    feel_admin_json(200, ['success' => true, 'message' => 'เข้าสู่ระบบสำเร็จ']);
}

$input = file_get_contents('php://input');
if ($input === false || $input === '') {
    feel_admin_json(400, ['success' => false, 'message' => 'ไม่พบข้อมูลที่ส่งมา']);
}
if (strlen($input) > 2 * 1024 * 1024) {
    feel_admin_json(413, ['success' => false, 'message' => 'ข้อมูลมีขนาดใหญ่เกินไป']);
}

$data = json_decode($input, true);
if (!is_array($data) || !isset($data['projects']) || !is_array($data['projects'])
    || !isset($data['about']) || !is_array($data['about'])) {
    feel_admin_json(400, ['success' => false, 'message' => 'รูปแบบข้อมูล JSON ไม่ถูกต้อง']);
}

// Never store a password in the public data file
unset($data['adminPassword']);

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}
$dataFile = $dataDir . '/portfolio_data.json';

if (file_exists($dataFile)) {
    @copy($dataFile, $dataDir . '/portfolio_data.backup.json');
}

$json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$result = file_put_contents($dataFile, $json, LOCK_EX);
if ($result === false) {
    feel_admin_json(500, ['success' => false, 'message' => 'ไม่สามารถบันทึกไฟล์ข้อมูลลงเซิร์ฟเวอร์ได้']);
}

feel_admin_json(200, [
    'success' => true,
    'message' => 'บันทึกข้อมูลเรียบร้อยแล้ว',
    'timestamp' => time(),
    'bytes' => $result,
]);
