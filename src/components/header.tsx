"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { FaGoogle, FaUserCircle, FaBars, FaTimes } from "react-icons/fa";
import { useState } from "react";
import { useAuth } from "@/libs/supabase/auth-context";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const selectedRegion = pathname.split("/")[1] || "de";

  const handleLogout = async () => {
    setIsAccountMenuOpen(false);
    await signOut();
  };

  // Define links for different roles
  const adminNavLinks = [
    { href: `/${selectedRegion}/dashboard`, label: "Dashboard" },
    { href: `/${selectedRegion}/profiles`, label: "Profiles" },
    { href: `/${selectedRegion}/queue`, label: "Queue" },
    { href: `/${selectedRegion}/history`, label: "History" },
    { href: `/${selectedRegion}/invoicing`, label: "Invoicing" },
    { href: `/${selectedRegion}/stats`, label: "Stats" },
    { href: `/${selectedRegion}/contact`, label: "Contact" },
    { href: `/${selectedRegion}/reporter`, label: "Reporter View" },
  ];

  const reporterNavLinks = [
    { href: `/${selectedRegion}/reporter`, label: "My Clients" },
    { href: `/${selectedRegion}/dashboard`, label: "Dashboard" },
    { href: `/${selectedRegion}/profiles`, label: "All Profiles" },
    { href: `/${selectedRegion}/queue`, label: "Queue" },
    { href: `/${selectedRegion}/history`, label: "History" },
    { href: `/${selectedRegion}/stats`, label: "Stats" },
  ];

  const settingsLinks = [
    { href: `/${selectedRegion}/settings`, label: "Settings" },
    { href: `/${selectedRegion}/templates`, label: "Templates" },
    { href: `/${selectedRegion}/user-management`, label: "User Management" },
  ];

  // Determine which links to show
  const navLinks = user?.role === "admin" ? adminNavLinks : reporterNavLinks;
  const showSettings = user?.role === "admin";

  return (
    <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex min-h-16 items-center justify-between gap-3 py-2">
          <Link
            href={`/${selectedRegion}`}
            className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none"
          >
            <FaGoogle className="shrink-0 text-xl text-cyan-400 sm:text-2xl" />
            <span className="min-w-0 text-sm font-bold leading-tight text-white sm:text-base xl:text-lg">
              Zekolli Call Review Manager
            </span>
          </Link>

          {/* Desktop Navigation */}
          {user && (
            <nav className="hidden items-center gap-2 xl:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-cyan-600/20 text-cyan-300"
                      : "text-gray-400 hover:bg-gray-800/50 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          )}

          {/* User and settings menus */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            {user ? (
              <div className="relative">
                <button
                  aria-label={user.email ? `Account: ${user.email}` : "Account"}
                  aria-expanded={isAccountMenuOpen}
                  aria-haspopup="true"
                  onClick={() => setIsAccountMenuOpen((isOpen) => !isOpen)}
                  className="flex items-center gap-2 whitespace-nowrap text-white"
                >
                  <FaUserCircle className="text-xl" />
                  <span className="text-sm hidden sm:inline">{user.email}</span>
                </button>
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-md bg-gray-800 py-1 shadow-lg transition-opacity duration-200 ${
                    isAccountMenuOpen ? "visible opacity-100" : "invisible opacity-0"
                  }`}
                >
                  {showSettings && (
                    <Link
                      href={`/${selectedRegion}/user-management`}
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
                    >
                      User Management
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href={`/${selectedRegion}/login`}
                className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-cyan-600 text-white hover:bg-cyan-700"
              >
                Login
              </Link>
            )}
            {user && (
              <button
                aria-controls="mobile-navigation"
                aria-expanded={isMenuOpen}
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-xl text-white xl:hidden"
              >
                {isMenuOpen ? <FaTimes /> : <FaBars />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && user && (
          <div id="mobile-navigation" className="border-t border-gray-700/50 pb-4 pt-3 xl:hidden">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-4 py-2 rounded-md text-base font-medium transition-colors ${
                    pathname === link.href
                      ? "bg-cyan-600 text-white"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {showSettings && (
                <div className="border-t border-gray-700 mt-2 pt-2">
                  {settingsLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={`block px-4 py-2 rounded-md text-base font-medium transition-colors ${
                        pathname === link.href
                          ? "bg-cyan-600 text-white"
                          : "text-gray-300 hover:bg-gray-700 hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
              <button
                onClick={handleLogout}
                className="w-full rounded-md px-4 py-2 text-left text-base font-medium text-red-400 hover:bg-gray-800"
              >
                Logout
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
