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

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
