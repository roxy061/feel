@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === ดึงข้อมูลล่าสุดจาก GitHub (รวมข้อมูลที่แก้จากหน้าแอดมิน Vercel) ===
git add -A
git diff --cached --quiet || git commit -m "update %date% %time%"
git pull --rebase origin main
if errorlevel 1 (
  echo.
  echo [!] เกิด conflict - ยังไม่ได้ push กรุณาแก้ไฟล์ที่ชนกัน แล้วรัน: git rebase --continue
  pause
  exit /b 1
)
git push origin main
echo.
echo === เสร็จแล้ว Vercel จะอัปเดตใน ~30 วินาที ===
pause
