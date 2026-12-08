

import React, { Suspense, lazy } from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";



const Admin = lazy(() => import("./Admin"));

const User = lazy(() => import("./User"));

const Login = lazy(() => import("./Login"));



function ProtectedRoute({ role, children }) {

&#x20; const user = JSON.parse(localStorage.getItem("user"));



&#x20; if (!user) {

&#x20;   return <Navigate to="/login" />;

&#x20; }



&#x20; if (user.role !== role) {

&#x20;   return <Navigate to="/login" />;

&#x20; }



&#x20; return children;

}



function App() {

&#x20; return (

&#x20;   <BrowserRouter>

&#x20;     <Suspense fallback={<h2>Loading...</h2>}>

&#x20;       <Routes>

&#x20;         <Route path="/login" element={<Login />} />



&#x20;         <Route

&#x20;           path="/admin"

&#x20;           element={

&#x20;             <ProtectedRoute role="admin">

&#x20;               <Admin />

&#x20;             </ProtectedRoute>

&#x20;           }

&#x20;         />



&#x20;         <Route

&#x20;           path="/user"

&#x20;           element={

&#x20;             <ProtectedRoute role="user">

&#x20;               <User />

&#x20;             </ProtectedRoute>

&#x20;           }

&#x20;         />



&#x20;         <Route path="/" element={<Navigate to="/login" />} />

&#x20;       </Routes>

&#x20;     </Suspense>

&#x20;   </BrowserRouter>

&#x20; );

}



export default App;



















#### *Part B: Reasoning*

#### *1. Why are client-side route guards not real security?*

#### 

#### *Client-side route guards only control which pages users can access through the browser. They are not real security because users can modify browser data or directly send API requests.*

#### 

#### *For example, a user may change their role in local storage and try to access the admin page.*

#### 

#### *Therefore, actual security must be implemented on the backend. The server should verify user authentication and permissions before providing sensitive data.*

#### 

#### *2. How does code splitting improve load time?*

#### 

#### *Code splitting divides a large application into smaller JavaScript files.*

#### *- It loads only the required code when needed.*

#### *- React.lazy() loads components dynamically.*

#### *- Suspense displays a loading message while components are loading.*

#### *- It reduces the initial download size of the application.*

#### *- It improves initial page loading speed and performance.*

#### *Conclusion: Protected routes control page navigation, while backend authentication provides actual security. Code splitting makes React applications faster and more efficient.*

