import { motion, AnimatePresence } from 'motion/react';
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { 
  Moon, 
  Sun, 
  Menu, 
  Bell, 
  Search, 
  Settings, 
  LogOut
} from 'lucide-react';
import { iconVariants } from '../../utils/animations';

interface TopBarProps {
  darkMode: boolean;
  searchQuery: string;
  unreadNotificationCount: number;
  onToggleSidebar: () => void;
  onToggleTheme: () => void;
  onSearchChange: (query: string) => void;
  onShowNotifications: () => void;
  onNavigateToSettings: () => void;
  onLogout: () => void;
}

export function TopBar({
  darkMode,
  searchQuery,
  unreadNotificationCount,
  onToggleSidebar,
  onToggleTheme,
  onSearchChange,
  onShowNotifications,
  onNavigateToSettings,
  onLogout
}: TopBarProps) {
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 relative z-10"
    >
      <div className="flex items-center gap-4">
        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
          >
            <Menu className="w-4 h-4" />
          </Button>
        </motion.div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <motion.div
            whileFocus={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Input 
              placeholder="Search patients, records..." 
              className="pl-10 w-96 bg-background/50 backdrop-blur-sm"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </motion.div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button variant="ghost" size="sm" onClick={onToggleTheme}>
            <motion.div
              animate={{ rotate: darkMode ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.div>
          </Button>
        </motion.div>
        
        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative"
            onClick={onShowNotifications}
          >
            <Bell className="w-4 h-4" />
            <AnimatePresence>
              {unreadNotificationCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
                >
                  {unreadNotificationCount}
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>

        <Separator orientation="vertical" className="h-6" />

        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button variant="ghost" size="sm" onClick={onNavigateToSettings}>
            <Settings className="w-4 h-4" />
          </Button>
        </motion.div>

        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button variant="ghost" size="sm" onClick={onLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}