#!/bin/bash
# start-dev.command — macOS / Linux helper
# Make executable: chmod +x start-dev.command
echo "Starting FUCCS PhotoBooth dev runner (macOS/Linux)"
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install || { echo "npm install failed"; exit 1; }
fi

echo "Running dev-runner.js"
node dev-runner.js
