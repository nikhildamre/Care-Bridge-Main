import { motion, AnimatePresence } from 'motion/react';
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { Building2 } from 'lucide-react';
import { UserProfile } from '../../types';
import { sidebarVariants, iconVariants } from '../../utils/animations';

interface SidebarProps {
  user: UserProfile;
  sidebarOpen: boolean;
  navigationItems: any[];
  currentView: string;
  onNavigateToView: (viewId: string) => void;
  onShowUserProfile: () => void;
  systemStatus?: any;
}

export function Sidebar({ 
  user, 
  sidebarOpen, 
  navigationItems, 
  currentView, 
  onNavigateToView, 
  onShowUserProfile,
  systemStatus 
}: SidebarProps) {
  return (
    <motion.div
      initial={false}
      animate={sidebarOpen ? "open" : "closed"}
      variants={sidebarVariants}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="bg-sidebar border-r border-sidebar-border flex flex-col relative z-10"
    >
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            className="w-8 h-8 bg-cb-600 rounded-lg flex items-center justify-center"
          >
            <Building2 className="w-5 h-5 text-white" />
          </motion.div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="font-bold text-sidebar-foreground">CareBridge</h2>
                <p className="text-xs text-sidebar-foreground/70 truncate">{user.hospital.name}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1">
        {navigationItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <motion.button
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigateToView(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                    isActive 
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm' 
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                >
                  <motion.div
                    variants={iconVariants}
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <AnimatePresence>
                    {sidebarOpen && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="font-medium truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </TooltipTrigger>
              {!sidebarOpen && (
                <TooltipContent side="right">
                  {item.label}
                </TooltipContent>
              )}
            </Tooltip>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onShowUserProfile}
          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-sidebar-accent/50 transition-colors"
        >
          <Avatar className="w-8 h-8">
            <AvatarImage src={user.profile?.avatar} alt={user.profile?.firstName} />
            <AvatarFallback className="bg-cb-200 text-cb-800">
              {user.profile?.firstName?.[0] || 'U'}{user.profile?.lastName?.[0] || ''}
            </AvatarFallback>
          </Avatar>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-1 min-w-0 text-left"
              >
                <p className="font-medium text-sidebar-foreground truncate">
                  {user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : 'User'}
                </p>
                <p className="text-xs text-sidebar-foreground/70 truncate">{user.role.name}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.div>
  );
}