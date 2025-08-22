import axios from "axios";
import { useState, useEffect } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { 
  ArrowLeft, 
  Clock, 
  Calendar, 
  Trophy, 
  Skull, 
  Swords, 
   
  BarChart3, 
  Zap, 
  
  Crown,
  TrendingUp,
  Shield,
  Coins,
  Sparkles,
  Heart,
  TowerControl
} from "lucide-react";

// Типы данных для матча
interface Player {
  account_id: number;
  player_slot: number;
  hero_id: number;
  kills: number;
  deaths: number;
  assists: number;
  last_hits: number;
  denies: number;
  gold_per_min: number;
  xp_per_min: number;
  level: number;
  hero_damage: number;
  tower_damage: number;
  hero_healing: number;
  net_worth: number;
  items: number[];
  persona?: string;
  name?: string;
  hero_name?: string;
}

interface Team {
  team_id: number;
  name: string;
  logo_url: string;
}

interface League {
  leagueid: number;
  name: string;
}

interface MatchData {
  match_id: number;
  duration: number;
  start_time: number;
  radiant_win: boolean;
  radiant_score: number;
  dire_score: number;
  leagueid: number;
  game_mode: number;
  lobby_type: number;
  radiant_team: Team;
  dire_team: Team;
  league: League;
  players: Player[];
  barracks_status_radiant: number;
  barracks_status_dire: number;
  tower_status_radiant: number;
  tower_status_dire: number;
  patch: number;
  region: number;
}

export default function MatchPage() {
  const { id } = useParams({ from: "/matches/$id" });
  const [match, setMatch] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMatchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`https://api.opendota.com/api/matches/${id}`);
        setMatch(response.data);
        setLoading(false);
      } catch (err) {
        setError("Не удалось загрузить данные матча");
        setLoading(false);
      }
    };

    fetchMatchData();
  }, [id]);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const formatStartTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getGameMode = (mode: number) => {
    const modes: { [key: number]: string } = {
      1: "Все против всех",
      2: "Ранговый подбор",
      3: "Турнирный",
      4: "Одиночный подбор",
      5: "Рейтинговый",
      12: "Эвент",
      13: "Турнирный",
      14: "Командный подбор",
      15: "Кустарный",
      16: "Схватка",
      18: "Турнирный",
      20: "Турнирный",
      22: "Схватка"
    };
    return modes[mode] || "Неизвестный режим";
  };

  const getRegion = (region: number) => {
    const regions: { [key: number]: string } = {
      1: "США Запад",
      2: "США Восток",
      3: "Европа Запад",
      5: "Сингапур",
      6: "Дубай",
      7: "Австралия",
      8: "Стокгольм",
      9: "Австрия",
      10: "Бразилия",
      11: "Южная Африка",
      12: "Чикаго",
      13: "Чили",
      14: "Перу",
      15: "Индия",
      16: "Япония"
    };
    return regions[region] || "Неизвестный регион";
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-white text-xl">Загрузка данных матча...</div>
        </div>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="text-red-400 text-xl text-center px-4">
          {error || "Данные матча не найдены"}
          <Link 
            to="/matches"
            className="block mt-4 mx-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md text-white transition-colors"
          >
            Вернуться к матчам
          </Link>
        </div>
      </div>
    );
  }

  const radiantPlayers = match.players.filter(p => p.player_slot < 128);
  const direPlayers = match.players.filter(p => p.player_slot >= 128);

  return (
    <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24">
      <div className="container mx-auto px-4">
        {/* Заголовок и кнопка назад */}
        <div className="flex items-center mb-8">
          <Link 
            to="/matches" 
            className="mr-4 p-2 rounded-full bg-neutral-800 hover:bg-blue-600 transition-colors group"
          >
            <ArrowLeft className="text-white group-hover:scale-110 transition-transform" size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">Матч #{match.match_id}</h1>
            <p className="text-gray-400">Детальная статистика игры</p>
          </div>
        </div>

        {/* Основная информация о матче */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-neutral-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Clock size={18} className="text-blue-400 mr-2" />
                <span className="text-gray-400">Длительность</span>
              </div>
              <span className="text-white font-semibold">{formatDuration(match.duration)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Calendar size={18} className="text-blue-400 mr-2" />
                <span className="text-gray-400">Дата</span>
              </div>
              <span className="text-white font-semibold">{formatStartTime(match.start_time)}</span>
            </div>
          </div>

          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-neutral-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Trophy size={18} className="text-amber-400 mr-2" />
                <span className="text-gray-400">Режим игры</span>
              </div>
              <span className="text-white font-semibold">{getGameMode(match.game_mode)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Sparkles size={18} className="text-amber-400 mr-2" />
                <span className="text-gray-400">Регион</span>
              </div>
              <span className="text-white font-semibold">{getRegion(match.region)}</span>
            </div>
          </div>

          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-neutral-700/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Zap size={18} className="text-purple-400 mr-2" />
                <span className="text-gray-400">Патч</span>
              </div>
              <span className="text-white font-semibold">{match.patch}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <BarChart3 size={18} className="text-purple-400 mr-2" />
                <span className="text-gray-400">Лига</span>
              </div>
              <span className="text-white font-semibold">{match.league?.name || "Неизвестно"}</span>
            </div>
          </div>
        </div>

        {/* Результат матча */}
        <div className="relative mb-8">
          <div className="bg-gradient-to-r from-green-900/30 to-red-900/30 rounded-xl p-6 border border-neutral-700/50">
            <div className="flex justify-between items-center">
              <div className="text-center">
                <div className="text-green-400 text-2xl font-bold">{match.radiant_score}</div>
                <div className="text-green-400 font-semibold">Сияющие</div>
                {match.radiant_win && (
                  <div className="flex items-center justify-center mt-2 text-amber-400">
                    <Crown size={16} className="mr-1" />
                    <span>Победа</span>
                  </div>
                )}
              </div>
              
              <div className="text-white text-xl font-bold mx-4">VS</div>
              
              <div className="text-center">
                <div className="text-red-400 text-2xl font-bold">{match.dire_score}</div>
                <div className="text-red-400 font-semibold">Тьма</div>
                {!match.radiant_win && (
                  <div className="flex items-center justify-center mt-2 text-amber-400">
                    <Crown size={16} className="mr-1" />
                    <span>Победа</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Индикатор результата */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-700">
            <div 
              className={`h-full ${match.radiant_win ? 'bg-green-500' : 'bg-red-500'} transition-all duration-1000`}
              style={{ width: match.radiant_win ? '100%' : '0%' }}
            ></div>
          </div>
        </div>

        {/* Состояние построек */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-green-500/20">
            <h3 className="text-green-400 font-semibold mb-4 flex items-center">
              <TowerControl size={18} className="mr-2" />
              Постройки Сияющих
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {/* Визуализация состояния башен и бараков будет здесь */}
              <div className="text-gray-400 text-sm">Башни: {match.tower_status_radiant}</div>
              <div className="text-gray-400 text-sm">Казармы: {match.barracks_status_radiant}</div>
            </div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-red-500/20">
            <h3 className="text-red-400 font-semibold mb-4 flex items-center">
              <TowerControl size={18} className="mr-2" />
              Постройки Тьмы
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="text-gray-400 text-sm">Башни: {match.tower_status_dire}</div>
              <div className="text-gray-400 text-sm">Казармы: {match.barracks_status_dire}</div>
            </div>
          </div>
        </div>

        {/* Игроки - Сияющие */}
        <div className="mb-8">
          <h2 className="text-green-400 text-xl font-semibold mb-4 flex items-center">
            <Shield className="mr-2" size={20} />
            Сияющие
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {radiantPlayers.map((player, index) => (
              <div key={index} className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 border border-green-500/20 hover:border-green-500/40 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="text-white font-semibold truncate">
                    {player.name || `Игрок ${player.account_id}`}
                  </div>
                  <div className="text-gray-400 text-sm">Ур. {player.level}</div>
                </div>
                
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center">
                    <Swords size={14} className="text-green-400 mr-1" />
                    <span className="text-white text-sm">{player.kills}</span>
                  </div>
                  <div className="flex items-center">
                    <Skull size={14} className="text-red-400 mr-1" />
                    <span className="text-white text-sm">{player.deaths}</span>
                  </div>
                  <div className="flex items-center">
                    <Heart size={14} className="text-blue-400 mr-1" />
                    <span className="text-white text-sm">{player.assists}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <div>KDA: {((player.kills + player.assists) / Math.max(1, player.deaths)).toFixed(2)}</div>
                  <div className="flex items-center">
                    <Coins size={12} className="mr-1" />
                    {player.net_worth}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Игроки - Тьма */}
        <div className="mb-8">
          <h2 className="text-red-400 text-xl font-semibold mb-4 flex items-center">
            <Skull className="mr-2" size={20} />
            Тьма
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {direPlayers.map((player, index) => (
              <div key={index} className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 border border-red-500/20 hover:border-red-500/40 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="text-white font-semibold truncate">
                    {player.name || `Игрок ${player.account_id}`}
                  </div>
                  <div className="text-gray-400 text-sm">Ур. {player.level}</div>
                </div>
                
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center">
                    <Swords size={14} className="text-green-400 mr-1" />
                    <span className="text-white text-sm">{player.kills}</span>
                  </div>
                  <div className="flex items-center">
                    <Skull size={14} className="text-red-400 mr-1" />
                    <span className="text-white text-sm">{player.deaths}</span>
                  </div>
                  <div className="flex items-center">
                    <Heart size={14} className="text-blue-400 mr-1" />
                    <span className="text-white text-sm">{player.assists}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <div>KDA: {((player.kills + player.assists) / Math.max(1, player.deaths)).toFixed(2)}</div>
                  <div className="flex items-center">
                    <Coins size={12} className="mr-1" />
                    {player.net_worth}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Дополнительная статистика */}
        <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-5 border border-neutral-700/50">
          <h3 className="text-white text-lg font-semibold mb-4 flex items-center">
            <TrendingUp size={20} className="mr-2" />
            Дополнительная статистика
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-blue-400 text-2xl font-bold">
                {match.players.reduce((max, p) => Math.max(max, p.kills), 0)}
              </div>
              <div className="text-gray-400 text-sm">Наибольшее количество убийств</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 text-2xl font-bold">
                {match.players.reduce((max, p) => Math.max(max, p.assists), 0)}
              </div>
              <div className="text-gray-400 text-sm">Наибольшее количество помощей</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 text-2xl font-bold">
                {match.players.reduce((max, p) => Math.max(max, p.last_hits), 0)}
              </div>
              <div className="text-gray-400 text-sm">Наибольшее количество добиваний</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 text-2xl font-bold">
                {match.players.reduce((max, p) => Math.max(max, p.net_worth), 0).toLocaleString()}
              </div>
              <div className="text-gray-400 text-sm">Наибольшее состояние</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}