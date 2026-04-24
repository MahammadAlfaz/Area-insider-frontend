import React, { createContext, useContext, useState, useEffect, useRef } from 'react'

const LocationContext = createContext(null)

export const LocationProvider = ({ children }) => {
  const [userLocation, setUserLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle') // idle | loading | success | denied | error
  const locationRequested = useRef(false)

  useEffect(() => {
    if (!locationRequested.current) {
      locationRequested.current = true
      requestLocation()
    }
  }, [])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('error')
      return
    }

    setLocationStatus('loading')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationStatus('success')
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationStatus('denied')
            break
          case error.POSITION_UNAVAILABLE:
          case error.TIMEOUT:
          default:
            setLocationStatus('error')
            break
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5 * 60 * 1000, // Cache for 5 minutes
      }
    )
  }

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        locationStatus,
        requestLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  )
}

export const useLocation = () => {
  const context = useContext(LocationContext)
  if (!context) {
    throw new Error('useLocation must be used within LocationProvider')
  }
  return context
}