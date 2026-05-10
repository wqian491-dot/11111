import { ChevronDown, ArrowRight, Bot, Microscope, Orbit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const navItems = ['案例与方案', '产品功能', '合作与支持'];

const featureCards = [
  {
    title: '仿生智能',
    subtitle: '神经元启发模型',
    icon: Bot,
  },
  {
    title: '机器人控制',
    subtitle: '直接集成主流平台',
    icon: Orbit,
  },
  {
    title: '案例研究',
    subtitle: '行业的成功案例',
    icon: Microscope,
  },
];

export function MarketingHome() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6fbff] text-[#19324f]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(190,223,255,0.45),transparent_28%),radial-gradient(circle_at_80%_18%,rgba(198,225,255,0.55),transparent_22%),radial-gradient(circle_at_72%_48%,rgba(176,211,248,0.35),transparent_18%),linear-gradient(180deg,#fafdff_0%,#eef7ff_46%,#f6fbff_100%)]" />

      <div className="absolute -left-24 top-28 h-[420px] w-[420px] rounded-full border border-[#bde0ff]/60 opacity-60 blur-[1px]" />
      <div className="absolute -left-10 top-40 h-[300px] w-[300px] rounded-full border border-[#d6ecff] opacity-70" />
      <div className="absolute right-[-120px] top-18 h-[520px] w-[720px] rounded-full bg-[radial-gradient(circle_at_30%_50%,rgba(209,232,255,0.9),rgba(209,232,255,0.25)_38%,transparent_64%)] blur-xl" />
      <div className="absolute right-[-30px] top-[90px] h-[420px] w-[560px] opacity-80">
        <div className="absolute left-0 top-20 h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(196,223,250,0.8)_32%,rgba(162,204,245,0.15)_72%,transparent_100%)] blur-sm" />
        <div className="absolute left-[120px] top-[26px] h-[320px] w-[320px] rounded-full border-[22px] border-[#e1f1ff]/80" />
        <div className="absolute left-[146px] top-[52px] h-[268px] w-[268px] rounded-full border-[18px] border-[#cae6ff]/70" />
        <div className="absolute left-[172px] top-[78px] h-[216px] w-[216px] rounded-full border-[16px] border-[#b5d9fa]/60" />
        <div className="absolute left-[214px] top-[120px] h-[132px] w-[132px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(197,224,250,0.9)_55%,rgba(171,207,244,0.5)_100%)] shadow-[0_0_40px_rgba(164,207,246,0.45)]" />
      </div>

      <div className="absolute inset-0 opacity-50">
        <div className="absolute left-[6%] top-[22%] h-3 w-3 rounded-full bg-[#c8e4ff]" />
        <div className="absolute left-[12%] top-[63%] h-5 w-5 rounded-full bg-[#badbfd]" />
        <div className="absolute right-[11%] top-[19%] h-5 w-5 rounded-full bg-[#c6e5ff]" />
        <div className="absolute right-[6%] top-[41%] h-3 w-3 rounded-full bg-[#cbe7ff]" />
        <div className="absolute left-[17%] top-[58%] flex items-center gap-3 text-[#bddcff]">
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

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-6 pb-12 pt-8 lg:px-10">
        <header className="flex items-center justify-between">
          <div className="hidden items-center gap-4 md:flex">
            {navItems.map((item) => (
              <button
                key={item}
                className="flex items-center gap-2 rounded-xl border border-[#c8d9ea] bg-white/82 px-7 py-3 text-[18px] text-[#24384f] shadow-[0_6px_18px_rgba(175,202,228,0.18)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white"
              >
                <span>{item}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="rounded-xl border border-[#9bb7cc] bg-white/72 px-8 py-3 text-[18px] text-[#24384f] shadow-[0_6px_18px_rgba(175,202,228,0.14)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white"
            >
              登录
            </button>
            <button
              onClick={() => navigate('/login')}
              className="rounded-xl border border-[#9bb7cc] bg-[#eef8ff]/85 px-8 py-3 text-[18px] text-[#24384f] shadow-[0_10px_28px_rgba(176,206,231,0.26)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white"
            >
              免费试用
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12 pt-14 text-center md:pt-24">
          <div className="max-w-[920px]">
            <h1 className="text-[46px] font-bold tracking-tight text-[#2f7eb5] drop-shadow-[0_3px_0_rgba(255,255,255,0.9)] md:text-[72px]">
              元躯·MetaSoma
            </h1>
            <p className="mt-6 text-[28px] font-light tracking-[0.06em] text-[#89aeca] md:text-[54px]">
              仿生大模型引领机器人
            </p>

            <div className="mt-12 flex justify-center">
              <button
                onClick={() => navigate('/login')}
                className="group flex items-center gap-5 rounded-full border border-[#8eb8d5] bg-[linear-gradient(180deg,rgba(225,245,255,0.95),rgba(205,236,255,0.75))] px-10 py-3 text-[30px] font-medium text-[#162a3c] shadow-[0_14px_32px_rgba(160,204,236,0.28)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(160,204,236,0.34)] md:px-12 md:py-4 md:text-[32px]"
              >
                <span>立即体验</span>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#8fb5cf] shadow-inner transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-8 w-8" />
                </span>
              </button>
            </div>
          </div>
        </main>

        <section className="relative z-10 mt-auto grid gap-6 md:grid-cols-3">
          {featureCards.map((card) => (
            <div
              key={card.title}
              className="rounded-[28px] border border-white/70 bg-white/82 p-8 text-left shadow-[0_20px_50px_rgba(181,210,236,0.26)] backdrop-blur-md"
            >
              <div className="flex items-start gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#eff8ff,#dcefff)] text-[#6e9dc1] shadow-inner">
                  <card.icon className="h-9 w-9" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-[24px] font-semibold text-[#172b3d] md:text-[28px]">{card.title}</h3>
                  <p className="mt-2 text-[18px] text-[#314a60] md:text-[22px]">{card.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
