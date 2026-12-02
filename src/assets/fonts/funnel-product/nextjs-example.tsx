import "./font-system.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="uizze-font-ui">{children}</body></html>;
}
