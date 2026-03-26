export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} JL Realty. All rights reserved.</p>
        <p className="mt-1">Louisville, KY &middot; (502) 555-0100 &middot; info@jlrealty.properties</p>
      </div>
    </footer>
  );
}
