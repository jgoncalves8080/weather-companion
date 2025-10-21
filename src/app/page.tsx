'use client';

import { useNotifications, useWeather } from '@/application/hooks/useWeather';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn, formatTemperature, getWeatherGradient } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Cloud, CloudRain, MapPin, RefreshCw, Search, Settings, Snowflake, Sun } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const { state, searchWeather, getCurrentLocation, refreshWeather } = useWeather();
  const { isEnabled: notificationsEnabled, toggleNotifications } = useNotifications();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      await searchWeather(searchQuery.trim());
    }
  };

  const handleLocationClick = async () => {
    await getCurrentLocation();
  };

  const handleRefresh = async () => {
    await refreshWeather();
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'clear':
        return <Sun className="h-8 w-8 text-yellow-500" />;
      case 'clouds':
        return <Cloud className="h-8 w-8 text-gray-500" />;
      case 'rain':
      case 'drizzle':
        return <CloudRain className="h-8 w-8 text-blue-500" />;
      case 'snow':
        return <Snowflake className="h-8 w-8 text-blue-200" />;
      default:
        return <Cloud className="h-8 w-8 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <header className="p-4 md:p-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
              <Cloud className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold font-display text-gray-900 dark:text-white">
              Weather Companion
            </h1>
          </motion.div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleNotifications}
              className={cn(
                "relative",
                notificationsEnabled && "bg-blue-100 dark:bg-blue-900"
              )}
            >
              <Bell className="h-5 w-5" />
              {notificationsEnabled && (
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-blue-500 rounded-full" />
              )}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Digite o nome da cidade..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={state.isLoading}>
              {state.isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                'Buscar'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLocationClick}
              disabled={state.isLoading}
            >
              <MapPin className="h-4 w-4" />
            </Button>
          </form>
        </motion.div>

        <AnimatePresence>
          {state.error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200"
            >
              {state.error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {state.currentWeather ? (
            <motion.div
              key="weather"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <Card className="overflow-hidden">
                <CardHeader className={cn(
                  "pb-0 text-white",
                  getWeatherGradient(state.currentWeather?.primaryCondition?.main || 'Clear')
                )}>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl md:text-3xl mb-2">
                        {state.currentWeather?.name || 'Carregando...'}
                      </CardTitle>
                      <p className="text-lg opacity-90">
                        {state.currentWeather?.formattedDate || new Date().toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRefresh}
                      className="text-white hover:bg-white/20"
                    >
                      <RefreshCw className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                      >
                        {getWeatherIcon(state.currentWeather?.primaryCondition?.main || 'Clear')}
                      </motion.div>
                      <div>
                        <div className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white">
                          {formatTemperature(state.currentWeather?.main?.temp || 0)}
                        </div>
                        <div className="text-lg text-gray-600 dark:text-gray-300">
                          {state.currentWeather?.primaryCondition?.description || 'Carregando...'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Sensação térmica
                      </div>
                      <div className="text-xl font-semibold text-gray-900 dark:text-white">
                          {formatTemperature(state.currentWeather?.main?.feels_like || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Weather Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Umidade
                      </div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {state.currentWeather?.main?.humidity || 0}%
                      </div>
                    </div>
                    
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Vento
                      </div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {state.currentWeather?.wind?.speed || 0} m/s
                      </div>
                    </div>
                    
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Pressão
                      </div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {state.currentWeather?.main?.pressure || 0} hPa
                      </div>
                    </div>
                    
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Visibilidade
                      </div>
                      <div className="text-lg font-semibold text-gray-900 dark:text-white">
                        {((state.currentWeather?.visibility || 0) / 1000).toFixed(1)} km
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {state.notificationMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className={cn(
                    "p-4 rounded-lg border-l-4",
                    state.notificationMessage.priority === 'high' && "bg-red-50 border-red-500 text-red-800 dark:bg-red-900/20 dark:border-red-400 dark:text-red-200",
                    state.notificationMessage.priority === 'medium' && "bg-yellow-50 border-yellow-500 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-400 dark:text-yellow-200",
                    state.notificationMessage.priority === 'low' && "bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-900/20 dark:border-blue-400 dark:text-blue-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{state.notificationMessage.emoji}</span>
                    <div>
                      <div className="font-semibold">{state.notificationMessage.title}</div>
                      <div className="text-sm">{state.notificationMessage.message}</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mb-6"
              >
                <Cloud className="h-24 w-24 text-gray-400 mx-auto" />
              </motion.div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Bem-vindo ao Weather Companion
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Digite o nome de uma cidade para começar ou use sua localização atual
              </p>
              <Button onClick={handleLocationClick} disabled={state.isLoading}>
                <MapPin className="h-4 w-4 bootstrap mr-2" />
                Usar Minha Localização
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 p-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Weather Companion - Seu aplicativo de clima inteligente</p>
      </footer>
    </div>
  );
}