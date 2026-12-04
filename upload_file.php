<?php
/**
 * File uploader for Portfolio Admin (images & PDFs) — requires admin password.
 * POST multipart/form-data with field "file". Returns { success, path }.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/private/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    feel_admin_json(405, ['success' => false, 'message' => 'Method Not Allowed']);
}

feel_require_admin();

if (!isset($_FILES['file']) || !is_array($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    feel_admin_json(400, ['success' => false, 'message' => 'อัปโหลดไฟล์ไม่สำเร็จ (ไฟล์อาจใหญ่เกินกำหนดของเซิร์ฟเวอร์)']);
}

$file = $_FILES['file'];
$maxBytes = 20 * 1024 * 1024;
if ($file['size'] > $maxBytes) {
    feel_admin_json(413, ['success' => false, 'message' => 'ไฟล์ต้องมีขนาดไม่เกิน 20 MB']);
}

$allowed = [
    'jpg'  => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'png'  => ['image/png'],
    'webp' => ['image/webp'],
    'gif'  => ['image/gif'],
    'pdf'  => ['application/pdf'],
];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!isset($allowed[$ext])) {
    feel_admin_json(415, ['success' => false, 'message' => 'รองรับเฉพาะไฟล์ JPG, PNG, WEBP, GIF และ PDF']);
}

$mime = '';
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = (string) finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
}
if ($mime !== '' && !in_array($mime, $allowed[$ext], true)) {
    feel_admin_json(415, ['success' => false, 'message' => 'ชนิดไฟล์ไม่ตรงกับนามสกุล']);
}

$uploadDir = __DIR__ . '/uploads';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$base = preg_replace('/[^A-Za-z0-9_-]+/', '-', pathinfo($file['name'], PATHINFO_FILENAME));
$base = trim(substr((string) $base, 0, 40), '-');
if ($base === '') {
    $base = 'file';
}
$name = date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '-' . $base . '.' . $ext;

if (!move_uploaded_file($file['tmp_name'], $uploadDir . '/' . $name)) {
    feel_admin_json(500, ['success' => false, 'message' => 'ไม่สามารถบันทึกไฟล์ได้']);
}

feel_admin_json(200, ['success' => true, 'path' => './uploads/' . $name, 'message' => 'อัปโหลดสำเร็จ']);
