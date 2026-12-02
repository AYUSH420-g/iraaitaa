export const metadata = {
  title: {
    default: "Admin Panel",
    template: "%s | Admin Panel",
  },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {children}
    </div>
  );
}
