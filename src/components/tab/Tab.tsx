import { Link, useLocation } from '@tanstack/react-router';
import { CalendarDays, HandPlatter, Panda,    Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Tab() {
  const location = useLocation();
  const currentPath = location.pathname;
  const [activeTab, setActiveTab] = useState(currentPath);
  
  // Синхронизируем активную вкладку при изменении пути
  useEffect(() => {
    setActiveTab(currentPath);
  }, [currentPath]);
  
  const tabs = [
    {
      path: '/',
      name: 'Герои',
      icon: Panda,
      activeColor: 'text-amber-400',
      bgColor: 'bg-amber-500/20',
      borderColor: 'border-amber-400/40',
      glowColor: 'shadow-amber-400/20'
    },
    {
      path: '/matches',
      name: 'Матчи',
      icon: CalendarDays,
      activeColor: 'text-emerald-400',
      bgColor: 'bg-emerald-500/20',
      borderColor: 'border-emerald-400/40',
      glowColor: 'shadow-emerald-400/20'
    },
    {
      path: '/players',
      name: 'Игроки',
      icon: HandPlatter,
      activeColor: 'text-cyan-400',
      bgColor: 'bg-cyan-500/20',
      borderColor: 'border-cyan-400/40',
      glowColor: 'shadow-cyan-400/20'
    }
  ];

  return (
    <div className='fixed z-30 bottom-4 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md'>
      {/* Фон с эффектом стекла */}
      <div className='bg-neutral-900/80 backdrop-blur-xl rounded-2xl border border-neutral-700/50 shadow-2xl shadow-black/50'>
        <ul className='flex justify-around p-1.5'>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.path;
            
            return (
              <Link 
                key={tab.path} 
                to={tab.path}
                className="flex-1"
                onClick={() => setActiveTab(tab.path)}
              >
                <li 
                  className={`
                    relative flex flex-col items-center justify-center p-2 mx-1 rounded-xl 
                    transition-all duration-300 cursor-pointer group
                    ${isActive 
                      ? `${tab.bgColor} ${tab.activeColor} border ${tab.borderColor} ${tab.glowColor} shadow-lg` 
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/60'
                    }
                  `}
                >
                  {/* Активный индикатор */}
                  {isActive && (
                    <>
                      <div className={`absolute -top-2 w-1 h-1 rounded-full ${tab.bgColor}`}></div>
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/5 to-transparent"></div>
                    </>
                  )}
                  
                  {/* Эффект пульсации для активной вкладки */}
                  {isActive && (
                    <span className="absolute flex w-8 h-8">
                      <span className={`absolute inline-flex w-full h-full rounded-full ${tab.bgColor} opacity-75 animate-ping`}></span>
                    </span>
                  )}
                  
                  {/* Иконка */}
                  <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
                    <Icon 
                      size={20} 
                      className={isActive ? 'drop-shadow-sm' : 'group-hover:drop-shadow-sm'} 
                      strokeWidth={isActive ? 2 : 1.5}
                    />
                  </div>
                  
                  {/* Текст */}
                  <span className='text-xs relative z-10 mt-1 font-medium transition-all duration-300'>
                    {tab.name}
                  </span>
                  
                  {/* Подсветка при наведении */}
                  {!isActive && (
                    <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-b from-white/5 to-transparent"></div>
                  )}
                </li>
              </Link>
            );
          })}
        </ul>
      </div>
      
      {/* Декоративные элементы */}
      <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 pointer-events-none">
        <div className="flex opacity-40">
          <Sparkles size={14} className="text-amber-400 mx-0.5 animate-pulse" style={{ animationDelay: '0.1s' }} />
          <Sparkles size={14} className="text-emerald-400 mx-0.5 animate-pulse" style={{ animationDelay: '0.3s' }} />
          <Sparkles size={14} className="text-cyan-400 mx-0.5 animate-pulse" style={{ animationDelay: '0.5s' }} />
        </div>
      </div>
    </div>
  );
}