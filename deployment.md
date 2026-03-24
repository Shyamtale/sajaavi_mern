# SAAJAVIII - Deployment Guide

This guide will help you take your local jewelry store live on the internet so anyone can visit it!

## Phase 1: MongoDB Atlas (Database)
Your local database won't work in the cloud. You need a free cloud database.
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a **Free Cluster**.
3. Under "Network Access", allow access from **0.0.0.0/0** (everywhere).
4. Under "Database Access", create a user and save the password.
5. Click **Connect** -> **Drivers** -> **Node.js** and copy your `connection string`.
   - It looks like: `mongodb+srv://user:<password>@cluster.mongodb.net/saajaviii`

## Phase 2: Cloudinary (Images)
1. Sign up at [Cloudinary](https://cloudinary.com/).
2. Copy your **Cloud Name**, **API Key**, and **API Secret** from the Dashboard.
3. Add these to your Backend environment variables on Render (see below).

## Phase 3: Backend Deployment (Render.com)
1. Sign up at [Render.com](https://render.com/).
2. Click **New** -> **Web Service**.
3. Connect your GitHub repository.
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. **Environment Variables** (Add all from your local `backend/.env`):
   - `MONGODB_URI`: (Your Atlas connection string)
   - `PORT`: `5000`
   - `RAZORPAY_KEY_ID`: (Your Razorpay key)
   - `RAZORPAY_KEY_SECRET`: (Your Razorpay secret)
   - `EMAIL_USER`: `saajaviii.orders@gmail.com`
   - `EMAIL_PASS`: `jtekpecsbpggncxo`
   - `CLOUDINARY_CLOUD_NAME`: ...
   - `CLOUDINARY_API_KEY`: ...
   - `CLOUDINARY_API_SECRET`: ...
6. Once deployed, Render will give you a URL like `https://saajaviii-backend.onrender.com`. **Copy this.**

## Phase 4: Frontend Deployment (Vercel)
1. Sign up at [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. **Environment Variables**:
   - `VITE_RAZORPAY_KEY_ID`: (Your Razorpay key)
   - `VITE_API_URL`: (The Render backend URL you just copied!)
5. Click **Deploy**.

**Congratulations! Your store is now live at your Vercel URL!**
