# Self-Hosting Guide

This guide walks through running the crypto analytics stack on your own Linux server without AWS-managed services. The steps assume Ubuntu 22.04 LTS on a fresh VM, but the same approach applies to any modern distribution with minor adjustments.

## 1. Provision the Server

1. Choose a VM with at least **2 vCPU**, **4 GB RAM**, and **40 GB SSD** to leave headroom for Node.js, Redis, and build tooling.
2. Create a non-root sudo user for operations:
   ```bash
   adduser cryptoops
   usermod -aG sudo cryptoops
   ```
3. Harden SSH (optional but recommended): disable password login, change the port, and configure a firewall (`ufw allow OpenSSH`).

## 2. Install System Dependencies

```bash
sudo apt update
sudo apt install -y curl git build-essential nginx redis-server
```

- **Node.js 20:**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
  ```
- **pnpm** (preferred) or npm is already bundled with Node:
  ```bash
  sudo npm install -g pnpm
  ```
- (Optional) **PostgreSQL 15** for future persistence:
  ```bash
  sudo apt install -y postgresql postgresql-contrib
  ```
- Ensure Redis listens on localhost only (`/etc/redis/redis.conf`: `bind 127.0.0.1 ::1`, `protected-mode yes`). Restart with `sudo systemctl restart redis-server`.

## 3. Clone the Repository

```bash
sudo su - cryptoops
mkdir -p ~/apps && cd ~/apps
git clone https://github.com/<your-org>/crypto-metecangurel.git
cd crypto-metecangurel
```

## 4. Configure Environment Variables

1. Copy the sample file and fill in secrets:
   ```bash
   cp .env.example .env
   nano .env
   ```
2. Set values for Binance WebSocket URL, Redis connection, JWT secret, and any external API keys you plan to add later. The backend reads from `.env`; the frontend expects a `.env` with `VITE_API_URL=https://your-domain`.
3. Export environment variables at login by adding `set -a; source /home/cryptoops/apps/crypto-metecangurel/.env; set +a` to `~/.profile` (optional).

## 5. Install and Build the Backend

```bash
cd backend
pnpm install
pnpm build
```

Create a dedicated directory for build artifacts:
```bash
mkdir -p ~/apps/crypto-metecangurel/backend/dist
```

Verify the server runs:
```bash
pnpm start
```
You should see the Express server listening on port `4000` (configurable via `PORT`). Press `Ctrl+C` when ready to continue.

## 6. Install and Build the Frontend

```bash
cd ~/apps/crypto-metecangurel/frontend
pnpm install
pnpm build
```

The static output lands in `dist/`. We'll serve it with Nginx.

## 7. Set Up Process Management (systemd)

Create a systemd service for the backend (as sudo user):

```bash
sudo tee /etc/systemd/system/crypto-backend.service > /dev/null <<'SERVICE'
[Unit]
Description=Crypto Analytics Backend
After=network.target redis-server.service

[Service]
Type=simple
User=cryptoops
WorkingDirectory=/home/cryptoops/apps/crypto-metecangurel/backend
EnvironmentFile=/home/cryptoops/apps/crypto-metecangurel/.env
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
SERVICE
```

Reload and enable the service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now crypto-backend
sudo systemctl status crypto-backend
```

Check logs with `journalctl -u crypto-backend -f`.

## 8. Configure Nginx for the Frontend and Reverse Proxy

Create an Nginx server block:

```bash
sudo tee /etc/nginx/sites-available/crypto.conf > /dev/null <<'NGINX'
server {
    listen 80;
    server_name your-domain.com;

    root /home/cryptoops/apps/crypto-metecangurel/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /socket.io/ {
        proxy_pass http://127.0.0.1:4000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health {
        proxy_pass http://127.0.0.1:4000/health;
    }
}
NGINX
```

Enable and test:
```bash
sudo ln -s /etc/nginx/sites-available/crypto.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

For HTTPS, install a certificate via Let's Encrypt:
```bash
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot
sudo certbot --nginx -d your-domain.com
```
Certbot automatically updates the Nginx config and sets up renewal cron jobs.

## 9. Configure the Frontend to Use HTTPS Backend

Edit `/home/cryptoops/apps/crypto-metecangurel/frontend/.env`:
```
VITE_API_URL=https://your-domain.com
```
Rebuild the frontend and redeploy the static files when environment variables change:
```bash
cd ~/apps/crypto-metecangurel/frontend
pnpm build
sudo systemctl reload nginx
```

## 10. Optional: Docker Compose Deployment on a Single Server

If you prefer containerization:

```bash
cd ~/apps/crypto-metecangurel
cp .env.example .env
# edit .env with secrets
sudo docker compose up -d --build
```

Expose ports 4000 (backend), 5173 (frontend dev) or 80 (if using the production Nginx stage in `frontend.Dockerfile`), and 6379 for Redis if you need remote access (otherwise keep it internal).

## 11. Maintenance Checklist

- **Updates:** Pull changes (`git pull`), reinstall dependencies, rebuild frontend, and restart the backend service.
- **Backups:** Snapshot Redis (if using persistent store), backup `.env`, and keep TLS certificates safe.
- **Monitoring:** Use `journalctl`, Redis logs, and consider adding Prometheus/node_exporter or Uptime Kuma for availability checks.
- **Security:** Keep Ubuntu patched (`sudo unattended-upgrade`), rotate secrets, and restrict inbound ports using `ufw` or cloud security groups.

Following these steps gets the stack running end-to-end on your own server with HTTPS, process supervision, and a clear path for ongoing maintenance.
