import { useState } from 'react';
import { Bell, Search, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Header() {
  const [notifications] = useState([
    { id: 1, title: '成本超支预警', message: '项目A成本超支15%', time: '5分钟前', type: 'warning' },
    { id: 2, title: '合同待审核', message: '3份合同等待审核', time: '1小时前', type: 'info' },
    { id: 3, title: '结算完成', message: '项目B结算审核完成', time: '2小时前', type: 'success' },
  ]);

  return (
    <header className="h-16 bg-[#111118] border-b border-white/10 flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="搜索项目、合同、供应商..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative text-white/60 hover:text-white hover:bg-white/10">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                {notifications.length}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 bg-[#1a1a2e] border-white/10">
            <div className="px-3 py-2 border-b border-white/10">
              <span className="text-white font-medium">通知</span>
            </div>
            {notifications.map((notification) => (
              <DropdownMenuItem key={notification.id} className="px-3 py-3 cursor-pointer hover:bg-white/5">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    notification.type === 'warning' ? 'bg-orange-500' :
                    notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{notification.title}</p>
                    <p className="text-white/60 text-xs">{notification.message}</p>
                    <p className="text-white/40 text-xs mt-1">{notification.time}</p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Settings */}
        <Button variant="ghost" size="icon" className="text-white/60 hover:text-white hover:bg-white/10">
          <Settings className="w-5 h-5" />
        </Button>

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 text-white/60 hover:text-white hover:bg-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm">管理员</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-[#1a1a2e] border-white/10">
            <DropdownMenuItem className="text-white hover:bg-white/5 cursor-pointer">个人设置</DropdownMenuItem>
            <DropdownMenuItem className="text-white hover:bg-white/5 cursor-pointer">权限管理</DropdownMenuItem>
            <DropdownMenuItem className="text-white hover:bg-white/5 cursor-pointer">退出登录</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
