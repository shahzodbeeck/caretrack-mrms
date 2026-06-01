# Deployment — CareTrack MRMS → medicen.shahzod.app

The whole stack runs in Docker. Because **ports 80, 443 and 5432 are already in use**
on the server, the app publishes **one** port on localhost (`8090` by default), and your
**existing** reverse proxy (the one already on 443) forwards the domain to it.

```
Internet ──HTTPS──> [ existing nginx/traefik on :443 ]
                          │  medicen.shahzod.app
                          ▼
                  127.0.0.1:8090  ──> [ web (nginx) ]  ──/api──> [ backend :8000 ] ──> [ db :5432 ]
                                         frontend SPA                Express API          PostgreSQL
                                         (all three inside Docker, internal network)
```

## 1. Prerequisites
- Docker + Docker Compose on the server
- A reverse proxy already handling 80/443 (nginx, Traefik, Nginx Proxy Manager…)
- DNS: `medicen.shahzod.app` → server IP

## 2. Bring the stack up
```bash
git clone https://github.com/<username>/caretrack-mrms.git
cd caretrack-mrms

cp .env.example .env
nano .env                 # set DB_PASSWORD and JWT_SECRET (keep WEB_PORT=8090 unless taken)

docker compose up -d --build
```
On first start the backend automatically runs migrations and seeds the demo data
(15 doctors, 50 patients, 60 diagnoses). Restarts keep existing data.

Check it locally on the server:
```bash
curl -I http://127.0.0.1:8090            # frontend
curl http://127.0.0.1:8090/api/health/   # {"status":"ok"}
```

## 3. Point the domain at it
Add the vhost to your existing nginx and enable HTTPS:
```bash
sudo cp deploy/medicen.shahzod.app.conf /etc/nginx/sites-available/medicen.shahzod.app
sudo ln -s /etc/nginx/sites-available/medicen.shahzod.app /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d medicen.shahzod.app
```
> Traefik / NPM users: same idea — just route `medicen.shahzod.app` → `127.0.0.1:8090`.

Now open **https://medicen.shahzod.app**.

## 4. Demo accounts
| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Admin — full CRUD |
| `clinician` | `clinician123` | Clinician — read + update |
| `doctor` | `doctor123` | Doctor — read + update |

## Useful commands
```bash
docker compose logs -f backend        # API logs
docker compose exec backend npm run seed   # re-seed manually (wipes + refills)
docker compose down                   # stop
docker compose down -v                # stop + delete the database volume
```

## Changing the port
If `8090` is also taken, set another in `.env` (`WEB_PORT=8091`) and update the
`proxy_pass` line in `deploy/medicen.shahzod.app.conf` to match.
