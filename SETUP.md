# 🏥 MedPlus Pharmacy POS — Complete Setup Guide

## System Architecture

```
medplus/
├── frontend/          # React.js SPA
│   ├── src/
│   │   ├── App.jsx    # Main application (all modules)
│   │   └── index.css  # Global styles
│   ├── Dockerfile
│   └── package.json
├── backend/           # Node.js + Express REST API
│   ├── src/
│   │   ├── server.js          # Entry point
│   │   ├── config/
│   │   │   ├── db.js          # PostgreSQL connection pool
│   │   │   ├── migrate.js     # Database migrations
│   │   │   └── seed.js        # Demo data seeder
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT authentication
│   │   └── routes/
│   │       ├── auth.js        # Login, me, change-password
│   │       ├── medicines.js   # Full CRUD + barcode search
│   │       ├── sales.js       # POS transactions
│   │       ├── purchases.js   # Purchase orders
│   │       ├── suppliers.js   # Supplier management
│   │       ├── customers.js   # Customer management
│   │       ├── inventory.js   # Stock alerts
│   │       ├── reports.js     # Analytics & dashboard
│   │       └── users.js       # User management
│   ├── Dockerfile
│   └── package.json
├── docker/
│   └── nginx.conf     # Reverse proxy config
├── docker-compose.yml # Full stack orchestration
└── SETUP.md           # This file
```

---

## 🔑 Default Credentials

| Role        | Email                  | Password   |
|-------------|------------------------|------------|
| Admin       | admin@medplus.com      | admin123   |
| Pharmacist  | pharma@medplus.com     | admin123   |
| Cashier     | cashier@medplus.com    | admin123   |

---

## 💻 Option A — Local Windows Setup (Manual)

### Prerequisites

1. **Node.js 20+** — https://nodejs.org/en/download
2. **PostgreSQL 15+** — https://www.postgresql.org/download/windows/
3. **Git** — https://git-scm.com/download/win

### Step 1 — Set Up PostgreSQL Database

Open **pgAdmin** or **psql** and run:

```sql
CREATE DATABASE medplus_db;
CREATE USER medplus_user WITH ENCRYPTED PASSWORD 'YourPassword123!';
GRANT ALL PRIVILEGES ON DATABASE medplus_db TO medplus_user;
\c medplus_db
GRANT ALL ON SCHEMA public TO medplus_user;
```

### Step 2 — Configure Backend

```cmd
cd medplus\backend
copy .env.example .env
```

Edit `.env` with Notepad:
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=medplus_db
DB_USER=medplus_user
DB_PASSWORD=YourPassword123!
JWT_SECRET=medplus_super_secret_key_change_this_32chars
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### Step 3 — Install & Run Backend

```cmd
cd medplus\backend
npm install
npm run migrate
npm run seed
npm run dev
```

Backend running at: http://localhost:5000
Health check: http://localhost:5000/health

### Step 4 — Install & Run Frontend

Open a **new terminal window**:

```cmd
cd medplus\frontend
npm install
npm start
```

Frontend running at: http://localhost:3000

### Step 5 — Open Browser

Navigate to: **http://localhost:3000**
Login with: admin@medplus.com / admin123

---

## 🐧 Option B — AWS Ubuntu Server with Docker

### Prerequisites on AWS EC2

- Ubuntu 22.04 LTS
- Minimum t2.medium (2 vCPU, 4GB RAM)
- Security Group: Open ports 22, 80, 443, 3000, 5000

### Step 1 — Connect to EC2 & Install Dependencies

```bash
# Connect to your EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install -y ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
  sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) \
  signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin

# Add your user to docker group
sudo usermod -aG docker ubuntu
newgrp docker

# Verify installation
docker --version
docker compose version
```

### Step 2 — Upload Project to EC2

**Option A: Using SCP from your local machine**
```bash
# From your local machine:
scp -i your-key.pem -r ./medplus ubuntu@YOUR_EC2_IP:/home/ubuntu/
```

**Option B: Using Git**
```bash
# On EC2:
sudo apt install -y git
git clone https://github.com/yourusername/medplus.git
cd medplus
```

### Step 3 — Configure Environment

```bash
cd /home/ubuntu/medplus

# Edit docker-compose.yml to change passwords and secrets:
nano docker-compose.yml
```

Change these values in docker-compose.yml:
```yaml
POSTGRES_PASSWORD: YOUR_STRONG_DB_PASSWORD
DB_PASSWORD: YOUR_STRONG_DB_PASSWORD  
JWT_SECRET: YOUR_STRONG_JWT_SECRET_MIN_32_CHARS
FRONTEND_URL: http://YOUR_EC2_PUBLIC_IP
```

### Step 4 — Build and Start All Services

```bash
cd /home/ubuntu/medplus

# Build and start all containers
docker compose up -d --build

# Watch logs
docker compose logs -f

# Check all services are running
docker compose ps
```

Expected output:
```
NAME                STATUS          PORTS
medplus_db          running         0.0.0.0:5432->5432/tcp
medplus_api         running         0.0.0.0:5000->5000/tcp
medplus_frontend    running         0.0.0.0:3000->3000/tcp
medplus_nginx       running         0.0.0.0:80->80/tcp
```

### Step 5 — Run Migrations and Seed Data

```bash
# Run database migrations
docker compose exec backend node src/config/migrate.js

# Seed demo data (optional)
docker compose exec backend node src/config/seed.js
```

### Step 6 — Access the Application

- **Via Nginx (port 80):** http://YOUR_EC2_PUBLIC_IP
- **Direct frontend:** http://YOUR_EC2_PUBLIC_IP:3000
- **API:** http://YOUR_EC2_PUBLIC_IP:5000
- **API Health:** http://YOUR_EC2_PUBLIC_IP:5000/health

---

## 🐳 Docker Management Commands

```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Restart a specific service
docker compose restart backend

# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres

# View running containers
docker compose ps

# Execute command in container
docker compose exec backend node src/config/migrate.js
docker compose exec postgres psql -U medplus_user -d medplus_db

# Remove everything (WARNING: deletes data!)
docker compose down -v --rmi all

# Rebuild after code changes
docker compose up -d --build backend
docker compose up -d --build frontend
```

---

## 🔒 SSL/HTTPS Setup (AWS Production)

### Install Certbot for Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate (replace with your domain)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (certbot adds this automatically)
sudo systemctl status certbot.timer
```

Update `docker/nginx.conf` to enable HTTPS redirect and add:
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;
    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;
    ...
}
```

---

## 📡 REST API Reference

| Method | Endpoint                    | Description               | Auth |
|--------|-----------------------------|---------------------------|------|
| POST   | /api/auth/login             | Login and get JWT token   | No   |
| GET    | /api/auth/me                | Get current user          | Yes  |
| GET    | /api/medicines              | List all medicines        | Yes  |
| GET    | /api/medicines/barcode/:bc  | Find by barcode           | Yes  |
| POST   | /api/medicines              | Add medicine              | Admin/Pharmacist |
| PUT    | /api/medicines/:id          | Update medicine           | Admin/Pharmacist |
| DELETE | /api/medicines/:id          | Delete medicine           | Admin |
| POST   | /api/sales                  | Process a sale/invoice    | Yes  |
| GET    | /api/sales                  | List sales                | Yes  |
| GET    | /api/sales/:id              | Get sale details          | Yes  |
| GET    | /api/suppliers              | List suppliers            | Yes  |
| POST   | /api/suppliers              | Add supplier              | Admin/Pharmacist |
| GET    | /api/customers              | List customers            | Yes  |
| POST   | /api/customers              | Add customer              | Yes  |
| GET    | /api/purchases              | List purchase orders      | Yes  |
| POST   | /api/purchases              | Create purchase order     | Admin/Pharmacist |
| PUT    | /api/purchases/:id/receive  | Receive PO → update stock | Admin/Pharmacist |
| GET    | /api/reports/dashboard      | Dashboard stats           | Yes  |
| GET    | /api/reports/sales-trend    | Sales chart data          | Yes  |
| GET    | /api/reports/profit         | Profit report             | Yes  |
| GET    | /api/inventory/alerts       | Low stock & expiry alerts | Yes  |

---

## 🗄️ Database Schema (PostgreSQL)

```sql
users            → id, name, email, password, role
suppliers        → id, name, contact_person, phone, email, balance_due
medicines        → id, name, generic_name, barcode, category, unit,
                   purchase_price, selling_price, stock_quantity, min_stock,
                   expiry_date, batch_number, supplier_id
customers        → id, name, phone, email, loyalty_points, total_purchases
sales            → id, invoice_number, customer_id, subtotal, discount,
                   tax, total_amount, payment_method, sale_date
sale_items       → id, sale_id, medicine_id, quantity, unit_price
purchase_orders  → id, po_number, supplier_id, status, total_amount
purchase_items   → id, po_id, medicine_id, quantity, unit_cost
payments         → id, sale_id, amount, method
```

---

## ⌨️ POS Keyboard Shortcuts

| Key       | Action              |
|-----------|---------------------|
| F2        | Focus search bar    |
| Enter     | Add first result    |
| Escape    | Clear search        |
| F8        | Process payment     |
| F9        | Print last receipt  |

---

## 🔧 Troubleshooting

**Database connection failed:**
```bash
docker compose logs postgres
# Ensure postgres is healthy before starting backend
docker compose ps
```

**Port already in use:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux
sudo lsof -i :5000
sudo kill -9 <PID>
```

**Frontend can't reach API:**
- Check `REACT_APP_API_URL` in frontend `.env`
- Ensure backend is running on port 5000
- Check browser console for CORS errors

**npm install fails:**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 Support

For issues, create a GitHub issue or contact: support@medplus.com

Built with ❤️ — MedPlus Pharmacy POS v2.0
