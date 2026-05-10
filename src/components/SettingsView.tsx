import { useState } from 'react';
import { BarChart2, Brain, CheckCircle2, Database, Monitor, Settings, Shield, User, Zap } from 'lucide-react';

export function SettingsView() {
  const [activeTab, setActiveTab] = useState<'general' | 'account' | 'security' | 'personalization'>('general');
  const [model, setModel] = useState<'pro' | 'fast'>('pro');

  const tabs = [
    { id: 'general', label: '常规', icon: Settings },
    { id: 'account', label: '账户', icon: User },
    { id: 'security', label: '安全', icon: Shield },
    { id: 'personalization', label: '个性化', icon: Monitor },
  ];

  return (
    <div className="flex-1 h-full bg-white text-[#171717] flex flex-col pt-14 px-8 overflow-y-auto custom-scrollbar-light">
      <div className="max-w-[800px] mx-auto w-full py-10">
        <h1 className="text-3xl font-semibold mb-8">设置</h1>

        <div className="flex gap-8">
          <div className="w-48 shrink-0 flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] transition-all ${
                  activeTab === tab.id ? 'bg-[#f4f4f4] text-[#171717] font-medium' : 'text-[#676767] hover:bg-[#f9f9f9] hover:text-[#171717]'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-10">
            {activeTab === 'general' && (
              <>
                <section>
                  <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-500" />
                    核心模型设置
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => setModel('pro')}
                      className={`p-5 rounded-2xl border transition-all text-left group shadow-sm ${
                        model === 'pro' ? 'bg-[#f9f9f9] border-[#10a37f]' : 'bg-white border-black/5 hover:bg-[#f9f9f9]'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${model === 'pro' ? 'bg-[#10a37f] text-white' : 'bg-[#ececec] text-[#676767]'}`}>
                          <Brain className="w-5 h-5" />
                        </div>
                        {model === 'pro' && <CheckCircle2 className="w-5 h-5 text-[#10a37f]" />}
                      </div>
                      <h4 className="font-semibold mb-1">GPT-4o</h4>
                      <p className="text-[12px] text-[#676767]">适合复杂任务、总结、写作和高质量回答。</p>
                    </button>

                    <button
                      onClick={() => setModel('fast')}
                      className={`p-5 rounded-2xl border transition-all text-left group shadow-sm ${
                        model === 'fast' ? 'bg-[#f9f9f9] border-[#10a37f]' : 'bg-white border-black/5 hover:bg-[#f9f9f9]'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${model === 'fast' ? 'bg-[#10a37f] text-white' : 'bg-[#ececec] text-[#676767]'}`}>
                          <Zap className="w-5 h-5" />
                        </div>
                        {model === 'fast' && <CheckCircle2 className="w-5 h-5 text-[#10a37f]" />}
                      </div>
                      <h4 className="font-semibold mb-1">GPT-4o Mini</h4>
                      <p className="text-[12px] text-[#676767]">适合日常问答，响应更快，成本更低。</p>
                    </button>
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div>
                      <h4 className="font-medium text-[#171717]">深色模式</h4>
                      <p className="text-[12px] text-[#676767]">当前仅保留 UI 预留项，后续可接真实主题配置。</p>
                    </div>
                    <div className="w-12 h-6 bg-[#e5e5e5] rounded-full relative">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-black/5 shadow-sm">
                    <div>
                      <h4 className="font-medium text-[#171717]">多语言翻译</h4>
                      <p className="text-[12px] text-[#676767]">当前仅为前端展示项，后续可接系统偏好保存接口。</p>
                    </div>
                    <div className="w-12 h-6 bg-[#10a37f] rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </section>

                <div className="pt-10 flex justify-end gap-3">
                  <button className="px-6 py-2 text-[14px] font-medium text-[#676767] hover:bg-[#f9f9f9] rounded-full transition-all border border-black/5">
                    取消
                  </button>
                  <button className="px-8 py-2 text-[14px] font-medium bg-black text-white hover:opacity-90 rounded-full transition-all active:scale-95">
                    保存设置
                  </button>
                </div>
              </>
            )}

            {activeTab === 'account' && (
              <div className="p-12 bg-white border border-black/5 rounded-3xl shadow-sm text-center">
                <div className="w-20 h-20 mx-auto bg-[#ececec] rounded-full flex items-center justify-center text-2xl font-bold text-[#171717] mb-4">
                  U
                </div>
                <h2 className="text-xl font-semibold text-[#171717]">账户概览</h2>
                <p className="text-[#676767] mb-8">账户详细信息已在“个人账户”页面接入真实登录态。</p>
                <div className="w-full bg-[#f9f9f9] border border-black/5 rounded-2xl p-6 text-left">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[#171717]">当前方案</span>
                    <span className="px-2 py-0.5 bg-white rounded text-[12px] text-[#676767] border border-black/5">免费版</span>
                  </div>
                  <button className="w-full py-2 bg-[#10a37f] text-white rounded-xl font-medium hover:bg-[#1a7f64] transition-all">
                    升级到 Plus
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-8 bg-white border border-black/5 rounded-3xl shadow-sm">
                <h3 className="text-lg font-semibold mb-3">安全</h3>
                <p className="text-[#676767]">当前后端已支持账号密码登录、密码哈希存储和 JWT 鉴权。</p>
              </div>
            )}

            {activeTab === 'personalization' && (
              <div className="p-8 bg-white border border-black/5 rounded-3xl shadow-sm">
                <h3 className="text-lg font-semibold mb-3">个性化</h3>
                <p className="text-[#676767]">后续可以在这里接入默认模型、系统提示词、语言偏好等个性配置。</p>
                <div className="mt-6 flex items-center gap-2 text-sm text-[#676767]">
                  <BarChart2 className="w-4 h-4" />
                  当前为展示版设置中心
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
