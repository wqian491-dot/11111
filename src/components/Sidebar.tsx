import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  History,
  LineChart,
  LayoutGrid,
  MessageSquarePlus,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { AuthUser, Conversation, View } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
  conversations: Conversation[];
  currentUser: AuthUser | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void | Promise<void>;
}

export function Sidebar({
  activeView,
  onViewChange,
  conversations,
  currentUser,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isIndustryOpen, setIsIndustryOpen] = useState(false);
  const industryPanelRef = useRef<HTMLDivElement | null>(null);

  const industryOptions = [
    '航空航天',
    '交通运输',
    '军工国防',
    '建筑',
    '土木工程',
    '医疗健康',
    '智能制造',
    '服装纺织',
    '新能源',
    '农业农林',
    '生活用品',
    '环境工程',
    '电子信息',
    '设计',
    '精密仪器',
    '矿山地质',
    '消防救援',
    '化妆品',
    '包装印刷',
    '水产渔具',
    '精密机械',
    '体育器材',
    '食品工业',
    '林业防护',
    '殡葬陵园',
    '水利工程',
    '日化清洁',
  ];

  const navItems = useMemo(
    () => [
      { id: 'chat', label: '新对话', icon: MessageSquarePlus, view: 'chat' as const },
      { id: 'history', label: '历史记录', icon: Search, view: 'history' as const },
      { id: 'projects', label: '项目空间', icon: LayoutGrid, view: 'projects' as const },
      { id: 'settings', label: '更多设置', icon: MoreHorizontal, view: 'settings' as const },
    ],
    [],
  );

  useEffect(() => {
    if (!isIndustryOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (industryPanelRef.current && !industryPanelRef.current.contains(event.target as Node)) {
        setIsIndustryOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isIndustryOpen]);

  const handleDeleteChat = async (id: string, title: string) => {
    const confirmed = window.confirm(`确认删除“${title}”吗？删除后将无法恢复。`);
    if (!confirmed) return;

    try {
      setDeletingId(id);
      await onDeleteChat(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside
      className={cn(
        'relative z-20 flex h-screen shrink-0 border-r border-[#dbe7f0] bg-[linear-gradient(180deg,#fbfdff_0%,#f4f8fc_100%)] text-[#284055] transition-all duration-300',
        isCollapsed ? 'w-[92px]' : 'w-[288px]',
      )}
    >
      <div className="flex w-full flex-col">
        <div className={cn('flex items-center px-5 pt-8', isCollapsed ? 'justify-center' : 'justify-between')}>
          {!isCollapsed && (
            <button
              onClick={() => onViewChange('chat')}
              className="flex items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 text-left shadow-[0_10px_30px_rgba(178,202,223,0.18)] ring-1 ring-[#d8e5ef]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#dff2ff,#cfe8fb)] text-[#42749a]">
                <Sparkles className="h-5 w-5 fill-current" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#17304a]">Lumina</p>
                <p className="text-xs text-[#6f8ba1]">AI Workspace</p>
              </div>
            </button>
          )}

          <button
            onClick={() => setIsCollapsed((value) => !value)}
            className="rounded-2xl border border-[#dbe7f0] bg-white/80 p-3 text-[#5b748a] shadow-[0_8px_20px_rgba(179,203,223,0.14)] transition hover:-translate-y-0.5 hover:text-[#1f3a55]"
            title={isCollapsed ? '展开侧边栏' : '收起侧边栏'}
          >
            {isCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
        </div>

        <div className={cn('mt-8 space-y-2 px-4', isCollapsed ? 'px-3' : 'px-4')}>
          {navItems.map((item) => {
            const isActive = activeView === item.view || (item.view === 'chat' && activeView === 'chat');

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.view === 'chat') {
                    onNewChat();
                    onViewChange('chat');
                    return;
                  }
                  onViewChange(item.view);
                }}
                className={cn(
                  'group flex w-full items-center rounded-2xl transition-all',
                  isCollapsed ? 'justify-center px-0 py-3' : 'gap-3 px-4 py-3',
                  isActive
                    ? 'bg-[linear-gradient(180deg,#e6f4ff,#d8edf9)] text-[#17304a] shadow-[0_12px_24px_rgba(171,206,233,0.28)]'
                    : 'text-[#5d768b] hover:bg-white/80 hover:text-[#17304a]',
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className={cn('h-5 w-5 shrink-0', isActive ? 'text-[#2f6f9d]' : 'text-current')} />
                {!isCollapsed && <span className="text-[15px] font-medium">{item.label}</span>}
              </button>
            );
          })}

          <div className="relative pt-2" ref={industryPanelRef}>
            <button
              onClick={() => setIsIndustryOpen((value) => !value)}
              className={cn(
                'group flex w-full items-center rounded-2xl transition-all',
                isCollapsed ? 'justify-center px-0 py-3' : 'gap-3 px-4 py-3',
                isIndustryOpen
                  ? 'bg-[linear-gradient(180deg,#e6f4ff,#d8edf9)] text-[#17304a] shadow-[0_12px_24px_rgba(171,206,233,0.28)]'
                  : 'text-[#5d768b] hover:bg-white/80 hover:text-[#17304a]',
              )}
              title={isCollapsed ? '行业' : undefined}
            >
              <LineChart className={cn('h-5 w-5 shrink-0', isIndustryOpen ? 'text-[#2f6f9d]' : 'text-current')} />
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left text-[15px] font-medium">行业</span>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 transition-transform',
                      isIndustryOpen && 'rotate-90 text-[#2f6f9d]',
                    )}
                  />
                </>
              )}
            </button>

            {isIndustryOpen && (
              <div
                className={cn(
                  'absolute top-0 z-40 rounded-[28px] border border-[#aebecd] bg-[#fdfefe] p-4 shadow-[0_22px_54px_rgba(158,186,210,0.28)]',
                  isCollapsed ? 'left-[74px] w-[380px]' : 'left-[calc(100%+16px)] w-[392px]',
                )}
              >
                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#dce7f1] px-4 py-3 text-[#30485f]">
                  <LineChart className="h-5 w-5" />
                  <span className="text-[17px] font-medium">行业</span>
                  <ChevronRight className="ml-auto h-4 w-4" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {industryOptions.map((industry) => (
                    <button
                      key={industry}
                      className="rounded-xl border border-[#7ba1bc] bg-[linear-gradient(180deg,#dff3ff,#cfe8f8)] px-3 py-2 text-[15px] text-[#29475d] transition hover:-translate-y-0.5 hover:bg-[linear-gradient(180deg,#eaf7ff,#d8eefb)]"
                    >
                      {industry}
                    </button>
                  ))}
                  <button className="col-span-1 flex items-center justify-center gap-2 rounded-xl border border-[#7ba1bc] bg-[linear-gradient(180deg,#dff3ff,#cfe8f8)] px-3 py-2 text-[15px] text-[#29475d] transition hover:-translate-y-0.5 hover:bg-[linear-gradient(180deg,#eaf7ff,#d8eefb)]">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#79b8df] text-white">
                      +
                    </span>
                    <span>自定义</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {!isCollapsed && (
          <div className="px-4 pt-8">
            <div className="rounded-[24px] border border-[#dbe7f0] bg-white/78 p-4 shadow-[0_16px_36px_rgba(177,205,226,0.18)]">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#17304a]">
                  <History className="h-4 w-4 text-[#5e88ac]" />
                  <span className="text-sm font-semibold">最近会话</span>
                </div>
                <span className="text-xs text-[#7f96aa]">{conversations.length}</span>
              </div>

              <div className="custom-scrollbar-light max-h-[380px] space-y-2 overflow-y-auto pr-1">
                {conversations.length === 0 && (
                  <div className="rounded-2xl bg-[#f5f9fc] px-4 py-5 text-sm text-[#7f96aa]">
                    还没有历史会话，开始你的第一段对话吧。
                  </div>
                )}

                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className="group rounded-2xl border border-transparent bg-[#f7fbfe] transition hover:border-[#d8e5ef] hover:bg-white"
                  >
                    <button
                      onClick={() => onSelectChat(conversation.id)}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(180deg,#e4f3ff,#d2e8fa)] text-[#4a7da3]">
                        <Sparkles className="h-4 w-4 fill-current" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#17304a]">{conversation.title}</p>
                        <p className="mt-1 truncate text-xs text-[#7b92a6]">
                          {conversation.preview || '点击继续这段对话'}
                        </p>
                      </div>
                    </button>

                    <div className="flex justify-end px-3 pb-3">
                      <button
                        onClick={() => void handleDeleteChat(conversation.id, conversation.title)}
                        disabled={deletingId === conversation.id}
                        className="rounded-xl p-2 text-[#9eb0bf] opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 disabled:opacity-50"
                        title="删除会话"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-auto px-4 pb-6 pt-6">
          <button
            onClick={() => onViewChange('account')}
            className={cn(
              'flex w-full items-center rounded-2xl border border-[#dbe7f0] bg-white/80 shadow-[0_10px_24px_rgba(177,205,226,0.14)] transition hover:-translate-y-0.5 hover:bg-white',
              isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3',
            )}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#eff8ff,#dcebfa)] text-[#557690] ring-1 ring-[#dbe7f0]">
              <User className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0 text-left">
                <p className="truncate text-sm font-semibold text-[#17304a]">
                  {currentUser ? currentUser.username : '未登录'}
                </p>
                <p className="truncate text-xs text-[#7f96aa]">
                  {currentUser ? currentUser.email : '点击登录账户'}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
