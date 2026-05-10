import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Globe,
  History,
  Lock,
  LogOut,
  Mail,
  User,
} from 'lucide-react';
import { AuthUser } from '../types';
import { apiService } from '../services/api';

interface AccountViewProps {
  user: AuthUser | null;
  onAuthSuccess: (user: AuthUser, token: string) => void | Promise<void>;
  onLogout: () => void;
  onEnterDemoMode?: () => void;
}

export function AccountView({ user, onAuthSuccess, onLogout, onEnterDemoMode }: AccountViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({
    username: '',
    email: '',
    account: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      if (mode === 'login') {
        const result = await apiService.login({
          account: form.account,
          password: form.password,
        });
        await onAuthSuccess(result.data.user, result.data.token);
      } else {
        const result = await apiService.register({
          username: form.username,
          email: form.email,
          password: form.password,
        });
        await onAuthSuccess(result.data.user, result.data.token);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6fbff] px-6 py-10 text-[#0f2235]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_30%,rgba(204,232,255,0.42),transparent_24%),radial-gradient(circle_at_82%_18%,rgba(198,225,255,0.52),transparent_20%),radial-gradient(circle_at_75%_55%,rgba(190,219,247,0.38),transparent_20%),linear-gradient(180deg,#fbfdff_0%,#eef7ff_48%,#f4f9ff_100%)]" />
        <div className="absolute -left-28 top-32 h-[420px] w-[420px] rounded-full border border-[#c7e3fb]/70 opacity-60" />
        <div className="absolute -left-6 top-42 h-[290px] w-[290px] rounded-full border border-[#dceefe] opacity-70" />
        <div className="absolute right-[-40px] top-[80px] h-[430px] w-[560px] opacity-85">
          <div className="absolute left-[120px] top-[26px] h-[320px] w-[320px] rounded-full border-[22px] border-[#e1f1ff]/80" />
          <div className="absolute left-[146px] top-[52px] h-[268px] w-[268px] rounded-full border-[18px] border-[#cae6ff]/70" />
          <div className="absolute left-[172px] top-[78px] h-[216px] w-[216px] rounded-full border-[16px] border-[#b5d9fa]/60" />
          <div className="absolute left-[214px] top-[120px] h-[132px] w-[132px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(197,224,250,0.9)_55%,rgba(171,207,244,0.5)_100%)] shadow-[0_0_40px_rgba(164,207,246,0.45)]" />
        </div>

        <div className="absolute inset-0 opacity-55">
          <div className="absolute left-[5%] top-[23%] h-3 w-3 rounded-full bg-[#c8e4ff]" />
          <div className="absolute left-[12%] top-[62%] h-5 w-5 rounded-full bg-[#badbfd]" />
          <div className="absolute right-[11%] top-[19%] h-5 w-5 rounded-full bg-[#c6e5ff]" />
          <div className="absolute right-[6%] top-[41%] h-3 w-3 rounded-full bg-[#cbe7ff]" />
          <div className="absolute left-[16%] top-[58%] flex items-center gap-3 text-[#bddcff]">
            <span className="h-5 w-5 rounded-full border border-current" />
            <span className="h-px w-14 bg-current" />
            <span className="h-3 w-3 rounded-full bg-current" />
            <span className="h-px w-10 bg-current" />
            <span className="h-4 w-4 rounded-full border border-current" />
          </div>
          <div className="absolute right-[7%] top-[25%] flex items-center gap-3 text-[#bddcff]">
            <span className="h-4 w-4 rounded-full border border-current" />
            <span className="h-px w-12 bg-current" />
            <span className="h-3 w-3 rounded-full bg-current" />
            <span className="h-px w-8 bg-current" />
            <span className="h-4 w-4 rounded-full border border-current" />
          </div>
        </div>

        <div className="absolute right-8 top-8 z-10 flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-[#b9cfe0] bg-white/70 px-4 py-2 text-[18px] text-[#314a60] shadow-[0_8px_20px_rgba(176,206,231,0.18)] backdrop-blur-sm">
            <Globe className="h-5 w-5" />
            <span>国语</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          <button className="rounded-xl border border-[#b9cfe0] bg-white/70 p-2.5 text-[#314a60] shadow-[0_8px_20px_rgba(176,206,231,0.18)] backdrop-blur-sm">
            <User className="h-6 w-6" />
          </button>
        </div>

        <div className="relative z-10 w-full max-w-[510px] rounded-[28px] border border-white/70 bg-white/78 p-8 shadow-[0_24px_60px_rgba(184,208,229,0.32)] backdrop-blur-md md:p-12">
          <div className="text-center">
            <h1 className="text-[44px] font-bold tracking-tight text-[#11253a] md:text-[58px]">
              元躯·MetaSoma
            </h1>
            <p className="mt-3 text-[24px] font-light tracking-[0.06em] text-[#8aa8c1] md:text-[30px]">
              仿生大模型引领机器人
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {mode === 'register' && (
              <label className="flex h-16 items-center gap-4 rounded-full border border-[#9ab9cf] bg-[#dff1ff]/55 px-6 shadow-inner">
                <User className="h-6 w-6 text-[#486276]" />
                <input
                  value={form.username}
                  onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
                  placeholder="Username"
                  className="w-full bg-transparent text-[20px] text-[#23384c] outline-none placeholder:text-[#6d879b]"
                />
              </label>
            )}

            <label className={`flex h-16 items-center gap-4 rounded-full px-6 shadow-inner ${
              mode === 'login'
                ? 'border-2 border-[#2c556f] bg-[#dff1ff]/55'
                : 'border border-[#9ab9cf] bg-[#dff1ff]/55'
            }`}>
              <User className="h-6 w-6 text-[#486276]" />
              <input
                value={mode === 'login' ? form.account : form.email}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    ...(mode === 'login'
                      ? { account: e.target.value }
                      : { email: e.target.value }),
                  }))
                }
                placeholder={mode === 'login' ? 'Username' : 'Email'}
                className="w-full bg-transparent text-[20px] text-[#23384c] outline-none placeholder:text-[#6d879b]"
              />
            </label>

            <label className="flex h-16 items-center gap-4 rounded-full border border-[#9ab9cf] bg-[#dff1ff]/55 px-6 shadow-inner">
              <Lock className="h-6 w-6 text-[#486276]" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Password"
                className="w-full bg-transparent text-[20px] text-[#23384c] outline-none placeholder:text-[#6d879b]"
              />
            </label>
          </div>

          <div className="mt-3 flex justify-end">
            <button className="text-[18px] text-[#1d2f40] transition-opacity hover:opacity-70">
              Forgot password?
            </button>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <div className="mt-8 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="group flex h-16 min-w-[250px] items-center justify-between rounded-full border border-[#8eb8d5] bg-[linear-gradient(180deg,rgba(225,245,255,0.95),rgba(205,236,255,0.75))] px-8 text-[22px] font-medium text-[#162a3c] shadow-[0_14px_32px_rgba(160,204,236,0.28)] transition-all hover:-translate-y-0.5 disabled:opacity-60"
            >
              <span className="flex-1 text-center">{submitting ? '提交中...' : mode === 'login' ? '登录' : '注册'}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#8fb5cf] shadow-inner transition-transform group-hover:translate-x-1">
                <ArrowRight className="h-7 w-7" />
              </span>
            </button>

            <button
              onClick={() => {
                setMode((prev) => (prev === 'login' ? 'register' : 'login'));
                setError('');
              }}
              className="text-[20px] text-[#1c3043] transition-opacity hover:opacity-70"
            >
              {mode === 'login' ? 'Sign up now' : 'Back to sign in'}
            </button>
          </div>

          {onEnterDemoMode && (
            <button
              onClick={onEnterDemoMode}
              className="mt-6 text-[16px] text-[#527089] underline-offset-4 transition hover:underline"
            >
              先进入演示模式看看页面
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="custom-scrollbar-light flex h-full flex-1 flex-col overflow-y-auto bg-white px-8 pt-14 text-[#171717]">
      <div className="mx-auto w-full max-w-[800px] py-10">
        <h1 className="mb-8 text-3xl font-semibold">账户管理</h1>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-8 md:col-span-2">
            <section className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
              <div className="mb-8 flex items-center gap-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
                  {user.username.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-semibold">{user.username}</h2>
                  <p className="flex items-center gap-2 text-[#676767]">
                    <Mail className="h-4 w-4" />
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-black/5 bg-[#f9f9f9] p-4">
                  <p className="mb-1 text-[12px] font-bold uppercase tracking-wider text-[#676767]">
                    当前方案
                  </p>
                  <p className="text-lg font-medium text-[#171717]">Lumina Free</p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="px-2 text-sm font-semibold uppercase tracking-wider text-[#676767]">
                常用操作
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: '聊天历史', icon: History, info: '查看并管理所有历史对话' },
                  { label: '账户方案', icon: CreditCard, info: '当前为免费版，后续可扩展套餐体系' },
                  { label: '安全设置', icon: Lock, info: '当前支持账号密码与 JWT 登录认证' },
                ].map((item, i) => (
                  <button
                    key={i}
                    className="group flex w-full items-center justify-between rounded-2xl border border-black/5 bg-white p-4 shadow-sm transition-all hover:bg-[#f9f9f9]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f4f4] text-[#171717]">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div className="text-left">
                        <p className="text-[15px] font-medium text-[#171717]">{item.label}</p>
                        <p className="text-[12px] text-[#676767]">{item.info}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-[#d4d4d4] transition-all group-hover:text-[#171717]" />
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
              <h3 className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#171717]">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                资源使用
              </h3>
              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex justify-between text-[11px] font-medium">
                    <span className="text-[#676767]">Tokens 使用率</span>
                    <span className="text-[#171717]">85%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f4f4f4]">
                    <div className="h-full w-[85%] rounded-full bg-emerald-500"></div>
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-[11px] font-medium">
                    <span className="text-[#676767]">历史存储空间</span>
                    <span className="text-[#171717]">12%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f4f4f4]">
                    <div className="h-full w-[12%] rounded-full bg-emerald-500"></div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 py-3 font-medium text-red-500 transition-all hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              退出登录
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
