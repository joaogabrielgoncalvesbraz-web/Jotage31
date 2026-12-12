@echo off
REM Arraste um projeto.json em cima deste arquivo, ou de dois cliques para usar o exemplo.
cd /d "%~dp0"
py -m pip install -q -r requirements.txt
if "%~1"=="" (py gerar_rascunho.py exemplo\projeto.json --substituir) else (py gerar_rascunho.py "%~1" --substituir)
pause
