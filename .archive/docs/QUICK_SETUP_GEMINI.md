# Quick Setup: Gemini API Key

## Step 1: Get Your Gemini API Key

1. Visit: **https://makersuite.google.com/app/apikey**
   - Or go to: **https://ai.google.dev/**
   - Click on "Get API Key"

2. Sign in with your Google account

3. Create a new API key:
   - Click "Create API Key"
   - Select your Google Cloud project (or create a new one)
   - Copy the API key

## Step 2: Add API Key to Backend

1. Open the `.env` file in the `backend/` directory

2. Add this line at the end:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

3. Replace `your_actual_api_key_here` with the actual API key you copied

4. Save the file

## Step 3: Restart Backend Server

The backend server should automatically restart if using nodemon. If not:
```bash
cd backend
npm run dev
```

## Step 4: Test

Go to the chatbot page in your app and try sending a message. It should work now!

## Note

- Keep your API key secret - don't commit it to version control
- The `.env` file is already in `.gitignore` to protect your keys
- Free tier includes 60 requests per minute

## Troubleshooting

If you still get errors:
1. Make sure there are no spaces around the `=` sign
2. Make sure the API key is on a single line (no line breaks)
3. Restart the backend server after adding the key
4. Check backend console for any error messages

