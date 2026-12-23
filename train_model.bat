@echo off
echo ====================================================
echo Training MobileNetV2 CNN on Waste Dataset...
echo ====================================================
cd /d "%~dp0backend"
python train.py
pause
