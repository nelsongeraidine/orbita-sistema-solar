@echo off
rem Data de Atualização: 22-12-2026_Versão 1.00
rem Abre a página Órbita em um servidor local. Uso: dois cliques, ou "abrir-orbita.bat pc|celular".
setlocal
chcp 65001 >nul
title Órbita: servidor local
set "PORTA=8770"
set "PASTA=%TEMP%\orbita-servidor"

if not exist "%~dp0index.html" (
  echo Não encontrei o index.html. Gere com: node ferramentas/montar.mjs
  pause
  exit /b 1
)

rem Sem Python a página ainda funciona, aberta direto do arquivo.
python --version >nul 2>&1
if errorlevel 1 (
  echo Python não encontrado: abrindo o arquivo direto, sem servidor.
  start "" "%~dp0index.html"
  exit /b 0
)

set "MODO=%~1"
if /i "%MODO%"=="pc" goto preparar
if /i "%MODO%"=="celular" goto preparar
echo.
echo   Órbita: o Sistema Solar em 3D
echo.
echo   1  Abrir neste computador
echo   2  Abrir também no celular, na mesma rede Wi-Fi
echo.
choice /c 12 /n /m "Escolha 1 ou 2: "
if errorlevel 2 (set "MODO=celular") else (set "MODO=pc")

:preparar
rem Só o index.html vai para a pasta servida: referencias/ e os documentos não ficam expostos na rede.
if not exist "%PASTA%" mkdir "%PASTA%"
copy /y "%~dp0index.html" "%PASTA%\index.html" >nul
if errorlevel 1 (
  echo Não consegui preparar a pasta "%PASTA%".
  pause
  exit /b 1
)

netstat -ano | findstr /r /c:":%PORTA% .*LISTENING" >nul
if not errorlevel 1 (
  echo.
  echo A porta %PORTA% já está em uso. Feche a outra janela do servidor e tente de novo.
  pause
  exit /b 1
)

set "ESCUTA=127.0.0.1"
echo.
echo Neste computador: http://127.0.0.1:%PORTA%/
if /i "%MODO%"=="celular" call :rede
echo.
echo Para encerrar, feche esta janela ou aperte Ctrl+C.
echo.

rem Um segundo de espera para o servidor já estar no ar quando o navegador abrir.
start "" /b cmd /c "ping -n 2 127.0.0.1 >nul & start http://127.0.0.1:%PORTA%/"
python -m http.server %PORTA% --bind %ESCUTA% --directory "%PASTA%"
exit /b

:rede
set "ESCUTA=0.0.0.0"
set "IP="
rem IP da interface que tem a rota padrão: ignora adaptadores virtuais (WSL, VPN, máquinas virtuais).
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } | Select-Object -First 1).IPv4Address.IPAddress"`) do set "IP=%%i"
if defined IP (
  echo No celular:         http://%IP%:%PORTA%/
) else (
  echo Não achei o endereço deste computador na rede. Confira com o comando ipconfig.
)
echo.
echo Se o Windows perguntar sobre o firewall, permita só em redes privadas.
exit /b
