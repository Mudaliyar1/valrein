# Valrein Production Setup Guide

## Pre-Deployment Checklist

- [ ] All environment variables set in `.env`
- [ ] HTTPS/SSL certificates obtained
- [ ] MongoDB backup configured
- [ ] PM2 installed globally
- [ ] Logs directory created
- [ ] Reverse proxy (Nginx/Apache) configured

## Environment Setup

### Add these to `.env` for production:

```env
NODE_ENV=production
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
MONGODB_URI=your_production_mongodb_uri
RAZORPAY_KEY_ID=your_production_key
RAZORPAY_KEY_SECRET=your_production_secret
SESSION_SECRET=your_secure_random_secret
PORT=3000
```

## Installation & Startup

### 1. First Time Setup
```bash
npm install
pm2 install pm2-logrotate  # Auto-rotate logs
pm2 start ecosystem.config.js --env production
pm2 save  # Save PM2 state
pm2 startup  # Auto-restart on reboot
```

### 2. View Status
```bash
npm run pm2:status      # Show running processes
npm run pm2:logs        # View logs
npm run pm2:monit       # Monitor in real-time
```

### 3. Manage Processes
```bash
npm run pm2:restart     # Restart the app
npm run pm2:stop        # Stop the app
npm run pm2:kill        # Kill all PM2 processes
```

## Health Monitoring

### Health Check Endpoint
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-28T10:30:45.123Z",
  "uptime": 3600,
  "environment": "production"
}
```

## Security Features Enabled

✅ **Helmet** - Security headers  
✅ **CORS** - Cross-origin control  
✅ **Rate Limiting** - 100 requests/15min per IP  
✅ **Auth Rate Limiting** - 5 login attempts/15min  
✅ **Environment Validation** - Required vars checked  
✅ **Graceful Shutdown** - Clean process termination  
✅ **Error Handling** - Comprehensive error logging  

## Nginx Reverse Proxy Configuration

```nginx
upstream valrein_app {
  server localhost:3000;
  keepalive 64;
}

server {
  listen 80;
  server_name yourdomain.com www.yourdomain.com;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name yourdomain.com www.yourdomain.com;

  ssl_certificate /path/to/certificate.crt;
  ssl_certificate_key /path/to/private.key;

  client_max_body_size 10M;

  location / {
    proxy_pass http://valrein_app;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /health {
    access_log off;
    proxy_pass http://valrein_app;
  }
}
```

## Log Rotation Setup

Logs are automatically rotated with `pm2-logrotate`:

- **Error logs**: `./logs/error.log`
- **Output logs**: `./logs/out.log`
- **Combined logs**: `./logs/combined.log`

View logs:
```bash
npm run pm2:logs
pm2 logs valrein --lines 100
```

## Monitoring & Alerts

### CPU & Memory Limits
- Max memory: 500MB (auto-restart if exceeded)
- Cluster mode: Uses all CPU cores

### Restart Policies
- Max 10 restarts per hour
- Min 10 seconds uptime between restarts
- Exponential backoff: 100ms → 1s → 10s...

### Graceful Shutdown
- 10 second timeout for clean shutdown
- Waits for pending requests to complete
- Force kill if still running after timeout

## Performance Optimization

- **Clustering**: Uses all available CPU cores
- **Rate Limiting**: Prevents abuse
- **Body Size Limit**: 10MB maximum
- **Request Timeout**: 5 seconds
- **Keep-Alive**: Enabled for connection reuse

## Backup & Recovery

### Automated PM2 State
```bash
pm2 save      # Save current state
pm2 resurrect # Restore saved state
```

### MongoDB Backups
```bash
# Add to crontab for daily backups
0 2 * * * mongodump -u $MONGO_USER -p $MONGO_PASS -d valrein -o /backups/$(date +\%Y\%m\%d)
```

## Deployment Checklist

- [ ] Test in development first
- [ ] Run `npm run prod` to verify production mode
- [ ] Check health endpoint: `curl localhost:3000/health`
- [ ] Monitor logs for errors: `npm run pm2:logs`
- [ ] Test all critical features
- [ ] Set up SSL/HTTPS
- [ ] Configure Nginx reverse proxy
- [ ] Set up automated backups
- [ ] Enable PM2 auto-restart on reboot

## Troubleshooting

### App keeps restarting
```bash
npm run pm2:logs  # Check error logs
pm2 describe valrein  # View detailed info
```

### High memory usage
- Check for memory leaks
- Increase `max_memory_restart` in `ecosystem.config.js`
- Monitor with: `npm run pm2:monit`

### Connection issues
```bash
# Verify environment variables
node -e "require('dotenv').config(); console.log(process.env.MONGODB_URI)"

# Test MongoDB connection directly
npm test
```

### PM2 won't start
```bash
pm2 kill
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Performance Metrics

Monitor these key metrics:
- **CPU Usage**: Should stay < 80%
- **Memory**: Should stay < 400MB
- **Response Time**: Should be < 100ms
- **Error Rate**: Should be < 0.1%

Use:
```bash
npm run pm2:monit
```

---

For more information, visit:
- [PM2 Documentation](https://pm2.keymetrics.io/)
- [Helmet Documentation](https://helmetjs.github.io/)
- [Express Rate Limit](https://github.com/nfriedly/express-rate-limit)
