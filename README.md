# React + .NET Identity Auth — Full Guide

## 1. SETUP

### Install dependencies in your Vite project:

```bash
npm install axios react-router-dom
```

### Copy all files into your `src/` folder:

```
src/
├── api/
│   ├── axiosInstance.js      ← Axios with auto token refresh
│   └── authApi.js            ← Functions for each .NET Identity endpoint
├── context/
│   └── AuthContext.jsx       ← Global auth state (user, isAuthenticated)
├── hooks/
│   └── useAuth.js            ← Easy hook to read auth state in any component
├── routes/
│   ├── ProtectedRoute.jsx    ← Blocks unauthenticated users
│   └── PublicRoute.jsx       ← Redirects logged-in users away from /login
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx     ← Protected
│   ├── ProfilePage.jsx       ← Protected
│   ├── ForgotPasswordPage.jsx
│   └── ResetPasswordPage.jsx
├── App.jsx                   ← Router setup
├── main.jsx                  ← Entry point
└── index.css
```

### Set your .NET API URL in `src/api/axiosInstance.js`:

```js
const BASE_URL = "https://localhost:7001"; // Change to your API URL
```

### Make sure CORS is enabled in your .NET API (Program.cs):

```csharp
builder.Services.AddCors(options => {
    options.AddPolicy("AllowReact", policy => {
        policy.WithOrigins("http://localhost:5173") // Vite default port
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// ...

app.UseCors("AllowReact");
```

---

## 2. HOW AUTHENTICATION WORKS (The Full Flow)

### Login Flow:

```
User fills form → LoginPage calls login() from AuthContext
→ AuthContext calls POST /login on .NET API
→ .NET returns { accessToken, refreshToken, expiresIn }
→ Both tokens saved to localStorage
→ GET /manage/info called to get user details
→ user + isAuthenticated state updated
→ User redirected to /dashboard
```

### Token Refresh Flow (automatic):

```
Any API call with expired accessToken
→ .NET returns 401 Unauthorized
→ axiosInstance interceptor catches it
→ Calls POST /refresh with the refreshToken
→ .NET returns new { accessToken, refreshToken }
→ New tokens saved to localStorage
→ Original failed request retried automatically
→ User never notices anything happened
```

### Page Refresh Flow:

```
User refreshes browser
→ App loads, AuthContext runs useEffect
→ Checks localStorage for accessToken
→ If found: calls GET /manage/info to verify token
  → If valid: user is logged in, show their page
  → If expired: interceptor auto-refreshes and retries
  → If refresh also fails: localStorage cleared, user goes to /login
→ If not found: user is not logged in
```

---

## 3. .NET IDENTITY ENDPOINTS USED

| Endpoint                | Method | What it does                             |
| ----------------------- | ------ | ---------------------------------------- |
| /register               | POST   | Create new user account                  |
| /login?useCookies=false | POST   | Login, get accessToken + refreshToken    |
| /refresh                | POST   | Get new accessToken using refreshToken   |
| /logout                 | POST   | Invalidate refreshToken server-side      |
| /manage/info            | GET    | Get current user info (email, confirmed) |
| /manage/info            | POST   | Update email or password                 |
| /forgotPassword         | POST   | Trigger password reset email             |
| /resetPassword          | POST   | Reset password with token from email     |

### Enable Identity endpoints in Program.cs:

```csharp
app.MapIdentityApi<IdentityUser>();
```

---

## 4. PROTECTED ROUTING EXPLAINED

### ProtectedRoute — Guards pages that need login:

```jsx
// Unauthenticated users → redirected to /login
// Authenticated users → see the page normally

<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

### PublicRoute — Guards login/register pages:

```jsx
// Already logged in → redirected to /dashboard
// Not logged in → see the page normally

<Route
  path="/login"
  element={
    <PublicRoute>
      <LoginPage />
    </PublicRoute>
  }
/>
```

---

## 5. ADDING A NEW PROTECTED PAGE

1. Create `src/pages/MyPage.jsx`
2. Add to App.jsx:

```jsx
import MyPage from "./pages/MyPage";

// Inside <Routes>:
<Route
  path="/my-page"
  element={
    <ProtectedRoute>
      <MyPage />
    </ProtectedRoute>
  }
/>;
```

3. In the component, access auth state:

```jsx
import { useAuth } from "../hooks/useAuth";

const MyPage = () => {
  const { user, logout } = useAuth();
  // user.email, user.isEmailConfirmed, etc.
};
```

---

## 6. CALLING PROTECTED API ENDPOINTS

Use `axiosInstance` (NOT plain `axios`) for any call that needs auth:

```js
import axiosInstance from "../api/axiosInstance";

// This automatically:
// 1. Attaches Bearer token
// 2. Refreshes if expired
// 3. Retries your request
const getData = async () => {
  const response = await axiosInstance.get("/api/my-protected-endpoint");
  return response.data;
};
```

---

## 7. SECURITY NOTES

- **localStorage vs httpOnly cookies**: This uses localStorage for simplicity.
  For production apps, `httpOnly` cookies are more secure (XSS-resistant).
  To switch, remove `?useCookies=false` from the login URL and set `useCookies=true`.

- **Token expiry**: .NET Identity access tokens expire in 1 hour by default.
  Refresh tokens can be configured to last longer (days/weeks).

- **HTTPS**: Always use HTTPS in production. Never send tokens over HTTP.
