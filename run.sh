#!/bin/bash
echo "Starting University Event Management System..."
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
