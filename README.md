# ConsentChain — Blockchain-Based DPDP Consent Management Portal

> A Blockchain-Based Decentralized Consent Management Protocol for DPDP Compliance  
> Department of CSE (AI & ML), Kommuri Pratap Reddy Institute of Technology, Hyderabad

**Authors:** Mrs. G. Sujatha · K. Anusha · K. Haritha · V. Ajay Kumar

---

## About

This is a front-end prototype of a blockchain-based consent management system built for the Digital Personal Data Protection (DPDP) Act. It demonstrates:

- Granting and revoking user consent per organization and purpose
- Immutable audit trail simulation with block numbers and transaction hashes
- DPDP legal basis tagging per consent type
- LocalStorage persistence across browser sessions
- CSV export of the full audit log

---

## Project Structure

```
blockchain-consent/
├── index.html    — Main HTML structure & layout
├── style.css     — All styles (light + dark mode, responsive)
├── app.js        — Application logic, state, rendering
└── README.md     — This file
```

---

## Run Locally

No build tools or dependencies needed. Just open the file in a browser:

```bash
# Option 1 — double-click
open index.html

# Option 2 — VS Code Live Server (recommended)
# Right-click index.html → Open with Live Server

# Option 3 — Python quick server
python3 -m http.server 3000
# Then visit http://localhost:3000
```

---

## Push to GitHub

### First time setup

```bash
# 1. Navigate into the project folder
cd blockchain-consent

# 2. Initialize git
git init

# 3. Add all files
git add .

# 4. First commit
git commit -m "Initial commit: ConsentChain DPDP consent management portal"

# 5. Create a repo on GitHub (github.com → New repository)
#    Name it: blockchain-consent  (or any name you like)
#    Leave it empty (no README, no .gitignore)

# 6. Connect and push
git remote add origin https://github.com/YOUR_USERNAME/blockchain-consent.git
git branch -M main
git push -u origin main
```

### Subsequent updates

```bash
git add .
git commit -m "describe your change here"
git push
```

---

## Deploy for Free (GitHub Pages)

After pushing to GitHub:

1. Go to your repo on GitHub
2. Click **Settings** → **Pages**
3. Under "Source", select **Deploy from a branch**
4. Choose **main** branch → **/ (root)** → Save
5. Your site will be live at:  
   `https://YOUR_USERNAME.github.io/blockchain-consent/`

---

## Features

| Feature | Description |
|---|---|
| Consent toggle | Grant or revoke each consent with a single toggle |
| Revocation confirmation | Modal dialog prevents accidental revocation |
| On-chain simulation | Each action generates a fake TX hash and block number |
| Audit log | Append-only log of all consent events |
| CSV export | Download full audit trail as a spreadsheet |
| Persistence | State saved to browser LocalStorage across sessions |
| Dark mode | Automatic via `prefers-color-scheme` |
| Responsive | Works on mobile and tablet |

---

## Organizations Included

| Organization | Sector | Consent Types |
|---|---|---|
| Apollo Hospitals | Healthcare | Medical records, Diagnosis, Treatment plans, Insurance |
| HDFC Bank | Financial Services | Transactions, Credit score, KYC, Loan processing |
| Zomato | Food & Delivery | Location, Order history, Dietary prefs, Marketing |
| IRCTC | Government / Transport | Travel history, Identity, Payment, Booking prefs |

---

## Tech Stack

- Vanilla HTML5, CSS3, JavaScript (ES2020)
- [Tabler Icons](https://tabler-icons.io/) (CDN)
- No frameworks, no build tools, no dependencies

---

## License

For academic and research purposes — Kommuri Pratap Reddy Institute of Technology, 2025.
# blockchain-consent
