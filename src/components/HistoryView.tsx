import { useMemo, useState } from 'react';
import {
  Download,
  Filter,
  History as HistoryIcon,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react';
import { Conversation } from '../types';

interface HistoryViewProps {
  conversations: Conversation[];
  onDelete: (id: string) => void | Promise<void>;
  onSelect: (id: string) => void;
}

export function HistoryView({ conversations, onDelete, onSelect }: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredConversations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return conversations.filter((conversation) => {
      if (!term) return true;
      return (
        conversation.title.toLowerCase().includes(term) ||
        conversation.preview?.toLowerCase().includes(term) ||
        conversation.messages.some((message) => message.content.toLowerCase().includes(term))
      );
    });
  }, [conversations, searchTerm]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 24 * 60 * 60 * 1000) return '今天';
    if (diff < 48 * 60 * 60 * 1000) return '昨天';
    return date.toLocaleDateString();
  };

  const grouped = filteredConversations.reduce((acc, conversation) => {
    const label = formatDate(conversation.updatedAt);
    if (!acc[label]) acc[label] = [];
    acc[label].push(conversation);
    return acc;
  }, {} as Record<string, Conversation[]>);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('确认删除这条历史记录吗？删除后无法恢复。');
    if (!confirmed) return;

    try {
      setDeletingId(id);
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="custom-scrollbar-light flex h-full flex-1 flex-col overflow-y-auto bg-white px-8 pt-14 text-[#171717]">
      <div className="mx-auto w-full max-w-[800px] py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-semibold">历史记录</h1>
            <p className="text-[#676767]">查看、进入或删除你过去的 AI 对话。</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 rounded-xl border border-[#e5e5e5] px-4 py-2 text-[13px] font-medium text-[#171717] transition-all hover:bg-[#f9f9f9]">
              <Filter className="h-4 w-4" />
              <span>筛选</span>
            </button>
            <button className="flex items-center gap-2 rounded-xl border border-[#e5e5e5] px-4 py-2 text-[13px] font-medium text-[#171717] transition-all hover:bg-[#f9f9f9]">
              <Download className="h-4 w-4" />
              <span>导出</span>
            </button>
          </div>
        </div>

        <div className="group relative mb-8">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#676767] transition-colors group-focus-within:text-[#171717]" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-14 w-full rounded-2xl border border-black/5 bg-[#f4f4f4] pl-12 pr-4 text-[15px] outline-none transition-all placeholder:text-[#676767] focus:border-black/10"
            placeholder="搜索聊天记录..."
            type="text"
          />
        </div>

        <div className="space-y-8">
          {Object.entries(grouped).map(([timeLabel, items]) => (
            <section key={timeLabel}>
              <h3 className="mb-4 px-2 text-[12px] font-semibold uppercase tracking-wider text-[#676767]">
                {timeLabel}
              </h3>
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelect(item.id)}
                    className="group flex cursor-pointer items-center justify-between rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all hover:bg-[#f9f9f9]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4f4f4] text-[#171717]">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate text-[15px] font-medium text-[#171717] transition-colors group-hover:text-black">
                          {item.title}
                        </h4>
                        <p className="mt-0.5 truncate text-[12px] text-[#676767]">
                          {item.preview || '暂无预览'}
                        </p>
                      </div>
                    </div>
                    <div className="ml-4 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDelete(item.id);
                        }}
                        disabled={deletingId === item.id}
                        className="rounded-lg p-2 text-[#676767] transition-all hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                        title="删除这条历史记录"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}

          {filteredConversations.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f4f4f4]">
                <MessageSquare className="h-8 w-8 text-[#676767]" />
              </div>
              <h3 className="text-lg font-medium text-[#171717]">未找到对话</h3>
              <p className="text-[#676767]">试试别的关键词，或者先开始一段新的聊天。</p>
            </div>
          )}
        </div>

        <div className="mt-20 flex flex-col items-center justify-center pb-20 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f4f4f4] text-[#676767]">
            <HistoryIcon className="h-6 w-6" />
          </div>
          <p className="text-[13px] text-[#676767]">已加载全部历史记录</p>
        </div>
      </div>
    </div>
  );
}
