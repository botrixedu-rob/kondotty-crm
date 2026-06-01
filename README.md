# Kondotty Outreach CRM

A lead management CRM for the Kondotty school outreach campaign.  
Built with React · Saves data in browser localStorage · Deployable to GitHub Pages for free.

---

## 🚀 Deploy in 5 Steps

### Step 1 — Create GitHub repo
Go to https://github.com/new  
- Name it: `kondotty-crm`  
- Keep it **Public**  
- Click **Create repository**

### Step 2 — Put this folder on GitHub
Open your terminal inside this folder, then run:

```bash
git init
git add .
git commit -m "Initial CRM"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/kondotty-crm.git
git push -u origin main
```
Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Install dependencies
```bash
npm install
```

### Step 4 — Set your GitHub Pages URL
Open `package.json` and change the `"homepage"` line:
```json
"homepage": "https://YOUR_USERNAME.github.io/kondotty-crm"
```

Then commit and push that change:
```bash
git add package.json
git commit -m "Set homepage"
git push
```

### Step 5 — Deploy!
```bash
npm run deploy
```

That's it. Your CRM will be live at:  
**https://YOUR_USERNAME.github.io/kondotty-crm**

---

## 🔄 Update the live site anytime

Whenever you make changes:
```bash
git add .
git commit -m "your message"
git push
npm run deploy
```

---

## 💾 How data is saved

All your lead data is saved in **localStorage** in the browser.  
- Works offline ✅  
- Survives page refreshes ✅  
- Device-specific (each browser/device has its own data)  
- Use the **⬇ CSV** button to export and back up your data anytime

---

## 🖥 Run locally (without deploying)

```bash
npm install
npm start
```
Opens at http://localhost:3000
