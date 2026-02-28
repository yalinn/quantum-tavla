#!/bin/bash
# Quantum Tavla - Başlatma Scripti

echo ""
echo "  ⚛  QUANTUM TAVLA  ⚛"
echo "================================"
echo ""

# Quantum service'i başlat
echo "[1/2] Quantum servis başlatılıyor (port 8000)..."
cd quantum-service

if [ ! -d ".venv" ]; then
  echo "  → Virtual environment oluşturuluyor..."
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt -q
else
  source .venv/bin/activate
fi

uvicorn main:app --port 8000 --host 0.0.0.0 &
QUANTUM_PID=$!
echo "  → Quantum servis PID: $QUANTUM_PID"

sleep 2

# Next.js'i başlat
echo ""
echo "[2/2] Next.js başlatılıyor (port 3000)..."
cd ..
npm run dev &
NEXT_PID=$!

echo ""
echo "================================"
echo "  ✓ http://localhost:3000"
echo "  ✓ Quantum API: http://localhost:8000"
echo "================================"
echo ""
echo "Durdurmak için: Ctrl+C"
echo ""

# Temizlik
cleanup() {
  echo ""
  echo "Kapatılıyor..."
  kill $QUANTUM_PID 2>/dev/null
  kill $NEXT_PID 2>/dev/null
  exit 0
}

trap cleanup SIGINT SIGTERM
wait
