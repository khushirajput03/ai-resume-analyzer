import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import { useEffect, useState } from "react";
import "./app.css";
import {usePuterStore} from "~/lib/putur";

// -----------------------------
// ✅ Suppress hydration warnings in development
// -----------------------------
if (import.meta.env.DEV) {
    const consoleError = console.error;
    console.error = (...args: any[]) => {
        if (
            typeof args[0] === "string" &&
            args[0].includes("Hydration")
        ) {
            return; // Ignore hydration warnings
        }
        consoleError(...args);
    };
}

// -----------------------------
// ✅ Client-only hook
// -----------------------------
function useClientOnly() {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => setIsClient(true), []);
    return isClient;
}

// -----------------------------
// ✅ Preload Fonts
// -----------------------------
export const links: Route.LinksFunction = () => [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
    },
    {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
    },
];

// -----------------------------
// ✅ Layout Component
// -----------------------------
export function Layout({ children }: { children: React.ReactNode }) {
    const {init} = usePuterStore()

    useEffect(() => {
        init()
    }, [init])
    return (
        <html lang="en">
        <head>
            <meta charSet="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <Meta />
            <Links />
        </head>
        <body>
        <script src="https://js.puter.com/v2/"></script>
        {/* ✅ Stable root wrapper */}
        <div id="root">{children}</div>
        <ScrollRestoration />
        <Scripts />
        </body>
        </html>
    );
}

// -----------------------------
// ✅ App Component (Client-only rendering)
// -----------------------------
export default function App() {
    const isClient = useClientOnly();

    // Render nothing on server to prevent hydration mismatch
    if (!isClient) return null;

    return <Outlet />;
}

// -----------------------------
// ✅ Error Boundary
// -----------------------------
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    let message = "Oops!";
    let details = "An unexpected error occurred.";
    let stack: string | undefined;

    if (isRouteErrorResponse(error)) {
        message = error.status === 404 ? "404" : "Error";
        details =
            error.status === 404
                ? "The requested page could not be found."
                : error.statusText || details;
    } else if (import.meta.env.DEV && error instanceof Error) {
        details = error.message;
        stack = error.stack;
    }

    return (
        <main className="pt-16 p-4 container mx-auto">
            <h1 className="text-2xl font-bold">{message}</h1>
            <p className="mt-2">{details}</p>
            {stack && (
                <pre className="w-full p-4 mt-4 overflow-x-auto bg-gray-100 rounded">
          <code>{stack}</code>
        </pre>
            )}
        </main>
    );
}

// -----------------------------
// ✅ Example Client-only Component
// -----------------------------
export function ClientTime() {
    const isClient = useClientOnly();

    if (!isClient) return null; // Render only on client

    return <p>Current Time: {Date.now()}</p>;
}
