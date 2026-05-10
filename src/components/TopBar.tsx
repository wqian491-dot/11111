import { Bell, MoonStar, Sparkles } from 'lucide-react';
import { View } from '../types';

interface TopBarProps {
  activeView: View;
}

export function TopBar({ activeView }: TopBarProps) {
  const titles: Record<View, string> = {
    chat: '智能对话',
    history: '历史记录',
    projects: '项目空间',
    archive: '已归档内容',
    settings: '系统设置',
    help: '帮助中心',
    account: '个人账户',
  };

  const subtitles: Record<View, string> = {
    chat: '和你的 AI 助手继续协作',
    history: '查看、搜索和整理会话',
    projects: '沉淀长期任务与资料',
    archive: '查看过去整理过的内容',
    settings: '管理模型、接口和偏好',
    help: '快速找到使用说明',
    account: '查看账户信息与计划',
  };

  return (
    <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-[#dbe7f0] bg-white/72 px-8 backdrop-blur-xl">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#e5f4ff,#d6ecfa)] text-[#4e7fa4]">
            <Sparkles className="h-4 w-4 fill-current" />
          </div>
          <h2 className="text-lg font-semibold text-[#17304a]">{titles[activeView] || activeView}</h2>
        </div>
        <p className="mt-1 text-sm text-[#7d95aa]">{subtitles[activeView] || '欢迎回来'}</p>
      </div>

      <div className="flex items-center gap-3">
        <button className="rounded-2xl border border-[#dbe7f0] bg-white/82 p-3 text-[#68839a] shadow-[0_10px_24px_rgba(177,205,226,0.12)] transition hover:-translate-y-0.5 hover:text-[#17304a]">
          <Bell className="h-4 w-4" />
        </button>
        <button className="rounded-2xl border border-[#dbe7f0] bg-white/82 p-3 text-[#68839a] shadow-[0_10px_24px_rgba(177,205,226,0.12)] transition hover:-translate-y-0.5 hover:text-[#17304a]">
          <MoonStar className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-3 rounded-2xl border border-[#dbe7f0] bg-white/82 px-3 py-2 shadow-[0_10px_24px_rgba(177,205,226,0.12)]">
          <img
            alt="User"
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=120&h=120&auto=format&fit=crop"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-[#e6f2fb]"
          />
          <div className="hidden text-left md:block">
            <p className="text-sm font-medium text-[#17304a]">Lumina User</p>
            <p className="text-xs text-[#7d95aa]">AI Workspace</p>
          </div>
        </div>
      </div>
    </header>
  );
}
