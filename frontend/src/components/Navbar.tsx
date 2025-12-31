import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Trophy, Home, Users, Shield, Crown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './theme-toggle';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface NavbarProps {
  children?: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({ children }) => {
  const { user, logout, isAdmin, isSuperAdmin } = useAuth();
  const location = useLocation();

  const getInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <span className="font-bold text-lg hidden sm:inline">Sports Prediction</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center gap-1">
            <Link to="/">
              <Button
                variant={isActive('/') ? 'secondary' : 'ghost'}
                size="sm"
                className={cn(
                  "gap-2",
                  isActive('/') && "bg-primary/10 text-primary"
                )}
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
            </Link>

            <Link to="/leagues">
              <Button
                variant={isActive('/leagues') ? 'secondary' : 'ghost'}
                size="sm"
                className={cn(
                  "gap-2",
                  isActive('/leagues') && "bg-primary/10 text-primary"
                )}
              >
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Leagues</span>
              </Button>
            </Link>

            {isAdmin && (
              <Link to="/admin">
                <Button
                  variant={isActive('/admin') ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    "gap-2",
                    isActive('/admin') && "bg-primary/10 text-primary"
                  )}
                >
                  <Shield className="h-4 w-4" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
              </Link>
            )}

            {isSuperAdmin && (
              <Link to="/super-admin">
                <Button
                  variant={isActive('/super-admin') ? 'secondary' : 'ghost'}
                  size="sm"
                  className={cn(
                    "gap-2",
                    isActive('/super-admin') && "bg-purple-500/10 text-purple-500"
                  )}
                >
                  <Crown className="h-4 w-4" />
                  <span className="hidden sm:inline">Super Admin</span>
                </Button>
              </Link>
            )}

            {children}
          </div>

          {/* Right Side - User Menu */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            
            {user && (
              <Link to="/profile">
                <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-primary/20 hover:ring-primary/50 transition-all">
                  {user.profilePhoto ? (
                    <AvatarImage src={user.profilePhoto} alt={user.username} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                    {getInitials(user.username)}
                  </AvatarFallback>
                </Avatar>
              </Link>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="gap-2 text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
