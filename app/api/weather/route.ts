 import { type NextRequest, NextResponse } from "next/server"

const API_KEY = process.env.OPENWEATHER_API_KEY

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const city = searchParams.get("city")
  const unit = searchParams.get("unit") || "C"

  if (!city) {
    return NextResponse.json({ error: "City parameter is required" }, { status: 400 })
  }

  if (!API_KEY) {
    return NextResponse.json(
      { error: "API key not configured. Please add OPENWEATHER_API_KEY to your environment variables." },
      { status: 500 },
    )
  }

  try {
    // Convert unit to OpenWeather format
    const units = unit === "F" ? "imperial" : "metric"

    // Fetch current weather
    const currentResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`,
    )

    if (!currentResponse.ok) {
      const errorData = await currentResponse.json()
      return NextResponse.json({ error: errorData.message || "City not found" }, { status: currentResponse.status })
    }

    const currentData = await currentResponse.json()

    // Fetch 5-day forecast
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`,
    )

    if (!forecastResponse.ok) {
      throw new Error("Failed to fetch forecast data")
    }

    const forecastData = await forecastResponse.json()

    // Process current weather
    const current = {
      city: currentData.name,
      country: currentData.sys.country,
      temperature: currentData.main.temp,
      feelsLike: currentData.main.feels_like,
      humidity: currentData.main.humidity,
      windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
      description: currentData.weather[0].description,
      icon: currentData.weather[0].icon,
      date: new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    }

    // Process 5-day forecast (get one forecast per day at noon)
    const dailyForecasts = forecastData.list.filter((item: any) => item.dt_txt.includes("12:00:00")).slice(0, 5)

    const forecast = dailyForecasts.map((item: any) => ({
      date: new Date(item.dt * 1000).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      temp: item.main.temp,
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      humidity: item.main.humidity,
      windSpeed: Math.round(item.wind.speed * 3.6),
    }))

    return NextResponse.json({ current, forecast })
  } catch (error) {
    console.error("Weather API Error:", error)
    return NextResponse.json({ error: "Failed to fetch weather data" }, { status: 500 })
  }
}
