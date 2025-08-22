import axios from "axios";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Swords, Skull, Heart, Clock, Calendar, Trophy, TrendingUp, Zap } from "lucide-react";

type Match = {
  match_id: number;
  start_time: number;
  duration: number;
  radiant_win: boolean;
  leagueid: number;
  league_name: string;
  radiant: boolean;
  player_slot: number;
  account_id: number;
  kills: number;
  deaths: number;
  assists: number;
  hero_id?: number;
  hero_name?: string;
  version?: number | null;
  game_mode?: number;
  skill?: number | null;
  average_rank?: number | null;
  party_size?: number | null;
};

type HeroPageProps = {
  id: string;
};

export default function HeroPage({ id }: HeroPageProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heroInfo, setHeroInfo] = useState<any>(null);
  const [selectedMatch, setSelectedMatch] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Загружаем матчи героя
        const matchesResponse = await axios.get(`https://api.opendota.com/api/heroes/${id}/matches`);
        setMatches(matchesResponse.data.slice(0, 20)); // Берем первые 20 матчей
        
        // Загружаем информацию о герое
        const heroesResponse = await axios.get('https://api.opendota.com/api/heroes');
        const hero = heroesResponse.data.find((h: any) => h.id === parseInt(id));
        setHeroInfo(hero);
        
        setLoading(false);
      } catch (err) {
        setError("Не удалось загрузить данные о матчах");
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const formatStartTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const getMatchResult = (radiantWin: boolean, isRadiant: boolean) => {
    return radiantWin === isRadiant ? "Победа" : "Поражение";
  };



  const getResultBgColor = (radiantWin: boolean, isRadiant: boolean) => {
    return radiantWin === isRadiant ? "bg-green-400/10 border-green-400/30" : "bg-red-400/10 border-red-400/30";
  };

  const getKdaRatio = (kills: number, deaths: number, assists: number) => {
    if (deaths === 0) return (kills + assists).toFixed(2);
    return ((kills + assists) / deaths).toFixed(2);
  };

  const getKdaEfficiency = (kills: number, deaths: number, assists: number) => {
    const kda = parseFloat(getKdaRatio(kills, deaths, assists));
    if (kda >= 4) return "text-green-400";
    if (kda >= 2.5) return "text-yellow-400";
    return "text-red-400";
  };

  const shortenLeagueName = (name: string, maxLength: number = 22) => {
    if (!name) return "Публичный матч";
    if (name.length <= maxLength) return name;
    return name.substring(0, maxLength - 3) + '...';
  };

  const toggleMatchDetails = (matchId: number) => {
    if (selectedMatch === matchId) {
      setSelectedMatch(null);
    } else {
      setSelectedMatch(matchId);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-white text-xl">Загрузка матчей...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="text-red-400 text-xl text-center px-4">
          {error}
          <button 
            onClick={() => window.location.reload()} 
            className="block mt-4 mx-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white transition-colors"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  const wins = matches.filter(m => getMatchResult(m.radiant_win, m.radiant) === "Победа").length;
  const losses = matches.filter(m => getMatchResult(m.radiant_win, m.radiant) === "Поражение").length;
  const winRate = ((wins / matches.length) * 100 || 0).toFixed(1);

  return (
    <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24">
      <div className="container mx-auto px-4">
        {/* Заголовок и кнопка назад */}
        <div className="flex items-center mb-8">
          <Link 
            to="/" 
            className="mr-4 p-2 rounded-full bg-neutral-800 hover:bg-blue-600 transition-colors group"
          >
            <ArrowLeft className="text-white group-hover:scale-110 transition-transform" size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">
              {heroInfo ? heroInfo.localized_name : `Герой #${id}`}
            </h1>
            <p className="text-gray-400">История последних матчей</p>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50 hover:border-blue-500/30 transition-all duration-300 hover:scale-[1.02]">
            <div className="text-2xl font-bold text-white">{matches.length}</div>
            <div className="text-gray-400 text-sm flex items-center justify-center">
              <Zap size={14} className="mr-1" />
              Всего матчей
            </div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50 hover:border-green-500/30 transition-all duration-300 hover:scale-[1.02]">
            <div className="text-2xl font-bold text-green-400">{wins}</div>
            <div className="text-gray-400 text-sm flex items-center justify-center">
              <Trophy size={14} className="mr-1" />
              Побед
            </div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50 hover:border-red-500/30 transition-all duration-300 hover:scale-[1.02]">
            <div className="text-2xl font-bold text-red-400">{losses}</div>
            <div className="text-gray-400 text-sm flex items-center justify-center">
              <Skull size={14} className="mr-1" />
              Поражений
            </div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50 hover:border-purple-500/30 transition-all duration-300 hover:scale-[1.02]">
            <div className="text-2xl font-bold text-white">{winRate}%</div>
            <div className="text-gray-400 text-sm flex items-center justify-center">
              <TrendingUp size={14} className="mr-1" />
              Винрейт
            </div>
          </div>
        </div>

        {/* Прогресс бар винрейта */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Победы: {wins}</span>
            <span>Поражения: {losses}</span>
          </div>
          <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-1000 ease-out" 
              style={{ width: `${winRate}%` }}
            ></div>
          </div>
        </div>

        {/* Список матчей */}
        <div className="space-y-4">
          {matches.length > 0 ? (
            matches.map((match) => (
              <div 
                key={match.match_id} 
                className={`rounded-xl p-5 transition-all duration-300 border ${getResultBgColor(match.radiant_win, match.radiant)} cursor-pointer hover:shadow-lg ${selectedMatch === match.match_id ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`}
                onClick={() => toggleMatchDetails(match.match_id)}
              >
                <div className="flex flex-col md:flex-row justify-between">
                  {/* Левая часть - основная информация */}
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-gray-400 font-mono text-sm bg-neutral-900/50 px-2 py-1 rounded">
                        #{match.match_id.toString().slice(-8)}
                      </div>
                      <div className={`px-3 py-1 rounded-full ${getMatchResult(match.radiant_win, match.radiant) === "Победа" ? 'bg-green-400/20 text-green-400' : 'bg-red-400/20 text-red-400'} font-semibold text-sm`}>
                        {getMatchResult(match.radiant_win, match.radiant)}
                      </div>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <div className="flex items-center mr-6">
                        <Swords size={16} className="text-green-400 mr-1" />
                        <span className="text-white font-medium mr-2">{match.kills}</span>
                        <Skull size={16} className="text-red-400 mr-1" />
                        <span className="text-white font-medium mr-2">{match.deaths}</span>
                        <Heart size={16} className="text-blue-400 mr-1" />
                        <span className="text-white font-medium">{match.assists}</span>
                      </div>
                      
                      <div className={`text-lg font-bold ${getKdaEfficiency(match.kills, match.deaths, match.assists)}`}>
                        {getKdaRatio(match.kills, match.deaths, match.assists)} KDA
                      </div>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-400">
                      <div className="flex items-center mr-4">
                        <Clock size={14} className="mr-1" />
                        <span>{formatDuration(match.duration)}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar size={14} className="mr-1" />
                        <span>{formatStartTime(match.start_time)}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Правая часть - лига и дополнительная информация */}
                  <div className="mt-4 md:mt-0 md:text-right">
                    <div className="text-sm text-gray-400 mb-2">
                      {match.league_name ? shortenLeagueName(match.league_name) : "Публичный матч"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {match.skill ? `Уровень навыка: ${match.skill}` : "Неизвестный уровень"}
                    </div>
                  </div>
                </div>
                
                {/* Дополнительная информация о матче (раскрывается по клику) */}
                {selectedMatch === match.match_id && (
                  <div className="mt-4 pt-4 border-t border-neutral-700/50 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400 mb-1">Режим игры</div>
                        <div className="text-white">{match.game_mode || "Неизвестно"}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Средний ранг</div>
                        <div className="text-white">{match.average_rank || "Неизвестно"}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Размер группы</div>
                        <div className="text-white">{match.party_size || "1"}</div>
                      </div>
                      <div>
                        <div className="text-gray-400 mb-1">Сторона</div>
                        <div className="text-white">{match.radiant ? "Сияющие" : "Тьма"}</div>
                      </div>
                    </div>
                   
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-400 bg-neutral-800/50 rounded-xl border border-neutral-700/50">
              Нет данных о матчах для этого героя
            </div>
          )}
        </div>
      </div>
      

      <style 
      //@ts-ignore
      jsx>{`
      
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}