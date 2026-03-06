# Sclera DeviceIQ — Deploy to Vercel

## Option A: Vercel CLI (Fastest — 2 minutes)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Go into the project folder
cd sclera-deviceiq

# 3. Install dependencies
npm install

# 4. Deploy (follow prompts — log in with GitHub/Google)
vercel

# For production URL:
vercel --prod
```

Vercel will give you a live URL like: https://sclera-deviceiq.vercel.app

---

## Option B: GitHub + Vercel Dashboard (No CLI needed)

1. Create a new GitHub repo: https://github.com/new
2. Push this folder:
   ```bash
   cd sclera-deviceiq
   git init
   git add .
   git commit -m "Initial: Sclera DeviceIQ"
   git remote add origin https://github.com/YOUR_USERNAME/sclera-deviceiq.git
   git push -u origin main
   ```
3. Go to https://vercel.com/new
4. Import your GitHub repo
5. Click Deploy — done!

Every future `git push` auto-deploys.

---

## Environment Variables (set in Vercel dashboard)

| Key | Value |
|-----|-------|
| `REACT_APP_ANTHROPIC_API_KEY` | Your Anthropic API key |
| `REACT_APP_API_BASE_URL` | Your AWS backend URL (when ready) |

Set these at: https://vercel.com/[your-team]/sclera-deviceiq/settings/environment-variables

---

## Project Structure
```
sclera-deviceiq/
├── public/
│   └── index.html
├── src/
│   ├── index.js
│   └── App.jsx          ← Main application
├── package.json
├── vercel.json
└── DEPLOY.md
```
