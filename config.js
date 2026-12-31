// ============================================
// CONFIG.JS - Configuración Regional y Supabase
// ============================================

export const CONFIG = {
    // Configuración Regional
    // Países soportados: 'MX' (México), 'US' (Estados Unidos), 'CO' (Colombia), 'AR' (Argentina), 'CL' (Chile)
    ACTIVE_REGION: 'MX',

    SUPABASE_URL: 'https://zqvhlnzaiguskcutcsza.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_HhLUzbxf85SIgSARcrneog_Cb2e93Hr',

    // Modos de Almacenamiento: 'local' (LocalStorage) o 'supabase' (Supabase)
    DATABASE_MODE: 'supabase',
};

// Configuración por Región
export const REGION_SETTINGS = {
    MX: {
        countryName: 'México',
        currency: 'MXN',
        currencySymbol: '$',
        phonePrefix: '+52',
        phoneLength: 10,
        locale: 'es-MX',
        emergencyNumber: '911',
        defaultCoordinates: { lat: 19.4326, lng: -99.1332 }, // CDMX
        translations: {
            app_title: 'Kitu - Servicios del Hogar',
            welcome: '¡Bienvenido a Kitu!',
            login: 'Iniciar Sesión',
            register: 'Registrarse',
            phone_placeholder: 'Número celular (10 dígitos)',
            currency_format: (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount),
        },
        // Tarifas de Kitu Viajes (se multiplican por la clase de vehículo)
        ridePricing: {
            baseFare: 35,          // Banderazo
            perKm: 9.5,            // Costo por km
            perMin: 1.8,           // Costo por minuto de viaje
            minFare: 65,           // Tarifa mínima
            bookingFee: 7,         // Cargo por servicio
            airportFee: 45,        // Cargo por aeropuerto
            cancellationFee: 25,   // Cargo por cancelación tardía
            roadFactor: 1.32,      // Factor de distancia real por calle vs. línea recta (respaldo sin ruteo)
            avgSpeedKmh: 24,       // Velocidad promedio urbana (respaldo sin ruteo)
            pickupEtaMin: 4,
            trafficFactor: 1.5,    // Factor de tráfico sobre el tiempo libre del ruteo por calles
            classes: [
                { id: 'go', name: 'Kitu Go', icon: '🚗', desc: 'Económico · hasta 4 pasajeros', multiplier: 1, etaMin: 3 },
                { id: 'comfort', name: 'Kitu Comfort', icon: '🚙', desc: 'Más espacio · aire acondicionado', multiplier: 1.35, etaMin: 5 },
                { id: 'xl', name: 'Kitu XL', icon: '🚐', desc: 'Grupos · hasta 6 pasajeros', multiplier: 1.7, etaMin: 7 }
            ]
        },
        // Lugares sugeridos para Kitu Viajes
        ridePlaces: [
            { id: 'airport', name: 'Aeropuerto CDMX', address: 'Aeropuerto Internacional Benito Juárez', lat: 19.4361, lng: -99.0719, icon: '✈️' },
            { id: 'centro', name: 'Centro Histórico', address: 'Zócalo, Centro Histórico', lat: 19.4326, lng: -99.1332, icon: '🏛️' },
            { id: 'polanco', name: 'Polanco', address: 'Av. Presidente Masaryk, Polanco', lat: 19.4326, lng: -99.1903, icon: '🛍️' },
            { id: 'condesa', name: 'Condesa', address: 'Parque México, Condesa', lat: 19.4120, lng: -99.1720, icon: '🌳' },
            { id: 'reforma', name: 'Reforma', address: 'Ángel de la Independencia, Reforma', lat: 19.4270, lng: -99.1676, icon: '🏙️' },
            { id: 'coyoacan', name: 'Coyoacán', address: 'Centro de Coyoacán', lat: 19.3467, lng: -99.1618, icon: '🎨' },
            { id: 'santafe', name: 'Santa Fe', address: 'Centro Comercial Santa Fe', lat: 19.3650, lng: -99.2600, icon: '🏢' },
            { id: 'unam', name: 'Ciudad Universitaria', address: 'UNAM, Ciudad Universitaria', lat: 19.3320, lng: -99.1870, icon: '🎓' }
        ]
    },
    US: {
        countryName: 'United States',
        currency: 'USD',
        currencySymbol: '$',
        phonePrefix: '+1',
        phoneLength: 10,
        locale: 'en-US',
        emergencyNumber: '911',
        defaultCoordinates: { lat: 37.7749, lng: -122.4194 }, // San Francisco
        translations: {
            app_title: 'Kitu - Home Services',
            welcome: 'Welcome to Kitu!',
            login: 'Sign In',
            register: 'Sign Up',
            phone_placeholder: 'Mobile number (10 digits)',
            currency_format: (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount),
        },
        ridePricing: {
            baseFare: 3.5,
            perKm: 1.45,
            perMin: 0.38,
            minFare: 7.5,
            bookingFee: 1.75,
            airportFee: 4.5,
            cancellationFee: 5,
            roadFactor: 1.3,
            avgSpeedKmh: 32,
            pickupEtaMin: 3,
            trafficFactor: 1.25,
            classes: [
                { id: 'go', name: 'Kitu Go', icon: '🚗', desc: 'Economy · up to 4 riders', multiplier: 1, etaMin: 3 },
                { id: 'comfort', name: 'Kitu Comfort', icon: '🚙', desc: 'Extra space · A/C', multiplier: 1.35, etaMin: 5 },
                { id: 'xl', name: 'Kitu XL', icon: '🚐', desc: 'Groups · up to 6 riders', multiplier: 1.7, etaMin: 7 }
            ]
        }
    },
    CO: {
        countryName: 'Colombia',
        currency: 'COP',
        currencySymbol: '$',
        phonePrefix: '+57',
        phoneLength: 10,
        locale: 'es-CO',
        emergencyNumber: '123',
        defaultCoordinates: { lat: 4.7110, lng: -74.0721 }, // Bogotá
        translations: {
            app_title: 'Kitu - Servicios del Hogar',
            welcome: '¡Bienvenido a Kitu!',
            login: 'Iniciar Sesión',
            register: 'Registrarse',
            phone_placeholder: 'Número celular (10 dígitos)',
            currency_format: (amount) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount),
        },
        ridePricing: {
            baseFare: 5000,
            perKm: 1250,
            perMin: 220,
            minFare: 8500,
            bookingFee: 900,
            airportFee: 7000,
            cancellationFee: 3500,
            roadFactor: 1.35,
            avgSpeedKmh: 22,
            pickupEtaMin: 4,
            trafficFactor: 1.45,
            classes: [
                { id: 'go', name: 'Kitu Go', icon: '🚗', desc: 'Económico · hasta 4 pasajeros', multiplier: 1, etaMin: 3 },
                { id: 'comfort', name: 'Kitu Comfort', icon: '🚙', desc: 'Más espacio · aire acondicionado', multiplier: 1.35, etaMin: 5 },
                { id: 'xl', name: 'Kitu XL', icon: '🚐', desc: 'Grupos · hasta 6 pasajeros', multiplier: 1.7, etaMin: 7 }
            ]
        }
    },
    AR: {
        countryName: 'Argentina',
        currency: 'ARS',
        currencySymbol: '$',
        phonePrefix: '+54',
        phoneLength: 10,
        locale: 'es-AR',
        emergencyNumber: '911',
        defaultCoordinates: { lat: -34.6037, lng: -58.3816 }, // Buenos Aires
        translations: {
            app_title: 'Kitu - Servicios del Hogar',
            welcome: '¡Bienvenido a Kitu!',
            login: 'Iniciar Sesión',
            register: 'Registrarse',
            phone_placeholder: 'Número celular (10 dígitos)',
            currency_format: (amount) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount),
        },
        ridePricing: {
            baseFare: 950,
            perKm: 380,
            perMin: 65,
            minFare: 1600,
            bookingFee: 180,
            airportFee: 900,
            cancellationFee: 600,
            roadFactor: 1.35,
            avgSpeedKmh: 22,
            pickupEtaMin: 4,
            trafficFactor: 1.4,
            classes: [
                { id: 'go', name: 'Kitu Go', icon: '🚗', desc: 'Económico · hasta 4 pasajeros', multiplier: 1, etaMin: 3 },
                { id: 'comfort', name: 'Kitu Comfort', icon: '🚙', desc: 'Más espacio · aire acondicionado', multiplier: 1.35, etaMin: 5 },
                { id: 'xl', name: 'Kitu XL', icon: '🚐', desc: 'Grupos · hasta 6 pasajeros', multiplier: 1.7, etaMin: 7 }
            ]
        }
    },
    CL: {
        countryName: 'Chile',
        currency: 'CLP',
        currencySymbol: '$',
        phonePrefix: '+56',
        phoneLength: 9,
        locale: 'es-CL',
        emergencyNumber: '131',
        defaultCoordinates: { lat: -33.4489, lng: -70.6693 }, // Santiago
        translations: {
            app_title: 'Kitu - Servicios del Hogar',
            welcome: '¡Bienvenido a Kitu!',
            login: 'Iniciar Sesión',
            register: 'Registrarse',
            phone_placeholder: 'Número celular (9 dígitos)',
            currency_format: (amount) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(amount),
        },
        ridePricing: {
            baseFare: 750,
            perKm: 400,
            perMin: 75,
            minFare: 1300,
            bookingFee: 160,
            airportFee: 1000,
            cancellationFee: 600,
            roadFactor: 1.33,
            avgSpeedKmh: 24,
            pickupEtaMin: 4,
            trafficFactor: 1.35,
            classes: [
                { id: 'go', name: 'Kitu Go', icon: '🚗', desc: 'Económico · hasta 4 pasajeros', multiplier: 1, etaMin: 3 },
                { id: 'comfort', name: 'Kitu Comfort', icon: '🚙', desc: 'Más espacio · aire acondicionado', multiplier: 1.35, etaMin: 5 },
                { id: 'xl', name: 'Kitu XL', icon: '🚐', desc: 'Grupos · hasta 6 pasajeros', multiplier: 1.7, etaMin: 7 }
            ]
        }
    }
};

// Helper para obtener los settings activos
export function getActiveSettings() {
    return REGION_SETTINGS[CONFIG.ACTIVE_REGION] || REGION_SETTINGS.MX;
}

// Helper para traducir dinámicamente un tag
export function translate(key) {
    const settings = getActiveSettings();
    return settings.translations[key] || key;
}
