"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Cloud, Droplets, Wind, Sun, Moon, CloudRain, CloudSnow, CloudDrizzle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { WeatherSkeleton } from "@/components/weather-skeleton"
import { UnitToggle } from "@/components/unit-toggle"
import type { JSX } from "react/jsx-runtime"

interface WeatherData {
  city: string
  country: string
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  description: string
  icon: string
  date: string
}

interface ForecastDay {
  date: string
  temp: number
  description: string
  icon: string
  humidity: number
  windSpeed: number
}

export default function WeatherDashboard() {
  const [city, setCity] = useState("")
  const [searchCity, setSearchCity] = useState("London")
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [forecast, setForecast] = useState<ForecastDay[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [unit, setUnit] = useState<"C" | "F">("C")

  // Fetch weather data
  const fetchWeather = async (cityName: string) => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(cityName)}&unit=${unit}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch weather data")
      }

      setWeather(data.current)
      setForecast(data.forecast)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setWeather(null)
      setForecast([])
    } finally {
      setLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    fetchWeather(searchCity)
  }, [unit])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (city.trim()) {
      setSearchCity(city.trim())
      fetchWeather(city.trim())
    }
  }

  const getWeatherIcon = (iconCode: string) => {
    const iconMap: { [key: string]: JSX.Element } = {
      "01d": <Sun className="w-12 h-12 text-yellow-500" />,
      "01n": <Moon className="w-12 h-12 text-blue-300" />,
      "02d": <Cloud className="w-12 h-12 text-gray-400" />,
      "02n": <Cloud className="w-12 h-12 text-gray-400" />,
      "03d": <Cloud className="w-12 h-12 text-gray-400" />,
      "03n": <Cloud className="w-12 h-12 text-gray-400" />,
      "04d": <Cloud className="w-12 h-12 text-gray-500" />,
      "04n": <Cloud className="w-12 h-12 text-gray-500" />,
      "09d": <CloudDrizzle className="w-12 h-12 text-blue-400" />,
      "09n": <CloudDrizzle className="w-12 h-12 text-blue-400" />,
      "10d": <CloudRain className="w-12 h-12 text-blue-500" />,
      "10n": <CloudRain className="w-12 h-12 text-blue-500" />,
      "13d": <CloudSnow className="w-12 h-12 text-blue-200" />,
      "13n": <CloudSnow className="w-12 h-12 text-blue-200" />,
    }
    return iconMap[iconCode] || <Cloud className="w-12 h-12 text-gray-400" />
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="bg-primary rounded-xl p-2">
                <Cloud className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">SALAMA Weather</h1>
            </motion.div>

            <div className="flex items-center gap-3">
              <UnitToggle unit={unit} onUnitChange={setUnit} />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto mb-8"
        >
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              type="text"
              placeholder="Search for a city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="flex-1 h-12 text-lg"
            />
            <Button type="submit" size="lg" className="px-6">
              <Search className="w-5 h-5" />
            </Button>
          </form>
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-destructive text-sm mt-2 text-center"
            >
              {error}
            </motion.p>
          )}
        </motion.div>

        {/* Loading State */}
        {loading && <WeatherSkeleton />}

        {/* Weather Content */}
        <AnimatePresence mode="wait">
          {!loading && weather && (
            <motion.div
              key="weather-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Current Weather Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="overflow-hidden border-2">
                  <CardHeader className="bg-gradient-to-br from-primary/10 to-accent/10 pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-3xl font-bold text-balance">
                          {weather.city}, {weather.country}
                        </CardTitle>
                        <p className="text-muted-foreground mt-1">{weather.date}</p>
                      </div>
                      {getWeatherIcon(weather.icon)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Temperature */}
                      <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-6xl font-bold text-primary">{Math.round(weather.temperature)}°</span>
                          <span className="text-2xl text-muted-foreground">{unit}</span>
                        </div>
                        <p className="text-lg text-muted-foreground capitalize">{weather.description}</p>
                        <p className="text-sm text-muted-foreground">
                          Feels like {Math.round(weather.feelsLike)}°{unit}
                        </p>
                      </div>

                      {/* Weather Details */}
                      <div className="grid grid-cols-2 gap-4">
                        <Card className="bg-secondary/50">
                          <CardContent className="p-4 flex items-center gap-3">
                            <Droplets className="w-8 h-8 text-blue-500" />
                            <div>
                              <p className="text-2xl font-bold">{weather.humidity}%</p>
                              <p className="text-xs text-muted-foreground">Humidity</p>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="bg-secondary/50">
                          <CardContent className="p-4 flex items-center gap-3">
                            <Wind className="w-8 h-8 text-cyan-500" />
                            <div>
                              <p className="text-2xl font-bold">{weather.windSpeed}</p>
                              <p className="text-xs text-muted-foreground">km/h</p>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* 5-Day Forecast */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <h2 className="text-2xl font-bold mb-4 text-balance">5-Day Forecast</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {forecast.map((day, index) => (
                    <motion.div
                      key={day.date}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                    >
                      <Card className="hover:shadow-lg transition-shadow duration-300 hover:border-primary/50">
                        <CardContent className="p-4 text-center">
                          <p className="font-semibold text-sm mb-3">{day.date}</p>
                          <div className="flex justify-center mb-3">{getWeatherIcon(day.icon)}</div>
                          <p className="text-3xl font-bold text-primary mb-2">
                            {Math.round(day.temp)}°{unit}
                          </p>
                          <p className="text-xs text-muted-foreground capitalize mb-3 text-pretty">{day.description}</p>
                          <div className="flex justify-around text-xs text-muted-foreground pt-3 border-t">
                            <div className="flex items-center gap-1">
                              <Droplets className="w-3 h-3" />
                              <span>{day.humidity}%</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Wind className="w-3 h-3" />
                              <span>{day.windSpeed}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
