import { Button } from 'react-bootstrap';
import type { User } from '../types';
import { ThemeToggle } from './ThemeToggle';

type FloatingHeaderProps = {
  user: User | null;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
};

export const FloatingHeader = ({
  user,
  isSidebarOpen,
  onOpenSidebar,
  onOpenAuth,
  onLogout,
}: FloatingHeaderProps) => {
  return (
    <div
      className={`floating-header ${
        isSidebarOpen ? 'sidebar-open' : ''
      } position-fixed top-0 mt-3 p-1 bg-body border rounded-pill shadow d-flex align-items-center gap-2`}
    >
      <Button
        variant="outline-secondary"
        className="rounded-circle d-flex align-items-center justify-content-center"
        style={{ width: '40px', height: '40px' }}
        onClick={onOpenSidebar}
        aria-label="Open places sidebar"
        title="Places"
      >
        <i className="bi bi-list fs-5" />
      </Button>

      <ThemeToggle />

      {user ? (
        <Button
          variant="outline-danger"
          className="rounded-pill d-flex align-items-center gap-2 px-3"
          style={{ height: '40px' }}
          onClick={onLogout}
          aria-label="Log out"
          title={`Logged in as ${user.Name} (Click to log out)`}
        >
          <span className="small fw-semibold">{user.Name}</span>
          <i className="bi bi-box-arrow-right" />
        </Button>
      ) : (
        <Button
          variant="primary"
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: '40px', height: '40px' }}
          onClick={onOpenAuth}
          aria-label="Log in or sign up"
          title="Log In"
        >
          <i className="bi bi-person-fill fs-5" />
        </Button>
      )}
    </div>
  );
};