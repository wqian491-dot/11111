import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChatView } from './components/ChatView';
import { HistoryView } from './components/HistoryView';
import { AccountView } from './components/AccountView';
import { SettingsView } from './components/SettingsView';
import { ProjectsView } from './components/ProjectsView';
import { MarketingHome } from './components/MarketingHome';
import { AuthUser, ChatMessage, Conversation, View } from './types';
import { apiService, authStorage, demoStorage } from './services/api';

const toConversation = (
  detail: {
    conversation: {
      id: number;
      title: string;
      model: string | null;
      preview: string | null;
      updated_at: string;
    };
    messages: Array<{
      id: number;
      role: 'user' | 'assistant';
      content: string;
      created_at: string;
      usedSearch?: boolean;
      images?: Array<{
        url: string;
        revisedPrompt?: string;
      }>;
      sources?: Array<{
        title: string;
        snippet: string;
        url: string;
      }>;
    }>;
  },
): Conversation => ({
  id: String(detail.conversation.id),
  title: detail.conversation.title,
  model: detail.conversation.model || 'deepseek-chat',
  preview: detail.conversation.preview || '',
  updatedAt: new Date(detail.conversation.updated_at).getTime(),
  messages: detail.messages.map(
    (message): ChatMessage => ({
      id: String(message.id),
      role: message.role,
      content: message.content,
      timestamp: new Date(message.created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      usedSearch: message.usedSearch,
      sources: message.sources,
      images: message.images,
    }),
  ),
});

const pathToView = (pathname: string): View => {
  if (pathname.startsWith('/app/history')) return 'history';
  if (pathname.startsWith('/app/projects')) return 'projects';
  if (pathname.startsWith('/app/settings')) return 'settings';
  if (pathname.startsWith('/app/account') || pathname.startsWith('/login')) return 'account';
  return 'chat';
};

const demoConversations: Conversation[] = [
  {
    id: 'demo-1',
    title: '欢迎来到 Lumina AI',
    model: 'deepseek-chat',
    preview: '这是一个演示会话，你可以先预览页面结构和交互布局。',
    updatedAt: Date.now(),
    messages: [
      {
        id: 'demo-1-user',
        role: 'user',
        content: '这个网站现在有哪些能力？',
        timestamp: '14:40',
      },
      {
        id: 'demo-1-assistant',
        role: 'assistant',
        content: '当前已经完成登录、聊天、历史记录、联网增强和后端对话接口。',
        timestamp: '14:41',
        usedSearch: true,
        sources: [
          {
            title: 'Lumina AI Demo',
            snippet: '本地演示数据仅用于预览布局和功能结构。',
            url: 'https://example.com/demo',
          },
        ],
      },
    ],
  },
];

function ProtectedRoute({
  isAuthenticated,
  children,
}: {
  isAuthenticated: boolean;
  children: React.ReactNode;
}) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppShell({
  locationPathname,
  currentView,
  conversations,
  currentUser,
  activeConversation,
  activeConversationId,
  setActiveConversationId,
  loadConversations,
  deleteConversation,
  isAuthenticated,
  onLogout,
}: {
  locationPathname: string;
  currentView: View;
  conversations: Conversation[];
  currentUser: AuthUser | null;
  activeConversation?: Conversation;
  activeConversationId: string | null;
  setActiveConversationId: (value: string | null) => void;
  loadConversations: () => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  isAuthenticated: boolean;
  onLogout: () => void;
}) {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white font-sans text-[#171717]">
      <Sidebar
        activeView={currentView}
        onViewChange={(view) => {
          const target =
            view === 'history'
              ? '/app/history'
              : view === 'projects'
                ? '/app/projects'
                : view === 'settings'
                  ? '/app/settings'
                  : view === 'account'
                    ? '/app/account'
                    : '/app';
          navigate(target);
        }}
        conversations={conversations.slice(0, 10)}
        currentUser={currentUser}
        onSelectChat={(id) => {
          setActiveConversationId(id);
          navigate('/app');
        }}
        onNewChat={() => {
          setActiveConversationId(null);
          navigate('/app');
        }}
        onDeleteChat={deleteConversation}
      />

      <div className="relative flex flex-1 flex-col overflow-hidden">
        {currentView !== 'chat' && <TopBar activeView={currentView} />}

        <main
          className={`flex-1 overflow-hidden ${
            currentView !== 'chat' ? 'pt-14' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={locationPathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="h-full"
            >
              <Routes>
                <Route
                  path="/"
                  element={
                    <ProtectedRoute isAuthenticated={isAuthenticated}>
                      <ChatView
                        activeConversation={activeConversation}
                        onNewChat={() => setActiveConversationId(null)}
                        onConversationCreated={async (conversationId) => {
                          setActiveConversationId(String(conversationId));
                          await loadConversations();
                        }}
                        onConversationUpdated={loadConversations}
                        isAuthenticated={isAuthenticated}
                      />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="history"
                  element={
                    <ProtectedRoute isAuthenticated={isAuthenticated}>
                      <HistoryView
                        conversations={conversations}
                        onDelete={deleteConversation}
                        onSelect={(id) => {
                          setActiveConversationId(id);
                          navigate('/app');
                        }}
                      />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="projects"
                  element={
                    <ProtectedRoute isAuthenticated={isAuthenticated}>
                      <ProjectsView />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute isAuthenticated={isAuthenticated}>
                      <SettingsView />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="account"
                  element={
                    <ProtectedRoute isAuthenticated={isAuthenticated}>
                      <AccountView
                        user={currentUser}
                        onAuthSuccess={async () => undefined}
                        onLogout={onLogout}
                      />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const currentView = useMemo(() => pathToView(location.pathname), [location.pathname]);

  const loadConversations = async () => {
    if (!authStorage.getToken()) {
      setConversations([]);
      return;
    }

    const listResponse = await apiService.listConversations();
    const detailPromises = listResponse.data.map((item) => apiService.getConversation(item.id));
    const details = await Promise.all(detailPromises);
    const mapped = details
      .map((item) => toConversation(item.data))
      .sort((a, b) => b.updatedAt - a.updatedAt);
    setConversations(mapped);
  };

  useEffect(() => {
    const bootstrap = async () => {
      if (demoStorage.isDemoMode()) {
        try {
          const result = await apiService.login({
            account: 'lumina@example.com',
            password: 'Lumina123456',
          });
          authStorage.setToken(result.data.token);
          setCurrentUser(result.data.user);
          await loadConversations();
          setActiveConversationId(null);
        } catch (error) {
          console.error(error);
          setCurrentUser({
            id: 0,
            username: 'Demo User',
            email: 'demo@lumina.ai',
          });
          setConversations(demoConversations);
          setActiveConversationId(null);
        } finally {
          setAuthLoading(false);
        }
        return;
      }

      const token = authStorage.getToken();
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await apiService.getProfile();
        setCurrentUser({
          id: profile.data.id,
          username: profile.data.username,
          email: profile.data.email,
        });
        await loadConversations();
      } catch (error) {
        console.error(error);
        authStorage.clear();
      } finally {
        setAuthLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const deleteConversation = async (id: string) => {
    try {
      await apiService.deleteConversation(Number(id));
      setConversations((prev) => prev.filter((conversation) => conversation.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );

  const handleAuthSuccess = async (user: AuthUser, token: string) => {
    authStorage.setToken(token);
    demoStorage.disable();
    setCurrentUser(user);
    await loadConversations();
    navigate('/app');
  };

  const handleLogout = () => {
    authStorage.clear();
    demoStorage.disable();
    setCurrentUser(null);
    setConversations([]);
    setActiveConversationId(null);
    navigate('/login');
  };

  const handleEnterDemoMode = () => {
    const enter = async () => {
      demoStorage.enable();

      try {
        const result = await apiService.login({
          account: 'lumina@example.com',
          password: 'Lumina123456',
        });
        authStorage.setToken(result.data.token);
        setCurrentUser(result.data.user);
        await loadConversations();
        setActiveConversationId(null);
      } catch (error) {
        console.error(error);
        setCurrentUser({
          id: 0,
          username: 'Demo User',
          email: 'demo@lumina.ai',
        });
        setConversations(demoConversations);
        setActiveConversationId(null);
      }

      navigate('/app');
    };

    void enter();
  };

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f6fbff] text-[#4b6782]">加载中...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<MarketingHome />} />
      <Route
        path="/login"
        element={
          <AccountView
            user={null}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onEnterDemoMode={handleEnterDemoMode}
          />
        }
      />
      <Route
        path="/app/*"
        element={
          <AppShell
            locationPathname={location.pathname}
            currentView={currentView}
            conversations={conversations}
            currentUser={currentUser}
            activeConversation={activeConversation}
            activeConversationId={activeConversationId}
            setActiveConversationId={setActiveConversationId}
            loadConversations={loadConversations}
            deleteConversation={deleteConversation}
            isAuthenticated={!!currentUser}
            onLogout={handleLogout}
          />
        }
      />
      <Route
        path="*"
        element={<Navigate to={currentUser ? '/app' : '/'} replace />}
      />
    </Routes>
  );
}
