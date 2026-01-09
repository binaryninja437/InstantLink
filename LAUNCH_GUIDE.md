# 🚀 InstantLink Launch Guide

## Part 1: Deploy Landing Page to Vercel (20 minutes)

### Step 1: Create Formspree Account (2 min)
1. Go to [formspree.io](https://formspree.io)
2. Sign up with your email
3. Create a new form → Name it "InstantLink Waitlist"
4. Copy your form ID (looks like `xyzabcde`)
5. Update `frontend/src/pages/Landing.jsx`:
   - Find: `https://formspree.io/f/YOUR_FORM_ID`
   - Replace `YOUR_FORM_ID` with your actual ID

### Step 2: Push to GitHub (5 min)
```bash
# In the instantlink folder
git init
git add .
git commit -m "Initial commit - InstantLink MVP"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/instantlink.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy to Vercel (5 min)
1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click "Add New Project"
3. Import your `instantlink` repository
4. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**
6. Wait 2-3 minutes → Your site is live! 🎉

### Step 4: Custom Domain (Optional, 5 min)
1. In Vercel dashboard → Your project → Settings → Domains
2. Add your domain (e.g., `instantlink.app`)
3. Update DNS records as shown
4. Wait for SSL certificate (automatic)

### Your Landing Page URLs:
- Vercel URL: `https://instantlink-xxx.vercel.app`
- Custom Domain: `https://instantlink.app` (if configured)

---

## Part 2: Meta Developer App Setup (45 minutes)

### Prerequisites Checklist
- [ ] Instagram Business or Creator Account
- [ ] Facebook Page connected to your Instagram
- [ ] Business email address
- [ ] Business name (can be your name for now)

### Step 1: Create Meta Developer Account (5 min)
1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Click "Get Started"
3. Log in with your Facebook account
4. Accept the terms
5. Verify your account (phone number)

### Step 2: Create a New App (5 min)
1. Go to [Meta App Dashboard](https://developers.facebook.com/apps/)
2. Click "Create App"
3. Select **"Other"** → Next
4. Select **"Business"** type → Next
5. Fill in:
   - **App Name:** InstantLink
   - **Contact Email:** your@email.com
   - **Business Account:** Create one if needed
6. Click "Create App"

### Step 3: Add Required Products (10 min)
In your app dashboard, add these products:

#### 3a. Add Instagram Basic Display
1. Find "Instagram Basic Display" → Click "Set Up"
2. Go to Settings → Basic
3. Add **Instagram App ID** and **Instagram App Secret** (auto-generated)
4. Valid OAuth Redirect URIs: 
   ```
   https://your-domain.com/api/auth/instagram/callback
   http://localhost:5000/api/auth/instagram/callback
   ```
5. Deauthorize Callback URL: `https://your-domain.com/api/auth/instagram/deauthorize`
6. Data Deletion Request URL: `https://your-domain.com/api/auth/instagram/delete`
7. Click "Save Changes"

#### 3b. Add Messenger (for DMs)
1. Find "Messenger" → Click "Set Up"
2. This enables the Instagram Messaging API

#### 3c. Add Webhooks
1. Find "Webhooks" → Click "Set Up"
2. We'll configure this after deployment

### Step 4: Configure Instagram Settings (10 min)
1. Go to App Dashboard → Instagram → Basic Display
2. Add Instagram Tester:
   - Click "Add Instagram Testers"
   - Enter your Instagram username
   - Go to Instagram → Settings → Apps and Websites → Tester Invites → Accept
3. Generate Token:
   - Click "Generate Token" for your test user
   - This is for testing only (expires in 60 days)

### Step 5: Get Your App Credentials (2 min)
1. Go to App Dashboard → Settings → Basic
2. Copy these values to your `backend/.env`:
   ```env
   META_APP_ID=your_app_id_here
   META_APP_SECRET=your_app_secret_here
   ```

### Step 6: Request Permissions (5 min)
1. Go to App Dashboard → App Review → Permissions and Features
2. Request these permissions:
   - `instagram_basic` - Get user profile info
   - `instagram_manage_messages` - Send and receive DMs
   - `instagram_manage_comments` - Read comments on posts
   - `pages_show_list` - List Facebook pages
   - `pages_messaging` - Send messages as page
   - `pages_manage_metadata` - Subscribe to webhooks

**Note:** Some permissions require App Review. That's Part 3!

---

## Part 3: App Review Preparation (30 minutes)

### What Meta Reviewers Need

#### 1. Privacy Policy (Required)
Create a page at `https://your-domain.com/privacy` with this content:

```markdown
# Privacy Policy for InstantLink

Last updated: [DATE]

## What We Collect
- Instagram username and profile info
- Comments on your posts (to detect keywords)
- Contact information of users who comment

## How We Use Data
- To send automated DMs when keywords are detected
- To track automation performance
- To improve our service

## Data Storage
- Data is stored securely on encrypted servers
- We never sell your data to third parties
- You can delete your data at any time

## Instagram Data
- We access your Instagram through official Meta APIs
- We only read comments you've authorized
- We only send DMs you've configured

## Contact
Email: your@email.com

## Data Deletion
To delete your data, email us or use the delete button in Settings.
```

#### 2. Screen Recording (Required)
Record a video showing:
1. User logs in to InstantLink
2. User connects their Instagram account
3. User creates an automation (keyword + message)
4. Show a comment being posted
5. Show the DM being sent automatically

**Tools:** Loom, OBS, or QuickTime

#### 3. Test Account
Create a test Instagram account that reviewers can use:
- Username: `instantlink_test_123`
- Password: `TestPassword123!`
- Must be a Business/Creator account

#### 4. Detailed Use Case
Write a clear explanation:

```
InstantLink helps Instagram creators automatically send links to followers.

USE CASE:
1. Creator posts a Reel about a product
2. Creator tells followers: "Comment LINK to get the product link"
3. Followers comment "LINK" on the post
4. InstantLink detects the keyword and sends a DM with the link
5. Creator converts more followers to customers

WHY WE NEED THESE PERMISSIONS:
- instagram_basic: To get the user's Instagram account info
- instagram_manage_messages: To send DMs to followers who comment
- instagram_manage_comments: To read comments and detect keywords
- pages_messaging: Required by Meta for Instagram DM access
```

---

## Part 4: Configure Webhooks (After Deployment)

### Step 1: Set Up Webhook URL
1. Deploy your backend to a server (Railway/Render/Heroku)
2. Your webhook URL will be: `https://your-api.com/api/webhook/instagram`

### Step 2: Configure in Meta Dashboard
1. Go to App Dashboard → Webhooks
2. Click "Add Subscription" → Instagram
3. Callback URL: `https://your-api.com/api/webhook/instagram`
4. Verify Token: `instantlink_webhook_2024` (from your .env)
5. Subscribe to:
   - `messages` - DM events
   - `messaging_postbacks` - Button clicks
   - `comments` - Comment events
6. Click "Verify and Save"

### Step 3: Test Webhook
```bash
# Your backend should log webhook events
curl -X POST https://your-api.com/api/webhook/instagram \
  -H "Content-Type: application/json" \
  -d '{"object":"instagram","entry":[{"id":"123","messaging":[{"sender":{"id":"456"},"message":{"text":"test"}}]}]}'
```

---

## 🎯 Submission Checklist

Before submitting for App Review:

- [ ] Privacy Policy page is live
- [ ] Screen recording uploaded
- [ ] Test account created and credentials provided
- [ ] All permission justifications written
- [ ] Business verification complete (if required)
- [ ] Webhook URL configured and working

### Submit for Review
1. Go to App Dashboard → App Review → Requests
2. Click "Start a Submission"
3. Add all requested permissions
4. Upload your screen recording
5. Provide test account credentials
6. Submit!

**Expected Timeline:**
- First response: 5-10 business days
- Common: Rejected with feedback
- Resubmit with fixes: 5-10 more days
- Total: 2-8 weeks (plan for 2-3 months worst case)

---

## 🚀 Launch Checklist

### Today
- [ ] Deploy landing page to Vercel
- [ ] Set up Formspree for waitlist
- [ ] Create Meta Developer account
- [ ] Create Meta App
- [ ] Add Instagram products

### This Week
- [ ] Create privacy policy page
- [ ] Record demo video
- [ ] Submit for App Review
- [ ] Share landing page on social media
- [ ] Reach out to 10 creator friends for beta

### While Waiting for Approval
- [ ] Build analytics dashboard
- [ ] Add email capture feature
- [ ] Grow waitlist to 200+
- [ ] Create content about the product
- [ ] Prepare onboarding flow

---

## 📞 Quick Support

**Meta App Review taking too long?**
- Use Meta Business Help Center
- Join Meta Developer Community
- Be patient - this is normal!

**Webhook not working?**
- Check your server logs
- Verify the callback URL is HTTPS
- Make sure verify token matches

**Need help?**
- Meta Developer Docs: https://developers.facebook.com/docs/instagram-api
- Instagram Messaging API: https://developers.facebook.com/docs/messenger-platform/instagram

Good luck, founder! 🔥
