.PHONY: backend-install backend-dev backend-test frontend-install frontend-dev frontend-build dev docker-up

backend-install:
	cd backend && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements-dev.txt

backend-dev:
	cd backend && .venv/bin/uvicorn server:app --reload --port 8000

backend-test:
	cd backend && .venv/bin/pytest -v

frontend-install:
	cd frontend && npm install

frontend-dev:
	cd frontend && npm run dev

frontend-build:
	cd frontend && npm run lint && npm run build

dev:
	@echo "Run backend and frontend in two terminals:"
	@echo "  Terminal 1: make backend-dev"
	@echo "  Terminal 2: make frontend-dev"

docker-up:
	docker compose up --build
