import { Link } from "@tanstack/react-router";
import axios from "axios";
import { useState, useEffect } from "react";

type Hero = {
  id: string;
  name: string;
  localized_name: string;
  primary_attr: string;
  attack_type: string;
  roles: string[];
};

type Heroes = Hero[];

export default function Heroes() {
  const [heroes, setHeroes] = useState<Heroes>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchHeroes = async () => {
      try {
        const response = await axios.get('https://api.opendota.com/api/heroes');
        setHeroes(response.data);
        setLoading(false);
      } catch (err) {
        setError("Не удалось загрузить героев");
        setLoading(false);
        console.error(err);
      }
    };

    fetchHeroes();
  }, []);

  // Функция для получения URL изображения героя
  const getHeroImage = (heroName: string) => {
    const heroShortName = heroName.replace('npc_dota_hero_', '');
    return `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${heroShortName}.png`;
  };

  // Функция для получения цвета в зависимости от основного атрибута
  const getAttributeColor = (attr: string) => {
    switch (attr) {
      case "agi": return "text-green-400";
      case "str": return "text-red-400";
      case "int": return "text-blue-400";
      default: return "text-gray-400";
    }
  };

  // Функция для получения цвета фона в зависимости от основного атрибута
  const getAttributeBgColor = (attr: string) => {
    switch (attr) {
      case "agi": return "from-green-900/70 to-green-800/50 border-green-600/30";
      case "str": return "from-red-900/70 to-red-800/50 border-red-600/30";
      case "int": return "from-blue-900/70 to-blue-800/50 border-blue-600/30";
      default: return "from-gray-900/70 to-gray-800/50 border-gray-600/30";
    }
  };



  // Функция для получения полного названия атрибута
  const getAttributeName = (attr: string) => {
    switch (attr) {
      case "agi": return "Ловкость";
      case "str": return "Сила";
      case "int": return "Интеллект";
      default: return "Неизвестно";
    }
  };

  // Функция для получения русскоязычного названия типа атаки
  const getAttackType = (type: string) => {
    switch (type) {
      case "Melee": return "Ближний бой";
      case "Ranged": return "Дальний бой";
      default: return type;
    }
  };

  const filteredHeroes = heroes.filter(hero => {
    const matchesFilter = filter === "all" || hero.primary_attr === filter;
    const matchesSearch = hero.localized_name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-900 to-black min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mb-4"></div>
          <div className="text-white text-xl">Загрузка героев...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-900 to-black min-h-screen flex items-center justify-center">
        <div className="bg-red-900/50 border border-red-700 rounded-xl p-6 text-center max-w-md">
          <div className="text-red-200 text-xl mb-2">Ошибка</div>
          <div className="text-red-400">{error}</div>
          <button 
            className="mt-4 px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white transition-colors"
            onClick={() => window.location.reload()}
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-600 py-4">
            Герои Dota 2
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Исследуйте всех героев Dota 2. Фильтруйте по атрибутам, ролям и находите идеального героя для вашей стратегии.
          </p>
        </div>

        {/* Фильтры и поиск */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 mb-10 border border-gray-700/50">
          <div className="flex flex-col lg:flex-row gap-6 justify-between items-center">
            <div className="w-full lg:w-1/2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Поиск героев..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-700/80 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 border border-gray-600/50 transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-3">
              <button
                className={`px-4 py-2 rounded-lg transition-all ${filter === "all" ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
                onClick={() => setFilter("all")}
              >
                Все герои
              </button>
              <button
                className={`px-4 py-2 rounded-lg transition-all ${filter === "str" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
                onClick={() => setFilter("str")}
              >
                Сила
              </button>
              <button
                className={`px-4 py-2 rounded-lg transition-all ${filter === "agi" ? "bg-green-600 text-white shadow-lg shadow-green-600/30" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
                onClick={() => setFilter("agi")}
              >
                Ловкость
              </button>
              <button
                className={`px-4 py-2 rounded-lg transition-all ${filter === "int" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
                onClick={() => setFilter("int")}
              >
                Интеллект
              </button>
            </div>
          </div>

          {/* Статистика */}
          <div className="flex flex-wrap justify-center gap-6 mt-6 pt-6 border-t border-gray-700/50">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{heroes.length}</div>
              <div className="text-gray-400 text-sm">Всего героев</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">{heroes.filter(h => h.primary_attr === "str").length}</div>
              <div className="text-gray-400 text-sm">Сила</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{heroes.filter(h => h.primary_attr === "agi").length}</div>
              <div className="text-gray-400 text-sm">Ловкость</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{heroes.filter(h => h.primary_attr === "int").length}</div>
              <div className="text-gray-400 text-sm">Интеллект</div>
            </div>
          </div>
        </div>
        
        {/* Сетка героев */}
        {filteredHeroes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredHeroes.map(hero => (
              <Link 
                to="/hero/$id" 
                key={hero.id} 
                params={{ id: hero.id }} 
                className="no-underline text-inherit block transition-transform hover:scale-105 hover:z-10"
              >
                <div className={`h-full bg-gradient-to-b ${getAttributeBgColor(hero.primary_attr)} rounded-xl overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300`}>
                  <div className="relative">
                    <img 
                      src={getHeroImage(hero.name)} 
                      alt={hero.localized_name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://via.placeholder.com/256x144/1F2937/9CA3AF?text=Hero+Image';
                      }}
                    />
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className={`text-sm font-bold ${getAttributeColor(hero.primary_attr)}`}>
                        {getAttributeName(hero.primary_attr)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <h2 className="text-xl font-bold text-white mb-2 truncate">{hero.localized_name}</h2>
                    <p className="text-gray-400 mb-3 text-sm">{getAttackType(hero.attack_type)}</p>
                    
                    <div className="mb-4">
                      <div className="text-xs text-gray-400 mb-2 uppercase tracking-wide">Роли:</div>
                      <div className="flex flex-wrap gap-1">
                        {hero.roles.slice(0, 3).map((role, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-700/60 text-gray-300 text-xs rounded-md">
                            {role}
                          </span>
                        ))}
                        {hero.roles.length > 3 && (
                          <span className="px-2 py-1 bg-gray-700/60 text-gray-300 text-xs rounded-md">
                            +{hero.roles.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs text-gray-500 mt-4 pt-3 border-t border-gray-700/50">
                      <span>ID: {hero.id}</span>
                      <span>{hero.name.replace('npc_dota_hero_', '')}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-800/30 rounded-xl border border-gray-700/50">
            <div className="text-gray-400 text-xl mb-2">Герои не найдены</div>
            <p className="text-gray-500 max-w-md mx-auto">Попробуйте изменить параметры поиска или выбрать другой атрибут для фильтрации</p>
          </div>
        )}
      </div>
    </div>
  );
}