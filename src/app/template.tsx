export default function PageTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="route-content">{children}</div>;
}
