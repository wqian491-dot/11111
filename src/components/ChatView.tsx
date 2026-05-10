import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BrainCircuit,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  ExternalLink,
  FileKey,
  FileText,
  Globe,
  Image as ImageIcon,
  Mic,
  Paperclip,
  PencilLine,
  Presentation,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AnimatePresence, motion } from 'motion/react';
import { ChatMessage, Conversation } from '../types';
import { cn } from '../lib/utils';
import { apiKeyStorage, apiService, StreamDonePayload } from '../services/api';

interface ChatViewProps {
  activeConversation?: Conversation;
  onNewChat: () => void;
  onConversationCreated: (conversationId: number) => void | Promise<void>;
  onConversationUpdated: () => void | Promise<void>;
  isAuthenticated: boolean;
}

type ApiKeyStatus = 'idle' | 'checking' | 'success' | 'error';
type ComposerMode = 'chat' | 'image';

export function ChatView({
  activeConversation,
  onConversationCreated,
  onConversationUpdated,
  isAuthenticated,
}: ChatViewProps) {
  const models = [
    {
      id: 'deepseek-chat',
      name: 'DeepSeek V3',
      description: '适合复杂分析、写作和高质量回答',
      icon: BrainCircuit,
      color: 'text-[#377aa9]',
    },
    {
      id: 'deepseek-chat',
      name: 'DeepSeek Chat',
      description: '速度更快，适合日常对话',
      icon: Zap,
      color: 'text-[#468fc4]',
    },
    {
      id: 'deepseek-reasoner',
      name: 'DeepSeek Reasoner',
      description: '适合需要思考和推理的问题',
      icon: Cpu,
      color: 'text-[#5e89ad]',
    },
    {
      id: 'deepseek-v4-flash',
      name: 'DeepSeek Flash',
      description: '兼容模式，适合保留做扩展',
      icon: Sparkles,
      color: 'text-[#79a8c9]',
    },
  ];

  const imageModels = [
    { id: 'gpt-image-1', name: 'GPT Image 1', description: '推荐，兼容 OpenAI 图片接口' },
    { id: 'dall-e-3', name: 'DALL·E 3', description: '如果你的接口支持，也可以切换' },
  ];

  const [selectedModel, setSelectedModel] = useState(models[0]);
  const [selectedImageModel, setSelectedImageModel] = useState(imageModels[0]);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [composerMode, setComposerMode] = useState<ComposerMode>('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(apiKeyStorage.get());
  const [apiKeyStatus, setApiKeyStatus] = useState<ApiKeyStatus>('idle');
  const [apiKeyStatusText, setApiKeyStatusText] = useState('');
  const [headerConnectionStatus, setHeaderConnectionStatus] = useState<ApiKeyStatus>('idle');
  const [headerConnectionText, setHeaderConnectionText] = useState('未连接');
  const [openSourcesFor, setOpenSourcesFor] = useState<string | null>(null);
  const [isAttachmentMenuOpen, setIsAttachmentMenuOpen] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const conversationIdRef = useRef<number | null>(null);
  const attachmentMenuRef = useRef<HTMLDivElement | null>(null);

  const modelOptions = useMemo(
    () =>
      composerMode === 'chat'
        ? models.map((model) => ({
            ...model,
            selected: selectedModel.id === model.id && selectedModel.name === model.name,
          }))
        : imageModels.map((model) => ({
            ...model,
            icon: WandSparkles,
            color: 'text-[#5f8db0]',
            selected: selectedImageModel.id === model.id,
          })),
    [composerMode, selectedImageModel.id, selectedModel.id, selectedModel.name],
  );

  useEffect(() => {
    if (activeConversation) {
      setMessages(activeConversation.messages);
      conversationIdRef.current = Number(activeConversation.id);
    } else {
      setMessages([]);
      conversationIdRef.current = null;
    }
  }, [activeConversation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const bootstrapConnectionState = async () => {
      if (!apiKeyStorage.get() || !isAuthenticated) {
        setHeaderConnectionStatus('idle');
        setHeaderConnectionText('未连接');
        return;
      }

      try {
        const result = await apiService.validateApiKey();
        setHeaderConnectionStatus(result.data.ok ? 'success' : 'error');
        setHeaderConnectionText(result.data.ok ? '已连接' : '未连接');
      } catch {
        setHeaderConnectionStatus('error');
        setHeaderConnectionText('连接失败');
      }
    };

    void bootstrapConnectionState();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAttachmentMenuOpen) return;

    const handleOutside = (event: MouseEvent) => {
      if (attachmentMenuRef.current && !attachmentMenuRef.current.contains(event.target as Node)) {
        setIsAttachmentMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isAttachmentMenuOpen]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachedFiles((prev) => [...prev, ...Array.from(files)]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsAttachmentMenuOpen(false);
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveApiKey = async () => {
    const trimmed = apiKeyInput.trim();
    if (trimmed) {
      apiKeyStorage.set(trimmed);

      setApiKeyStatus('checking');
      setApiKeyStatusText('已保存，正在自动检测连接...');
      setHeaderConnectionStatus('checking');
      setHeaderConnectionText('检测中');

      try {
        const result = await apiService.validateApiKey();
        const nextStatus = result.data.ok ? 'success' : 'error';
        setApiKeyStatus(nextStatus);
        setApiKeyStatusText(result.data.message);
        setHeaderConnectionStatus(nextStatus);
        setHeaderConnectionText(result.data.ok ? '已连接' : '未连接');
        setIsApiKeyModalOpen(false);
      } catch (validationError) {
        const message =
          validationError instanceof Error ? validationError.message : '检测失败，请稍后重试。';
        setApiKeyStatus('error');
        setApiKeyStatusText(message);
        setHeaderConnectionStatus('error');
        setHeaderConnectionText('连接失败');
      }
    } else {
      apiKeyStorage.clear();
      setApiKeyStatus('idle');
      setApiKeyStatusText('已清空本地 API Key。');
      setHeaderConnectionStatus('idle');
      setHeaderConnectionText('未连接');
      setIsApiKeyModalOpen(false);
    }
  };

  const handleValidateApiKey = async () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setApiKeyStatus('error');
      setApiKeyStatusText('请先填写你的 DeepSeek API Key。');
      return;
    }

    apiKeyStorage.set(trimmed);
    setApiKeyStatus('checking');
    setApiKeyStatusText('正在检测与模型服务的连接...');
    setHeaderConnectionStatus('checking');
    setHeaderConnectionText('检测中');

    try {
      const result = await apiService.validateApiKey();
      const nextStatus = result.data.ok ? 'success' : 'error';
      setApiKeyStatus(nextStatus);
      setApiKeyStatusText(result.data.message);
      setHeaderConnectionStatus(nextStatus);
      setHeaderConnectionText(result.data.ok ? '已连接' : '未连接');
    } catch (validationError) {
      const message =
        validationError instanceof Error ? validationError.message : '检测失败，请稍后重试。';
      setApiKeyStatus('error');
      setApiKeyStatusText(message);
      setHeaderConnectionStatus('error');
      setHeaderConnectionText('连接失败');
    }
  };

  const stopGenerating = () => {
    abortController?.abort();
    setAbortController(null);
    setIsLoading(false);
  };

  const ensureReadyToSend = () => {
    if (!isAuthenticated) {
      setError('请先登录后再开始对话。');
      return false;
    }

    if (!apiKeyStorage.get()) {
      setError('请先点击右上角“填写 API Key”并保存你的模型密钥。');
      return false;
    }

    if (headerConnectionStatus !== 'success') {
      setError('当前尚未连接到模型服务，请先执行“检测连接”。');
      return false;
    }

    return true;
  };

  const sendChatMessage = async (contentOverride?: string) => {
    const rawInput = contentOverride ?? input;
    if ((!rawInput.trim() && attachedFiles.length === 0) || isLoading) return;
    if (!ensureReadyToSend()) return;

    setError('');

    const fileNames = attachedFiles.map((file) => file.name).join(', ');
    const displayContent =
      attachedFiles.length > 0
        ? rawInput.trim()
          ? `${rawInput}\n\n[附件: ${fileNames}]`
          : `[附件: ${fileNames}]`
        : rawInput;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: displayContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const assistantPlaceholderId = `${Date.now()}-assistant`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantPlaceholderId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);

    const currentFiles = [...attachedFiles];
    if (!contentOverride) {
      setInput('');
      setAttachedFiles([]);
    }

    setIsLoading(true);
    const controller = new AbortController();
    setAbortController(controller);

    try {
      let finalPrompt = rawInput;
      if (currentFiles.length > 0) {
        finalPrompt = `用户上传了以下文件：${fileNames}\n\n用户消息：${rawInput}`;
      }

      let donePayload: StreamDonePayload | null = null;

      await apiService.streamMessage(
        {
          conversationId: conversationIdRef.current ?? undefined,
          message: finalPrompt,
          model: selectedModel.id,
        },
        {
          onChunk: (chunk) => {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantPlaceholderId
                  ? { ...message, content: message.content + chunk }
                  : message,
              ),
            );
          },
          onDone: (payload) => {
            donePayload = payload;
            conversationIdRef.current = payload.conversationId;
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantPlaceholderId
                  ? {
                      id: String(payload.assistantMessage.id),
                      role: 'assistant',
                      content: payload.assistantMessage.content,
                      timestamp: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                      usedSearch: payload.assistantMessage.usedSearch,
                      sources: payload.assistantMessage.sources,
                      images: payload.assistantMessage.images,
                    }
                  : message,
              ),
            );
          },
        },
        controller.signal,
      );

      if (donePayload) {
        await onConversationCreated(donePayload.conversationId);
        await onConversationUpdated();
      }
    } catch (sendError) {
      const isAbortError = sendError instanceof DOMException && sendError.name === 'AbortError';
      if (!isAbortError) {
        setMessages((prev) => prev.filter((message) => message.id !== assistantPlaceholderId));
        setError(sendError instanceof Error ? sendError.message : '发送失败，请稍后重试。');
      }
    } finally {
      setAbortController(null);
      setIsLoading(false);
    }
  };

  const sendImageMessage = async () => {
    if (!input.trim() || isLoading) return;
    if (!ensureReadyToSend()) return;

    setError('');

    const prompt = input.trim();
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: `请生成图片：${prompt}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const placeholderId = `${Date.now()}-image`;
    const assistantPlaceholder: ChatMessage = {
      id: placeholderId,
      role: 'assistant',
      content: '正在为你生成图片，请稍候...',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage, assistantPlaceholder]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await apiService.generateImage({
        conversationId: conversationIdRef.current ?? undefined,
        prompt,
        model: selectedImageModel.id,
      });

      conversationIdRef.current = response.data.conversationId;
      setMessages((prev) =>
        prev.map((message) =>
          message.id === placeholderId
            ? {
                id: String(response.data.assistantMessage.id),
                role: 'assistant',
                content: response.data.assistantMessage.content,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                images: response.data.assistantMessage.images,
              }
            : message,
        ),
      );

      await onConversationCreated(response.data.conversationId);
      await onConversationUpdated();
    } catch (generateError) {
      setMessages((prev) => prev.filter((message) => message.id !== placeholderId));
      setError(generateError instanceof Error ? generateError.message : '图片生成失败，请稍后重试。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => {
    if (composerMode === 'image') {
      void sendImageMessage();
    } else {
      void sendChatMessage();
    }
  };

  const regenerateLastReply = async () => {
    const lastUser = [...messages].reverse().find((message) => message.role === 'user');
    if (!lastUser) return;

    const trimmedMessages = [...messages];
    if (trimmedMessages[trimmedMessages.length - 1]?.role === 'assistant') {
      trimmedMessages.pop();
    }
    setMessages(trimmedMessages);
    await sendChatMessage(lastUser.content);
  };

  const renderImageGrid = (message: ChatMessage) => {
    if (!message.images?.length) return null;

    if (message.images.length >= 3 && message.content.length > 80) {
      return (
        <div className="grid w-full grid-cols-[minmax(0,1fr)_280px] gap-8">
          <div className="min-w-0" />
          <div className="space-y-3">
            {message.images.slice(0, 3).map((image, index) => (
              <a
                key={`${message.id}-image-${index}`}
                href={image.url}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-2xl border border-[#d5e3ee] bg-white shadow-[0_12px_28px_rgba(178,202,223,0.14)]"
              >
                <img src={image.url} alt={`生成图片 ${index + 1}`} className="h-[248px] w-full object-cover" />
              </a>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="grid w-full gap-3 sm:grid-cols-2">
        {message.images.map((image, index) => (
          <a
            key={`${message.id}-image-${index}`}
            href={image.url}
            target="_blank"
            rel="noreferrer"
            className="group overflow-hidden rounded-2xl border border-[#d5e3ee] bg-white shadow-[0_12px_28px_rgba(178,202,223,0.14)]"
          >
            <img src={image.url} alt={`生成图片 ${index + 1}`} className="h-full w-full object-cover" />
            <div className="border-t border-[#e7eef4] px-3 py-2">
              <p className="truncate text-[12px] text-[#698399]">
                {image.revisedPrompt || '点击查看原图'}
              </p>
            </div>
          </a>
        ))}
      </div>
    );
  };

  const quickActions = [
    { icon: ImageIcon, label: '图像生成', action: () => setComposerMode('image') },
    { icon: PencilLine, label: '帮我写作', action: () => setInput('帮我写一份完整方案') },
    { icon: Presentation, label: 'PPT生成', action: () => setInput('帮我生成一份PPT大纲') },
    { icon: Sparkles, label: '更多', action: () => setInput('给我更多创意建议') },
  ];

  const renderEmptyState = () => (
    <div className="flex min-h-full flex-col items-center justify-center px-10 pb-[340px] pt-28">
      <div className="mx-auto w-full max-w-[1050px]">
        <div className="mb-10 flex justify-center">
          <div className="rounded-full border border-[#dbe7f0] bg-white/84 px-6 py-3 text-sm text-[#698399] shadow-[0_10px_30px_rgba(178,202,223,0.14)]">
            欢迎来到 Lumina AI Workspace
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-[44px] font-semibold tracking-tight text-[#23384c]">今天想一起完成什么任务？</h1>
          <p className="mt-4 text-lg text-[#7c94a8]">
            你可以继续正常对话、联网检索资料、生成图片，或者让我帮你整理成方案和演示文稿。
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-full flex-col bg-[linear-gradient(180deg,#fafdff_0%,#f5fbff_22%,#ffffff_56%)] text-[#23384c]">
      <div className="z-30 flex h-24 shrink-0 items-center justify-between border-b border-[#e6f1f8]/80 bg-white/68 px-8 backdrop-blur-sm">
        <div className="relative">
          <button
            onClick={() => setIsModelDropdownOpen((value) => !value)}
            className="group flex items-center gap-2 rounded-2xl border border-[#dbe7f0] bg-white/84 px-4 py-3 shadow-[0_12px_28px_rgba(177,205,226,0.12)] transition hover:-translate-y-0.5"
          >
            <span className="text-[16px] font-semibold text-[#17304a]">
              {composerMode === 'chat' ? selectedModel.name : selectedImageModel.name}
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-[#6f8aa1] transition-transform',
                isModelDropdownOpen && 'rotate-180',
              )}
            />
          </button>

          <AnimatePresence>
            {isModelDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setIsModelDropdownOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.96 }}
                  className="absolute left-0 top-full z-40 mt-3 w-[360px] overflow-hidden rounded-[24px] border border-[#dbe7f0] bg-white shadow-[0_24px_60px_rgba(177,205,226,0.24)]"
                >
                  <div className="border-b border-[#e7eef4] px-5 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#7f96aa]">
                    {composerMode === 'chat' ? '对话模型' : '图片模型'}
                  </div>
                  <div className="p-3">
                    {modelOptions.map((model, index) => (
                      <button
                        key={`${model.id}-${index}`}
                        onClick={() => {
                          if (composerMode === 'chat') {
                            setSelectedModel(model as (typeof models)[number]);
                          } else {
                            setSelectedImageModel(model as (typeof imageModels)[number]);
                          }
                          setIsModelDropdownOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition hover:bg-[#f5f9fc]',
                          model.selected && 'bg-[#f0f8ff]',
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn('flex h-9 w-9 items-center justify-center rounded-2xl bg-[#e8f4fd]', model.color)}>
                            <model.icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#17304a]">{model.name}</p>
                            <p className="text-xs text-[#7f96aa]">{model.description}</p>
                          </div>
                        </div>
                        {model.selected && <Check className="h-4 w-4 text-[#2f6f9d]" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex items-center gap-2 rounded-full border px-4 py-2 text-sm',
              headerConnectionStatus === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : headerConnectionStatus === 'error'
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-[#dbe7f0] bg-white text-[#698399]',
            )}
          >
            <span
              className={cn(
                'h-2.5 w-2.5 rounded-full',
                headerConnectionStatus === 'success'
                  ? 'bg-emerald-500'
                  : headerConnectionStatus === 'error'
                    ? 'bg-red-500'
                    : 'bg-[#b8c8d5]',
              )}
            />
            <span>{headerConnectionText}</span>
          </div>

          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl border border-[#dbe7f0] bg-white/84 px-4 py-3 text-sm text-[#17304a] shadow-[0_12px_28px_rgba(177,205,226,0.12)] transition hover:-translate-y-0.5"
          >
            <FileKey className="h-4 w-4 text-[#6d8aa1]" />
            <span>{apiKeyStorage.get() ? 'API Key 已配置' : '填写 API Key'}</span>
          </button>
        </div>
      </div>

      {isApiKeyModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#17304a]/18 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[560px] rounded-[28px] border border-[#dbe7f0] bg-white p-7 shadow-[0_30px_80px_rgba(122,156,183,0.28)]">
            <h3 className="text-2xl font-semibold text-[#17304a]">填写 API Key</h3>
            <p className="mt-3 text-sm leading-6 text-[#738ba0]">
              这里填写你自己的模型服务 API Key。它只保存在当前浏览器本地，不会写入代码仓库。
            </p>
            <textarea
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="sk-..."
              rows={4}
              className="mt-5 w-full resize-none rounded-3xl border border-[#dbe7f0] bg-[#f5fbff] px-5 py-4 text-[#17304a] outline-none"
            />

            {apiKeyStatusText && (
              <p
                className={cn(
                  'mt-4 text-sm',
                  apiKeyStatus === 'success'
                    ? 'text-emerald-600'
                    : apiKeyStatus === 'error'
                      ? 'text-red-500'
                      : 'text-[#738ba0]',
                )}
              >
                {apiKeyStatusText}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={handleValidateApiKey}
                disabled={apiKeyStatus === 'checking'}
                className="rounded-full border border-[#dbe7f0] px-5 py-2.5 text-[#17304a] disabled:opacity-60"
              >
                {apiKeyStatus === 'checking' ? '检测中...' : '检测连接'}
              </button>
              <button
                onClick={() => setIsApiKeyModalOpen(false)}
                className="rounded-full border border-[#dbe7f0] px-5 py-2.5 text-[#17304a]"
              >
                取消
              </button>
              <button
                onClick={() => void handleSaveApiKey()}
                className="rounded-full bg-[#17304a] px-5 py-2.5 text-white"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      <div ref={scrollRef} className="custom-scrollbar-light flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="mx-auto w-full max-w-[1120px] space-y-12 px-10 pb-52 pt-10">
            {messages.map((message, index) => {
              const isUser = message.role === 'user';
              const imagesOnlyPanel =
                !isUser && !!message.images?.length && message.images.length >= 3 && message.content.length > 80;

              return (
                <div key={message.id} className={cn('space-y-4', isUser && 'flex flex-col items-end')}>
                  {isUser ? (
                    <div className="max-w-[480px] rounded-2xl bg-[#f3f5f7] px-6 py-4 text-[17px] text-[#2c3743] shadow-[0_12px_28px_rgba(178,202,223,0.1)]">
                      {message.content}
                    </div>
                  ) : (
                    <div className="flex items-start gap-4">
                      <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#dff2ff,#cfe8fb)] text-[#42749a] shadow-[0_10px_24px_rgba(177,205,226,0.18)]">
                        <Sparkles className="h-5 w-5 fill-current" />
                      </div>

                      <div className={cn('min-w-0 flex-1', imagesOnlyPanel && 'grid grid-cols-[minmax(0,1fr)_280px] gap-8')}>
                        {message.usedSearch && (
                          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs text-emerald-700">
                            <Search className="h-3.5 w-3.5" />
                            <span>已联网检索</span>
                          </div>
                        )}

                        <div className="prose prose-slate max-w-none prose-headings:text-[#23384c] prose-p:my-2 prose-p:text-[#374b5c] prose-p:leading-[1.45] prose-strong:text-[#2a3744] prose-pre:rounded-2xl prose-pre:border prose-pre:border-[#dbe7f0] prose-pre:bg-[#f7fbfe] prose-code:rounded-md prose-code:bg-[#eaf5fd] prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[#2f6f9d] prose-code:before:content-none prose-code:after:content-none">
                          <ReactMarkdown
                            components={{
                              pre: ({ children }) => (
                                <div className="my-5 overflow-hidden rounded-2xl border border-[#dbe7f0] bg-[#f7fbfe] shadow-[0_10px_24px_rgba(177,205,226,0.12)]">
                                  <div className="flex items-center justify-between border-b border-[#e7eef4] bg-[#f3f8fc] px-4 py-3">
                                    <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7f96aa]">
                                      代码
                                    </span>
                                    <button
                                      onClick={() => {
                                        const text = children?.toString() || '';
                                        navigator.clipboard.writeText(text);
                                        alert('代码已复制到剪贴板');
                                      }}
                                      className="flex items-center gap-1.5 text-[11px] font-medium text-[#6e879d] transition hover:text-[#17304a]"
                                    >
                                      <Copy className="h-3.5 w-3.5" />
                                      复制
                                    </button>
                                  </div>
                                  <div className="overflow-x-auto p-5 text-[14px] leading-relaxed">{children}</div>
                                </div>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>

                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-5 w-full rounded-[24px] border border-[#dbe7f0] bg-white/88 p-4 shadow-[0_12px_28px_rgba(177,205,226,0.12)]">
                            <button
                              onClick={() =>
                                setOpenSourcesFor((current) => (current === message.id ? null : message.id))
                              }
                              className="flex w-full items-center justify-between text-left"
                            >
                              <div className="flex items-center gap-2 text-sm font-medium text-[#17304a]">
                                <Globe className="h-4 w-4 text-[#5a88ac]" />
                                <span>参考来源 {message.sources.length} 条</span>
                              </div>
                              <ChevronRight
                                className={cn(
                                  'h-4 w-4 text-[#7f96aa] transition-transform',
                                  openSourcesFor === message.id && 'rotate-90',
                                )}
                              />
                            </button>

                            {openSourcesFor === message.id && (
                              <div className="mt-4 space-y-3">
                                {message.sources.map((source, sourceIndex) => (
                                  <a
                                    key={`${message.id}-source-${sourceIndex}`}
                                    href={source.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block rounded-2xl border border-[#e4edf5] bg-[#fbfdff] p-4 transition hover:bg-white"
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <p className="text-sm font-medium text-[#17304a]">{source.title}</p>
                                        <p className="mt-1 text-sm leading-6 text-[#6d8497]">{source.snippet}</p>
                                        <p className="mt-2 truncate text-xs text-[#4f7ea2]">{source.url}</p>
                                      </div>
                                      <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#8ba2b6]" />
                                    </div>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-4 flex items-center gap-1 opacity-70 transition hover:opacity-100">
                          <button className="rounded-xl p-2 text-[#6c859a] transition hover:bg-white hover:text-[#17304a]">
                            <ThumbsUp className="h-4 w-4" />
                          </button>
                          <button className="rounded-xl p-2 text-[#6c859a] transition hover:bg-white hover:text-[#17304a]">
                            <ThumbsDown className="h-4 w-4" />
                          </button>
                          {index === messages.length - 1 && !isLoading && composerMode === 'chat' && (
                            <button
                              onClick={regenerateLastReply}
                              className="rounded-xl p-2 text-[#6c859a] transition hover:bg-white hover:text-[#17304a]"
                              title="重新生成上一条回复"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {imagesOnlyPanel && <div>{renderImageGrid(message)}</div>}
                    </div>
                  )}

                  {!isUser && !imagesOnlyPanel && renderImageGrid(message)}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dff0fb] text-[#4f7ea2]">
                  <Sparkles className="h-5 w-5 animate-pulse fill-current" />
                </div>
                <div className="flex items-center gap-3 rounded-full border border-[#dbe7f0] bg-white px-4 py-2 shadow-[0_10px_24px_rgba(177,205,226,0.12)]">
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#adc2d3]"></div>
                    <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#adc2d3] [animation-delay:-0.15s]"></div>
                    <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#adc2d3] [animation-delay:-0.3s]"></div>
                  </div>
                  {composerMode === 'chat' && (
                    <button
                      type="button"
                      onClick={stopGenerating}
                      className="flex items-center gap-1.5 rounded-full border border-[#dbe7f0] px-3 py-1 text-xs text-[#17304a] hover:bg-[#f7fbfe]"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      停止生成
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 px-8 pb-8 pt-14">
        <div className="mx-auto max-w-[980px]">
          {error && <p className="mb-3 px-2 text-sm text-red-500">{error}</p>}

          {attachedFiles.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-3 px-2">
              {attachedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="group flex items-center gap-3 rounded-2xl border border-[#dbe7f0] bg-white px-4 py-3 shadow-[0_10px_24px_rgba(177,205,226,0.12)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ecf6fd] text-[#5d88ad]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="max-w-[180px] truncate text-sm font-medium text-[#17304a]">{file.name}</p>
                    <p className="text-xs text-[#7f96aa]">附件</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="rounded-full p-1 text-[#9db1c1] transition hover:bg-red-50 hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-[32px] border border-[#bfe1f7] bg-white shadow-[0_18px_40px_rgba(146,196,227,0.28)]">
            <div className="px-7 pt-6">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={3}
                className="custom-scrollbar-light min-h-[84px] w-full resize-none bg-transparent text-[18px] leading-8 text-[#24384b] outline-none placeholder:text-[#8fa6b9]"
                placeholder={
                  composerMode === 'chat'
                    ? '继续输入你的问题，我会像正常 AI 一样帮助你分析、写作和给出方案...'
                    : '描述你想生成的图片内容，例如：未来汽车减震结构草图、技术剖面图、仿生灵感图...'
                }
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e6f1f8] px-6 py-4">
              <div className="flex items-center gap-2">
                <div className="relative" ref={attachmentMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsAttachmentMenuOpen((value) => !value)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe7f0] bg-white text-[#5f7d96] transition hover:bg-[#f5fbff]"
                  >
                    <Paperclip className="h-5 w-5" />
                  </button>

                  <AnimatePresence>
                    {isAttachmentMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        className="absolute bottom-[calc(100%+14px)] left-0 z-40 w-[210px] overflow-hidden rounded-2xl border border-[#dbe7f0] bg-white shadow-[0_18px_40px_rgba(177,205,226,0.22)]"
                      >
                        <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[#415a70] transition hover:bg-[#f6fbff]">
                          <span className="inline-block h-4 w-4 rounded border border-[#9eb5c7]" />
                          共享屏幕和应用
                        </button>
                        <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[#415a70] transition hover:bg-[#f6fbff]">
                          <span className="inline-block h-4 w-4 rounded border border-[#9eb5c7]" />
                          截图提问
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex w-full items-center gap-3 bg-[#f3f5f7] px-4 py-3 text-left text-sm text-[#415a70] transition hover:bg-[#eceff2]"
                        >
                          <FileText className="h-5 w-5 text-[#708aa1]" />
                          上传文件或图片
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {quickActions.map((item) => (
                  <button
                    type="button"
                    key={item.label}
                    onClick={item.action}
                    className={cn(
                      'flex items-center gap-2 rounded-full px-3 py-2 text-[15px] transition',
                      item.label === '图像生成'
                        ? 'text-[#23384c]'
                        : 'text-[#415a70] hover:bg-[#f7fbfe]',
                    )}
                  >
                    <item.icon className="h-5 w-5 text-[#617f98]" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe7f0] bg-white text-[#6f879d] transition hover:bg-[#f7fbfe]">
                  <Mic className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={(!input.trim() && attachedFiles.length === 0) || isLoading || headerConnectionStatus !== 'success'}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4f6f8] text-[#6f879d] transition hover:bg-[#17304a] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ArrowUp className="h-5 w-5" strokeWidth={2.6} />
                </button>
              </div>
            </div>
          </div>

          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple />
        </div>
      </div>
    </div>
  );
}
