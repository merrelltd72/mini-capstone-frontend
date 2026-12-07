import axios from "axios";
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  Navigate,
  redirect,
  isRouteErrorResponse,
  useRouteError,
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import { SignupPage } from "./pages/SignupPage";
import { LoginPage } from "./pages/LoginPage";
import { ProductsIndexPage } from "./pages/ProductsIndexPage";
import { ProductsShowPage } from "./pages/ProductsShowPage";
import { Container } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

axios.defaults.baseURL = import.meta.env.DEV
  ? "http://localhost:3000"
  : "https://mini-capstone-api-mhoi.onrender.com";

/* Builds the login URL, remembering where the user was headed. */
function loginRedirect(request) {
  const { pathname, search } = new URL(request.url);
  const next = encodeURIComponent(pathname + search);
  return redirect(`/login?next=${next}`);
}

/* Wraps an axios GET so a 401 becomes a redirect during navigation
 instead of an error rendered by the error boundary. */
function authLoader(getUrl) {
  return ({ params, request }) =>
    axios
      .get(getUrl(params))
      .then((response) => response.data)
      .catch((error) => {
        if (error.response?.status === 401) {
          throw loginRedirect(request);
        }
        throw error;
      });
}

const router = createBrowserRouter([
  {
    element: (
      <>
        <Header />
        <main className="py-3">
          <Container>
            <Outlet />
          </Container>
        </main>
        <Footer />
      </>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/signup", element: <SignupPage /> },
      { path: "/login", element: <LoginPage /> },
      {
        path: "/products",
        element: <ProductsIndexPage />,
        loader: authLoader(() => "/products.json"),
      },
      {
        path: "/products/:id",
        element: <ProductsShowPage />,
        loader: authLoader((params) => `/products/${params.id}.json`),
      },
    ],
  },
]);

function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error)
    ? error.status // React Router Response / data()
    : error?.response?.status; // Axios Response / data()

  if (status === 401) {
    return <Navigate to="/login" replace />;
  }
  console.error("Route error:", error);
  return <div>Dang!</div>;
}

function App() {
  return <RouterProvider router={router} />;
}

export default App;
