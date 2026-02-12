# Gemini AI Chatbot Setup Guide

## Overview
The PetConnect chatbot uses Google's Gemini AI to provide role-based assistance for sellers, buyers, and veterinarians.

## Prerequisites
1. A Google Cloud account
2. Access to Google AI Studio or Google Cloud Console

## Step 1: Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey) or [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable the **Generative Language API**
4. Go to **API Keys** section
5. Click **Create API Key**
6. Copy your API key

## Step 2: Add API Key to Backend

1. Open your backend `.env` file (create one if it doesn't exist in the `backend/` directory)
2. Add the following line:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
3. Replace `your_api_key_here` with your actual API key from Step 1

## Step 3: Restart Backend Server

After adding the API key, restart your backend server:
```bash
cd backend
npm run dev
```

## Step 4: Test the Chatbot

1. Start your frontend server:
   ```bash
   cd frontend
   npm run dev
   ```
2. Navigate to `/chatbot` in your application
3. Try asking a question - you should get a response from Gemini AI

## Role-Based Features

The chatbot provides different assistance based on user role:

### For Sellers:
- Managing pet listings, products, and services
- Sales analytics and revenue insights
- Order inquiries and customer communications
- Pricing strategies and marketing tips
- Inventory management

### For Buyers:
- Finding and selecting pets, products, and services
- Pet care, health, and nutrition advice
- Booking services and managing orders
- General pet-related questions

### For Veterinarians:
- Managing consultations and appointments
- Pet health records and medical history
- Professional veterinary advice
- Client communication and follow-ups

## Troubleshooting

### Error: "Chatbot service is not configured"
- Make sure you've added `GEMINI_API_KEY` to your `.env` file
- Restart the backend server after adding the key

### Error: "Invalid API key"
- Verify your API key is correct
- Make sure the Generative Language API is enabled in your Google Cloud project

### No response from chatbot
- Check browser console for errors
- Verify backend server is running
- Check network tab for API request/response

## API Endpoints

- `POST /api/chatbot/chat` - Send a message to the chatbot
- `GET /api/chatbot/history` - Get chat history for logged-in users

## Security Notes

- Never commit your `.env` file to version control
- Keep your API key secure and don't share it publicly
- Consider implementing rate limiting for production use

