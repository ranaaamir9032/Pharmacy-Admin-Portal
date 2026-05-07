# Debug Login Issues

## Current Setup
- Frontend: `http://localhost:3001`
- Backend API: `http://localhost:3000/api/auth/login`

## Debugging Steps

1. **Check Browser Console**
   - Open DevTools (F12)
   - Go to Console tab
   - Try to login and check for error messages
   - Look for logs starting with `[BackendClient]` and `Auth:`

2. **Check Server Logs**
   - Check your terminal where Next.js is running
   - Look for error messages from the auth flow

3. **Verify Backend Response Format**

   The code expects this response format:
   ```json
   {
     "token": "jwt-token-here",
     "user": {
       "id": "user-id",
       "email": "user@example.com",
       "name": "User Name"
     }
   }
   ```

   If your backend returns a different format, we need to update the code.

4. **Common Issues**

   **CORS Error:**
   - If you see CORS errors in console, your backend needs to allow requests from `http://localhost:3001`
   - Add CORS headers to your backend:
     ```javascript
     Access-Control-Allow-Origin: http://localhost:3001
     Access-Control-Allow-Methods: POST, GET, OPTIONS
     Access-Control-Allow-Headers: Content-Type, Authorization
     ```

   **Response Format Mismatch:**
   - If backend returns different format, update `src/lib/api/backend-client.ts` login method
   - Or update `src/app/api/auth/[...nextauth]/auth-options.ts` authorize function

   **Network Error:**
   - Check if backend is running on port 3000
   - Verify backend URL in `.env.local` if set

5. **Test Direct API Call**

   You can test the backend client directly by temporarily adding this to your signin page:
   ```typescript
   // Test direct call
   const testLogin = async () => {
     try {
       const response = await fetch('http://localhost:3000/api/auth/login', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email: 'test@test.com', password: 'test' })
       });
       const data = await response.json();
       console.log('Direct API response:', data);
     } catch (error) {
       console.error('Direct API error:', error);
     }
   };
   ```

## Next Steps

After checking the console logs, share:
1. The exact error message from browser console
2. The response format your backend returns
3. Any CORS errors if present

This will help identify the exact issue.
