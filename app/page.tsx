'use client';

import { useState, useEffect } from 'react';
import { Plus, Coffee } from 'lucide-react';
import { supabase, type CoffeeBean } from '@/lib/supabase';
import BottomSheet from '@/components/BottomSheet';
import { parseBeanInfo } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [beans, setBeans] = useState<CoffeeBean[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchBeans();
  }, []);

  const fetchBeans = async () => {
    try {
      const { data, error } = await supabase
        .from('coffee_beans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBeans(data || []);
    } catch (error) {
      console.error('Error fetching beans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPrompt = () => {
    const prompt = `请帮我整理以下咖啡豆信息，按照以下格式输出：

名称: 
品牌: 
产地: 
处理法: 
烘焙度: 
日期: 
风味: 
笔记: `;
    navigator.clipboard.writeText(prompt);
    alert('提示词已复制到剪贴板！');
  };

  const handleOpenYuanbao = () => {
    window.open('https://yuanbao.tencent.com/chat/', '_blank');
  };

  const handleStartParsing = () => {
    if (!textInput.trim()) {
      alert('请先输入或粘贴文本');
      return;
    }

    const parsedData = parseBeanInfo(textInput);
    
    // Navigate to add page with parsed data
    const params = new URLSearchParams();
    Object.entries(parsedData).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    
    router.push(`/add?${params.toString()}`);
    setIsSheetOpen(false);
    setTextInput('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 bg-white/90 backdrop-blur-sm sticky top-0 z-10 border-b border-zinc-100">
        <h1 className="text-lg font-semibold tracking-tight text-zinc-900">我的咖啡豆</h1>
        <Coffee className="w-5 h-5 text-zinc-400" />
      </header>

      {/* List */}
      <main className="flex-1 overflow-y-auto pt-2 pr-2 pb-24 pl-2">
        {loading ? (
          <div className="text-center py-8 text-zinc-500 text-sm">加载中...</div>
        ) : beans.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            <p className="text-sm">还没有咖啡豆</p>
            <p className="text-xs mt-2 text-zinc-400">点击右下角按钮添加</p>
          </div>
        ) : (
          <div className="space-y-2">
            {beans.map((bean) => {
              const flavorTags = bean.flavor_tags ? bean.flavor_tags.split(/,|，/).map(t => t.trim()) : [];
              return (
                <div
                  key={bean.id}
                  onClick={() => router.push(`/bean/${bean.id}`)}
                  className="mx-3 mb-3 p-3 bg-white rounded-xl border border-zinc-100 flex items-start gap-4 hover:border-zinc-300 transition-colors shadow-sm cursor-pointer"
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="font-semibold text-zinc-900 truncate tracking-tight text-[15px]">
                      {bean.name}
                    </div>
                    {bean.roaster && (
                      <div className="text-xs text-zinc-500 font-medium">{bean.roaster}</div>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      {bean.roast_date && (
                        <>
                          <span className="text-[10px] text-zinc-400 font-mono bg-zinc-50 px-1 rounded">
                            {bean.roast_date}
                          </span>
                          {bean.roast_level && (
                            <>
                              <div className="h-3 w-[1px] bg-zinc-200"></div>
                              <span className="text-[10px] text-zinc-400">{bean.roast_level}</span>
                            </>
                          )}
                        </>
                      )}
                    </div>
                    {flavorTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {flavorTags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 bg-zinc-100 text-[10px] text-zinc-600 rounded text-center"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {bean.image_url ? (
                    <div className="w-20 h-20 flex-shrink-0 bg-zinc-100 rounded-lg overflow-hidden border border-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={bean.image_url}
                        alt={bean.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 flex-shrink-0 bg-zinc-100 rounded-lg flex items-center justify-center border border-zinc-100">
                      <Coffee className="w-6 h-6 text-zinc-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsSheetOpen(true)}
        className="absolute bottom-6 right-6 w-12 h-12 bg-zinc-900 hover:bg-zinc-800 text-white rounded-full flex items-center justify-center shadow-lg transition-colors active:scale-95 z-20"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Bottom Sheet */}
      <BottomSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)}>
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-zinc-900 mb-4 tracking-tight">添加新咖啡豆</h2>
          
          <div className="relative">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="粘贴 AI 生成的文本..."
              className="w-full h-40 bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 resize-none"
            />
            <div className="absolute bottom-3 right-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-300">
                <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4m2-2h-4"></path>
                <circle cx="4" cy="20" r="2"></circle>
              </svg>
            </div>
          </div>

          <div className="flex gap-3 h-11">
            <button
              onClick={handleCopyPrompt}
              className="flex-[0.3] h-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 font-medium text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect>
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
              </svg>
              提示词
            </button>
            
            <button
              onClick={handleStartParsing}
              className="flex-[0.7] h-full bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.64 3.64l-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72M14 7l3 3M5 6v4m14 4v4M10 2v2M7 8H3m18 8h-4M11 3H9"></path>
              </svg>
              自动填充并创建
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
