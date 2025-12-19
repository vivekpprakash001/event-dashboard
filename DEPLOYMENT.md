# Deployment Guidelines for Event Dashboard

## Overview
This is a React + Vite frontend application that requires:
- Build command: `npm run build`
- Environment variable: `VITE_API_URL` (backend API URL)
- Output directory: `dist/`

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend API must be deployed and accessible
- Domain name (optional but recommended)

---

## Deployment Options

### Option 1: Vercel (Recommended for quick deployment)

**Steps:**

1. **Install Vercel CLI (optional):**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```
   
   Or deploy via Vercel Dashboard:
   - Go to https://vercel.com
   - Import your Git repository
   - Configure project settings

4. **Set Environment Variables in Vercel Dashboard:**
   - Go to Project Settings → Environment Variables
   - Add: `VITE_API_URL` = `https://your-backend-api.com` (without trailing slash)
   - Redeploy after adding environment variables

5. **Build Settings:**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

**Note:** The `vercel.json` file is already configured for SPA routing.

---

### Option 2: Netlify

**Steps:**

1. **Install Netlify CLI (optional):**
   ```bash
   npm install -g netlify-cli
   ```

2. **Create `netlify.toml` file** in project root:
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

3. **Deploy via CLI:**
   ```bash
   netlify deploy --prod --dir=dist
   ```
   
   Or via Netlify Dashboard:
   - Go to https://netlify.com
   - Drag and drop the `dist` folder, or
   - Connect your Git repository

4. **Set Environment Variables:**
   - Site Settings → Build & Deploy → Environment Variables
   - Add: `VITE_API_URL` = `https://your-backend-api.com`
   - Trigger a new deploy

---

### Option 3: Traditional Server with Nginx

**Steps:**

1. **Build the project with environment variable:**
   ```bash
   npm install
   VITE_API_URL=https://your-backend-api.com npm run build
   ```
   
   Or create `.env.production` file:
   ```env
   VITE_API_URL=https://your-backend-api.com
   ```
   Then build:
   ```bash
   npm run build
   ```

2. **Upload `dist` folder to server:**
   - Use SCP, SFTP, or rsync to upload to `/var/www/event-dashboard/`
   ```bash
   scp -r dist/* user@your-server:/var/www/event-dashboard/
   ```

3. **Configure Nginx:**
   - Copy `event-dashboard.nginx` configuration
   - Update `server_name` with your domain
   - Update `root` path if different
   - Place in `/etc/nginx/sites-available/event-dashboard`
   - Create symlink: 
     ```bash
     sudo ln -s /etc/nginx/sites-available/event-dashboard /etc/nginx/sites-enabled/
     ```
   - Test: `sudo nginx -t`
   - Reload: `sudo systemctl reload nginx`

4. **Configure SSL (HTTPS) with Let's Encrypt:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

### Option 4: Docker Deployment

**Steps:**

1. **Create `Dockerfile`** in project root:
   ```dockerfile
   # Build stage
   FROM node:18-alpine as build
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   ARG VITE_API_URL
   ENV VITE_API_URL=$VITE_API_URL
   RUN npm run build

   # Production stage
   FROM nginx:alpine
   COPY --from=build /app/dist /usr/share/nginx/html
   COPY event-dashboard.nginx /etc/nginx/conf.d/default.conf
   EXPOSE 80
   CMD ["nginx", "-g", "daemon off;"]
   ```

2. **Build Docker image:**
   ```bash
   docker build --build-arg VITE_API_URL=https://your-backend-api.com -t event-dashboard .
   ```

3. **Run container:**
   ```bash
   docker run -d -p 80:80 event-dashboard
   ```

---

## Environment Variables

### Required Variable:
- `VITE_API_URL`: Your backend API base URL (e.g., `https://api.yourdomain.com` or `http://localhost:8000`)

**Important:** 
- Vite environment variables must start with `VITE_`
- Environment variables are embedded at **build time**, not runtime
- You must rebuild after changing environment variables
- For production, create `.env.production` or set in CI/CD platform

### Creating `.env.production`:
```env
VITE_API_URL=https://your-production-api.com
```

### Creating `.env.local` (for local development):
```env
VITE_API_URL=http://localhost:8000
```

---

## Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Preview production build locally
npm run preview
```

The build output will be in the `dist/` directory.

---

## Post-Deployment Checklist

- [ ] Verify environment variable `VITE_API_URL` is set correctly
- [ ] Test all API endpoints are accessible from frontend
- [ ] Verify routing works (refresh page on any route)
- [ ] Check browser console for errors
- [ ] Test authentication flow (login/logout)
- [ ] Verify CORS is configured correctly on backend
- [ ] Test responsive design on mobile devices
- [ ] Verify SSL/HTTPS is enabled (for production)
- [ ] Check loading performance
- [ ] Verify images and assets load correctly

---

## Troubleshooting

### Issue: API calls failing
- Check `VITE_API_URL` is set correctly
- Verify backend is accessible from frontend domain
- Check CORS configuration on backend
- Check browser console for errors
- Verify the API URL doesn't have a trailing slash

### Issue: 404 on page refresh (SPA routing)
- Ensure server is configured to serve `index.html` for all routes
- Check `vercel.json` or nginx configuration includes SPA redirect
- Verify the redirect rule is: `/* → /index.html` with status 200

### Issue: Environment variables not working
- Rebuild after changing environment variables
- Verify variable name starts with `VITE_`
- Check `.env.production` file exists and is in root directory
- For Vercel/Netlify, check environment variables are set in dashboard

### Issue: CORS errors
- Ensure backend allows requests from your frontend domain
- Check backend CORS configuration includes frontend URL
- Verify API is accessible from browser

---

## Quick Start Commands

### For Vercel:
```bash
vercel login
vercel
# Set VITE_API_URL in Vercel dashboard, then:
vercel --prod
```

### For Netlify:
```bash
npm run build
netlify deploy --prod --dir=dist
```

### For Traditional Server:
```bash
VITE_API_URL=https://api.yourdomain.com npm run build
scp -r dist/* user@server:/var/www/event-dashboard/
```

---

## Additional Resources

- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [React Router Deployment](https://reactrouter.com/en/main/start/overview#deploying)

---

## Notes

- The backend API should be deployed separately
- Ensure backend API is accessible from the frontend domain
- CORS must be configured on the backend to allow requests from the frontend domain
- For production, always use HTTPS for both frontend and backend

