import "./globals.css";

export const metadata = {
  title: "DSARP explained: C4 model",
  description:
    "Interactive C4 model of DSARP, the architectural smell refactoring planner: context, containers, components, code and a worked example.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

// Applies the saved light/dark choice before the page paints (no flash).
const themeScript = `try{var t=localStorage.getItem("dsarp-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
