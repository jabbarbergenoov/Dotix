import { useEffect, useState } from "react";
import Tab from "@/components/tab/Tab";
import axios from "axios";
import { 
  Search, 
  Filter, 
  Crown, 
  Globe, 
  Users, 
  Trophy, 
  ChevronDown, 
  ChevronUp,
  Shield,
  Sparkles,
  Calendar,
  UserCheck
} from "lucide-react";

interface Player {
  account_id: number;
  steamid: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  profileurl: string;
  personaname: string;
  last_login: string;
  full_history_time: string;
  cheese: number;
  fh_unavailable: boolean;
  loccountrycode: string;
  name: string;
  country_code: string;
  fantasy_role: number;
  team_id: number;
  team_name: string;
  team_tag: string;
  is_locked: boolean;
  is_pro: boolean;
  locked_until: number;
}

// Функция для получения роли игрока
const getFantasyRole = (role: number) => {
  const roles = {
    1: "Керри",
    2: "Мидер",
    3: "Хардлейнер",
    4: "Саппорт"
  };
  return roles[role as keyof typeof roles] || "Неизвестно";
};

// Функция для получения флага страны по коду
const getCountryFlag = (countryCode: string) => {
  if (!countryCode) return "🌐";
  return countryCode.toUpperCase().replace(/./g, char => 
    String.fromCodePoint(127397 + char.charCodeAt(0))
  );
};

// Функция для форматирования даты
const formatDate = (dateString: string) => {
  if (!dateString) return "Неизвестно";
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

export default function Players() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [roleFilter, setRoleFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get<Player[]>("https://api.opendota.com/api/proPlayers");
        
        // Проверяем, что данные получены и это массив
        if (response.data && Array.isArray(response.data)) {
          const sortedPlayers = response.data
            .filter(player => player && player.personaname) // Фильтруем некорректные данные
            .sort((a, b) => a.personaname.localeCompare(b.personaname));
          
          setPlayers(sortedPlayers);
          setFilteredPlayers(sortedPlayers);
        } else {
          throw new Error("Некорректный формат данных от API");
        }
      } catch (err) {
        console.error("Ошибка при получении игроков:", err);
        setError("Не удалось загрузить данные игроков. Попробуйте позже.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlayers();
  }, []);

  useEffect(() => {
    let result = [...players];
    
    // Поиск по имени или команде
    if (searchTerm) {
      result = result.filter(player => 
        player.personaname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (player.team_name && player.team_name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Фильтр по роли
    if (roleFilter !== "all") {
      result = result.filter(player => player.fantasy_role === parseInt(roleFilter));
    }
    
    // Фильтр по команде
    if (teamFilter !== "all") {
      result = result.filter(player => player.team_id === parseInt(teamFilter));
    }
    
    // Сортировка
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "name":
          aValue = a.personaname;
          bValue = b.personaname;
          break;
        case "team":
          aValue = a.team_name || "";
          bValue = b.team_name || "";
          break;
        case "role":
          aValue = a.fantasy_role;
          bValue = b.fantasy_role;
          break;
        case "cheese":
          aValue = a.cheese;
          bValue = b.cheese;
          break;
        default:
          aValue = a.personaname;
          bValue = b.personaname;
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortAsc ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      } else {
        return sortAsc ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
      }
    });
    
    setFilteredPlayers(result);
  }, [players, searchTerm, sortBy, sortAsc, roleFilter, teamFilter]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(column);
      setSortAsc(true);
    }
  };

  const getUniqueTeams = () => {
    const teams = players
      .filter(player => player.team_name && player.team_id)
      .map(player => ({ id: player.team_id, name: player.team_name }));
    
    return [...new Map(teams.map(item => [item.id, item])).values()];
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <div className="text-white text-xl">Загрузка игроков...</div>
        </div>
        <Tab />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 rounded-lg text-white hover:bg-blue-600 transition-colors"
          >
            Попробовать снова
          </button>
        </div>
        <Tab />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 min-h-screen pt-20 pb-24">
      <div className="container mx-auto px-4">
        {/* Заголовок */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center">
              <Users className="mr-3 text-blue-400" size={32} />
              Профессиональные игроки
            </h1>
            <p className="text-gray-400 mt-2">Топ игроков Dota 2 со всего мира</p>
          </div>
          <div className="flex items-center mt-4 md:mt-0">
            <div className="text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full text-sm flex items-center">
              <Trophy className="mr-1" size={14} />
              {players.length} игроков
            </div>
          </div>
        </div>

        {/* Поиск и фильтры */}
        <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 border border-neutral-700/50 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Поиск по имени или команде..."
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-700/50 border border-neutral-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-700/50 border border-neutral-600/50 rounded-lg text-white hover:bg-neutral-600/50 transition-colors"
            >
              <Filter size={18} />
              Фильтры
              {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>

          {/* Расширенные фильтры */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-neutral-700/30 animate-fadeIn">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Роль</label>
                <select
                  className="w-full px-3 py-2 bg-neutral-700/50 border border-neutral-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">Все роли</option>
                  <option value="1">Керри</option>
                  <option value="2">Мидер</option>
                  <option value="3">Хардлейнер</option>
                  <option value="4">Саппорт</option>
                </select>
              </div>
              
              <div>
                <label className="block text-gray-400 text-sm mb-2">Команда</label>
                <select
                  className="w-full px-3 py-2 bg-neutral-700/50 border border-neutral-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30"
                  value={teamFilter}
                  onChange={(e) => setTeamFilter(e.target.value)}
                >
                  <option value="all">Все команды</option>
                  {getUniqueTeams().map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setRoleFilter("all");
                    setTeamFilter("all");
                    setSearchTerm("");
                  }}
                  className="w-full px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  Сбросить фильтры
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50">
            <div className="text-2xl font-bold text-blue-400">
              {players.filter(p => p.fantasy_role === 1).length}
            </div>
            <div className="text-gray-400 text-sm">Керри</div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50">
            <div className="text-2xl font-bold text-purple-400">
              {players.filter(p => p.fantasy_role === 2).length}
            </div>
            <div className="text-gray-400 text-sm">Мидеры</div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50">
            <div className="text-2xl font-bold text-red-400">
              {players.filter(p => p.fantasy_role === 3).length}
            </div>
            <div className="text-gray-400 text-sm">Хардлейнеры</div>
          </div>
          
          <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl p-4 text-center border border-neutral-700/50">
            <div className="text-2xl font-bold text-green-400">
              {players.filter(p => p.fantasy_role === 4).length}
            </div>
            <div className="text-gray-400 text-sm">Саппорты</div>
          </div>
        </div>

        {/* Таблица игроков */}
        <div className="bg-neutral-800/50 backdrop-blur-sm rounded-xl border border-neutral-700/50 overflow-hidden">
          {/* Заголовки таблицы */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-neutral-700/30 text-gray-400 text-sm font-medium">
            <div className="col-span-4 md:col-span-5 flex items-center cursor-pointer" onClick={() => handleSort("name")}>
              Игрок
              {sortBy === "name" && (
                <span className="ml-1">{sortAsc ? "↑" : "↓"}</span>
              )}
            </div>
            <div className="hidden md:flex md:col-span-2 items-center cursor-pointer" onClick={() => handleSort("role")}>
              Роль
              {sortBy === "role" && (
                <span className="ml-1">{sortAsc ? "↑" : "↓"}</span>
              )}
            </div>
            <div className="col-span-4 md:col-span-3 flex items-center cursor-pointer" onClick={() => handleSort("team")}>
              Команда
              {sortBy === "team" && (
                <span className="ml-1">{sortAsc ? "↑" : "↓"}</span>
              )}
            </div>
            <div className="col-span-4 md:col-span-2 flex items-center justify-end cursor-pointer" onClick={() => handleSort("cheese")}>
              Сыр
              {sortBy === "cheese" && (
                <span className="ml-1">{sortAsc ? "↑" : "↓"}</span>
              )}
            </div>
          </div>

          {/* Список игроков */}
          <div className="divide-y divide-neutral-700/30">
            {filteredPlayers.map((player) => (
              <div key={player.account_id} className="p-4 hover:bg-neutral-700/30 transition-colors">
                <div className="grid grid-cols-12 gap-4 items-center">
                  {/* Аватар и имя */}
                  <div className="col-span-4 md:col-span-5 flex items-center">
                    <div className="relative">
                      <img 
                        src={player.avatarfull || player.avatarmedium || player.avatar} 
                        alt={player.personaname} 
                        className="w-12 h-12 rounded-full border-2 border-neutral-600"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/48';
                        }}
                      />
                      {player.is_pro && (
                        <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5">
                          <Crown size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                    <div className="ml-3">
                      <div className="text-white font-medium truncate">{player.personaname || "Unknown"}</div>
                      <div className="text-gray-400 text-sm flex items-center">
                        <Globe size={12} className="mr-1" />
                        {player.loccountrycode ? getCountryFlag(player.loccountrycode) : "🌐"}
                        {player.loccountrycode && (
                          <span className="ml-1">{player.loccountrycode}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Роль */}
                  <div className="hidden md:flex md:col-span-2">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      player.fantasy_role === 1 ? "bg-blue-500/20 text-blue-400" :
                      player.fantasy_role === 2 ? "bg-purple-500/20 text-purple-400" :
                      player.fantasy_role === 3 ? "bg-red-500/20 text-red-400" :
                      "bg-green-500/20 text-green-400"
                    }`}>
                      {getFantasyRole(player.fantasy_role)}
                    </div>
                  </div>

                  {/* Команда */}
                  <div className="col-span-4 md:col-span-3">
                    {player.team_name ? (
                      <div className="flex items-center">
                        <Shield size={14} className="text-amber-400 mr-2" />
                        <span className="text-white truncate">{player.team_name}</span>
                        {player.team_tag && (
                          <span className="ml-2 text-gray-400 text-sm">[{player.team_tag}]</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400">Без команды</span>
                    )}
                  </div>

                  {/* Сыр и статус */}
                  <div className="col-span-4 md:col-span-2 flex items-center justify-end">
                    <div className="flex items-center">
                      {player.cheese > 0 && (
                        <div className="flex items-center mr-3" title="Количество сыра">
                          <img src="https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/icons/cheese.svg" alt="Cheese" className="w-4 h-4 mr-1" />
                          <span className="text-amber-400 text-sm">{player.cheese}</span>
                        </div>
                      )}
                      
                      {player.is_locked ? (
                        <div className="text-red-400 text-sm flex items-center" title="Заблокирован">
                          <UserCheck size={14} className="mr-1" />
                          Заблокирован
                        </div>
                      ) : (
                        <div className="text-green-400 text-sm flex items-center" title="Активен">
                          <Sparkles size={14} className="mr-1" />
                          Активен
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Мобильная версия - дополнительная информация */}
                <div className="md:hidden mt-3 pt-3 border-t border-neutral-700/30">
                  <div className="flex items-center justify-between">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      player.fantasy_role === 1 ? "bg-blue-500/20 text-blue-400" :
                      player.fantasy_role === 2 ? "bg-purple-500/20 text-purple-400" :
                      player.fantasy_role === 3 ? "bg-red-500/20 text-red-400" :
                      "bg-green-500/20 text-green-400"
                    }`}>
                      {getFantasyRole(player.fantasy_role)}
                    </div>
                    
                    <div className="text-gray-400 text-xs flex items-center">
                      <Calendar size={12} className="mr-1" />
                      {formatDate(player.last_login)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Пагинация или сообщение о результате */}
          {filteredPlayers.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p>Не найдено игроков по вашему запросу</p>
            </div>
          ) : (
            <div className="p-4 border-t border-neutral-700/30 text-center text-gray-400 text-sm">
              Показано {Math.min(filteredPlayers.length, 50)} из {filteredPlayers.length} игроков
            </div>
          )}
        </div>
      </div>
      
      <Tab />
      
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