import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { isAdmin } from "../utils/admin.js";
import Logo from "./Logo.jsx";
import Icon from "./Icon.jsx";

export default function Header({ onOpenCart }) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function closeAccountMenu() {
    setAccountMenuOpen(false);
  }

  function handleSearch(event) {
    event.preventDefault();

    const query = searchValue.trim();

    if (!query) return;

    setSearchOpen(false);
    setSearchValue("");
    closeMenu();

    navigate("/#shop");
  }

  function handleLogout() {
    logout();
    closeMenu();
    closeAccountMenu();
    navigate("/login", { replace: true });
  }

  return (
    <header className="relative z-30 border-b border-[var(--line)] bg-[#F7F4EC]">
      <div className="mx-auto flex min-h-[108px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Logo */}
        <Link
          to="/"
          onClick={() => {
            closeMenu();
            closeAccountMenu();
          }}
          aria-label="Mistvale Tea Co. home"
          className="shrink-0"
        >
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-10 md:flex lg:gap-[52px]">
          <Link
            to="/#shop"
            className="text-[16px] text-[#17231B] transition hover:text-[#9A8056] lg:text-[18px]"
          >
            Shop
          </Link>

          <Link
            to="/#story"
            className="text-[16px] text-[#17231B] transition hover:text-[#9A8056] lg:text-[18px]"
          >
            Our approach
          </Link>

          <Link
            to="/#faq"
            className="text-[16px] text-[#17231B] transition hover:text-[#9A8056] lg:text-[18px]"
          >
            FAQ
          </Link>
        </nav>

        {/* Header actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          {/* Search */}
          <button
            type="button"
            aria-label="Search teas"
            onClick={() => setSearchOpen((previous) => !previous)}
            className="grid size-10 place-items-center rounded-full transition hover:bg-[#EBE5D8]"
          >
            <Icon name="search" size={19} />
          </button>

          {/* Desktop profile dropdown */}
          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() =>
                  setAccountMenuOpen((previous) => !previous)
                }
                aria-label={
                  accountMenuOpen
                    ? "Close account menu"
                    : "Open account menu"
                }
                aria-expanded={accountMenuOpen}
                aria-haspopup="true"
                className="flex items-center gap-2 rounded-full px-2 py-2 text-[#243D30] transition hover:bg-[#EBE5D8]"
              >
                {/* Profile icon */}
                <svg
                  viewBox="0 0 24 24"
                  width="23"
                  height="23"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
                </svg>

                {/* Toggle arrow */}
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="transition-transform duration-200"
                >
                  {accountMenuOpen ? (
                    <path d="m6 14 6-6 6 6" />
                  ) : (
                    <path d="m6 9 6 6 6-6" />
                  )}
                </svg>
              </button>

              {accountMenuOpen && (
                <div
                  className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-[#E6E0D3] bg-[#FFFEFA] py-2 shadow-lg"
                  role="menu"
                >
                  <div className="border-b border-[#E6E0D3] px-4 py-3">
                    <p className="text-xs text-[#7B8279]">
                      Signed in as
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-[#243D30]">
                      {user.name || user.email}
                    </p>
                  </div>

                  {/* Admin Dashboard: administrators only */}
                  {isAdmin(user) && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={closeAccountMenu}
                      className="block px-4 py-3 text-sm font-medium text-[#294735] transition hover:bg-[#F3EFE5]"
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <Link
                    to="/account"
                    role="menuitem"
                    onClick={closeAccountMenu}
                    className="block px-4 py-3 text-sm text-[#243D30] transition hover:bg-[#F3EFE5]"
                  >
                    My account
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="block w-full px-4 py-3 text-left text-sm text-[#6B756C] transition hover:bg-[#F3EFE5] hover:text-[#243D30]"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              aria-label="Sign in"
              className="hidden text-sm transition hover:text-[#9A8056] sm:inline-flex"
            >
              Sign in
            </Link>
          )}

          {/* Shopping bag */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${itemCount} items`}
            className="relative grid size-10 place-items-center rounded-full transition hover:bg-[#EBE5D8]"
          >
            <Icon name="shopping-bag" size={19} />

            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-[#294735] px-1 text-[10px] font-medium leading-5 text-white">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>

          {/* Mobile menu */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((previous) => !previous)}
            className="grid size-10 place-items-center rounded-full transition hover:bg-[#EBE5D8] md:hidden"
          >
            <Icon name={menuOpen ? "x" : "menu"} size={20} />
          </button>
        </div>
      </div>

      {/* Search panel */}
      {searchOpen && (
        <div className="border-t border-[var(--line)] px-5 py-4 sm:px-8 lg:px-12">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-3xl gap-3"
          >
            <input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search our teas..."
              aria-label="Search teas"
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-[#DED8CA] bg-[#FFFEFA] px-4 py-3 text-sm outline-none focus:border-[#496B50]"
            />

            <button
              type="submit"
              className="rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile navigation */}
      {menuOpen && (
        <nav className="border-t border-[var(--line)] bg-[#FFFEFA] px-5 py-4 md:hidden">
          <div className="flex flex-col">
            <Link
              to="/#shop"
              onClick={closeMenu}
              className="border-b border-[#E6E0D3] py-3 text-sm"
            >
              Shop
            </Link>

            <Link
              to="/#story"
              onClick={closeMenu}
              className="border-b border-[#E6E0D3] py-3 text-sm"
            >
              Our approach
            </Link>

            <Link
              to="/#faq"
              onClick={closeMenu}
              className="border-b border-[#E6E0D3] py-3 text-sm"
            >
              FAQ
            </Link>

            {user ? (
              <>
                {isAdmin(user) && (
                  <Link
                    to="/admin"
                    onClick={closeMenu}
                    className="border-b border-[#E6E0D3] py-3 text-sm font-medium text-[#294735]"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <Link
                  to="/account"
                  onClick={closeMenu}
                  className="border-b border-[#E6E0D3] py-3 text-sm"
                >
                  My account
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-3 text-left text-sm text-[#6B756C]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="py-3 text-sm"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}