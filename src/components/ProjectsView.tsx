import { ExternalLink, LayoutGrid, Plus } from 'lucide-react';

export function ProjectsView() {
  return (
    <div className="flex-1 h-full bg-white text-[#171717] flex flex-col pt-14 px-8 overflow-y-auto custom-scrollbar-light">
      <div className="max-w-[1000px] mx-auto w-full py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold mb-2">项目</h1>
            <p className="text-[#676767]">管理你的项目、知识库和自定义指令。</p>
          </div>
          <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl font-medium hover:opacity-90 transition-all active:scale-95 shadow-sm">
            <Plus className="w-4 h-4" />
            <span>创建项目</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: '个人写作助手', desc: '用于博客、文章和社媒文案的撰写', date: '2026-05-01' },
            { name: '代码审查专家', desc: '专注 React 与 TypeScript 代码审查', date: '2026-04-28' },
            { name: '旅行规划师', desc: '帮助整理出行目的地、路线和预算', date: '2026-05-05' },
          ].map((project, i) => (
            <button
              key={i}
              className="p-5 bg-white border border-black/5 rounded-2xl text-left hover:bg-[#f9f9f9] transition-all group active:scale-[0.98] shadow-sm"
            >
              <div className="w-10 h-10 bg-[#f4f4f4] rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#e5e5e5] transition-all">
                <LayoutGrid className="w-5 h-5 text-[#171717]" />
              </div>
              <h3 className="text-lg font-semibold mb-1 flex items-center justify-between text-[#171717]">
                {project.name}
                <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#676767]" />
              </h3>
              <p className="text-[14px] text-[#676767] mb-4 line-clamp-2">{project.desc}</p>
              <div className="text-[12px] text-[#a3a3a3]">最近使用: {project.date}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
