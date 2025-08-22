import { useState, useEffect } from 'react'
import axios from 'axios'
import Tab from '@/components/tab/Tab'
import { Link } from '@tanstack/react-router'

type Match = {
  match_id: string
  league_name: string
  radiant_name: string
  radiant_score: number
  dire_name: string
  dire_score: number
  radiant_win: boolean
  duration: number
  start_time: number
}

type Matches = Match[]

export default function Matches() {
  const [matches, setMatches] = useState<Matches>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'pro' | 'public'>('pro')

  useEffect(() => {
    fetchMatches(activeTab)
  }, [activeTab])

  const fetchMatches = async (type: 'pro' | 'public') => {
    setLoading(true)
    setError(null)
    
    try {
      const endpoint = type === 'pro' 
        ? 'https://api.opendota.com/api/proMatches' 
        : 'https://api.opendota.com/api/publicMatches'
      
      const response = await axios.get(endpoint)
      setMatches(response.data.slice(0, 10))
    } catch (err) {
      setError('Не удалось загрузить данные о матчах')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`
  }

  const formatStartTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
   
    <>
     <div className='bg-gradient-to-br from-gray-900 to-black min-h-screen py-8 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-7xl mx-auto'>
        <div className='text-center mb-10'>
          <h1 className='text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 py-4'>
            Матчи Dota 2
          </h1>
          <p className='text-gray-400 text-lg max-w-2xl mx-auto'>
            Следите за последними профессиональными и публичными матчами Dota 2. Статистика, результаты и детали игр.
          </p>
        </div>

        {/* Табы для переключения между pro и public матчами */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-800 rounded-lg p-1 flex">
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'pro'
                  ? 'bg-purple-700 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('pro')}
            >
              Про матчи
            </button>
            <button
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'public'
                  ? 'bg-purple-700 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
              onClick={() => setActiveTab('public')}
            >
              Публичные матчи
            </button>
          </div>
        </div>

        <div className='mt-8'>
          {loading ? (
            <div className='flex justify-center items-center h-64'>
              <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600'></div>
            </div>
          ) : error ? (
            <div className='bg-red-900/50 border border-red-700 rounded-lg p-4 text-center text-red-200'>
              {error}
            </div>
          ) : matches.length === 0 ? (
            <div className='bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center'>
              <p className='text-gray-400 text-lg'>Матчи не найдены</p>
            </div>
          ) : (
            <div className='grid gap-6'>
              {matches.map((match) => (
                <div
                  key={match.match_id}
                  className={`bg-gray-800/50 backdrop-blur-sm rounded-xl overflow-hidden border ${
                    match.radiant_win ? 'border-green-500/30' : 'border-red-500/30'
                  } transition-all hover:scale-[1.02] hover:shadow-lg`}
                >
                  <div className='p-5 border-b border-gray-700'>
                    <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3'>
                      <div className='flex items-center'>
                        <span className='text-xs font-semibold px-2 py-1 rounded bg-gray-700 text-gray-300'>
                          {match.league_name || (activeTab === 'public' ? 'Публичный матч' : 'Без лиги')}
                        </span>
                      </div>
                      <span className='text-gray-400 text-sm'>{formatStartTime(match.start_time)}</span>
                    </div>
                  </div>

                  <div className='p-5'>
                    <div className='flex flex-col md:flex-row justify-between items-center gap-6'>
                      {/* Команда Radiant */}
                      <div className='flex-1 flex flex-col items-center text-center'>
                        <div className='text-lg font-semibold text-green-400 mb-2'>{match.radiant_name || 'Radiant'}</div>
                        <div className='text-3xl font-bold text-white'>{match.radiant_score}</div>
                      </div>

                      {/* Центральная информация */}
                      <div className='flex flex-col items-center'>
                        <div className='text-2xl font-bold text-white'>{formatDuration(match.duration)}</div>
                        <div className='text-sm text-gray-400 mt-1'>длительность</div>
                        <div className={`text-lg font-bold mt-3 px-4 py-1 rounded-full ${match.radiant_win ? 'bg-green-900/40 text-green-300' : 'bg-red-900/40 text-red-300'}`}>
                          {match.radiant_win ? 'Победа Radiant' : 'Победа Dire'}
                        </div>
                      </div>

                      {/* Команда Dire */}
                      <div className='flex-1 flex flex-col items-center text-center'>
                        <div className='text-lg font-semibold text-red-400 mb-2'>{match.dire_name || 'Dire'}</div>
                        <div className='text-3xl font-bold text-white'>{match.dire_score}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-900/50 p-4 flex justify-between items-center">
  <span className="text-sm text-gray-400">
    ID матча: {match.match_id}
  </span>

  <Link
  //@ts-ignore
    to={`/matches/${match.match_id}`}
    className="text-sm bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition-colors"
  >
    Детали матча
  </Link>
</div>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
    </div>
    <Tab/>
    </>
  )
}