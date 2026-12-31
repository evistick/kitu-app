/* KITU standalone bundle - para abrir index.html directamente (file://) */
(function(){
// ============================================
// CONFIG.JS - Configuración Regional y Supabase
// ============================================

const CONFIG = {
    // Configuración Regional
    // Países soportados: 'MX' (México), 'US' (Estados Unidos), 'CO' (Colombia), 'AR' (Argentina), 'CL' (Chile)
    ACTIVE_REGION: 'MX',

    SUPABASE_URL: 'https://zqvhlnzaiguskcutcsza.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_HhLUzbxf85SIgSARcrneog_Cb2e93Hr',

    // Modos de Almacenamiento: 'local' (LocalStorage) o 'supabase' (Supabase)
    DATABASE_MODE: 'local' // file:// no soporta módulos ES ni Supabase,
};

// Configuración por Región
const REGION_SETTINGS = {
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
function getActiveSettings() {
    return REGION_SETTINGS[CONFIG.ACTIVE_REGION] || REGION_SETTINGS.MX;
}

// Helper para traducir dinámicamente un tag
function translate(key) {
    const settings = getActiveSettings();
    return settings.translations[key] || key;
}

window.CONFIG = CONFIG;
window.REGION_SETTINGS = REGION_SETTINGS;
window.getActiveSettings = getActiveSettings;
window.translate = translate;
})();

(function(){
// ============================================
// STORE.JS - Estado Global + Persistencia (Supabase & Local)
// ============================================

const STORAGE_KEY = 'kitu_app_state';

const defaultState = {
    isLoggedIn: false,
    user: null,
    currentView: 'login',
    role: 'client',
    selectedProfessions: [],
    requests: [],
    rides: [],
    notifications: [],
    chatMessages: {},
    ratings: [],
    favorites: [],
    paymentMethods: [],
    addressBook: [],
    withdrawals: [],
    coupons: [],
    referrals: [],
    remindedScheduled: {},
    proProfiles: {}
};

const STATUS_LABELS = {
    pending: { label: 'Buscando', color: '#f59e0b', icon: '⏳' },
    accepted: { label: 'En camino', color: '#3b82f6', icon: '🚗' },
    in_progress: { label: 'En progreso', color: '#8b5cf6', icon: '🔧' },
    completed: { label: 'Completado', color: '#10b981', icon: '✅' },
    cancelled: { label: 'Cancelado', color: '#ef4444', icon: '❌' }
};

class Store {
    constructor() {
        this._state = this._load();
        this._listeners = [];
        this.supabase = null;
        this.channel = null;
        
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            this.initSupabase();
        }
    }

    async initSupabase() {
        try {
            // Importar dinámicamente el SDK de Supabase desde un CDN compatible con ES Modules
            const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
            this.supabase = createClient(window.CONFIG.SUPABASE_URL, window.CONFIG.SUPABASE_ANON_KEY);
            console.log('Supabase inicializado correctamente.');

            // Escuchar cambios de autenticación
            this.supabase.auth.onAuthStateChange(async (event, session) => {
                // El acceso demo/administrador no depende de Supabase: no lo sobrescribas.
                if (this._state.user && this._state.user.isDemo) return;
                if (session) {
                    try {
                        const profile = await this.fetchProfile(session.user.id);
                        this.update({
                            isLoggedIn: true,
                            user: profile,
                            role: profile.role,
                            currentView: this.get('currentView') === 'login' ? 'home' : this.get('currentView')
                        });
                        await this.fetchInitialData();
                    } catch (e) {
                        console.error('Error fetching profile after auth change:', e);
                    }
                } else {
                    this.update({
                        isLoggedIn: false,
                        user: null,
                        role: 'client',
                        currentView: 'login',
                        requests: [],
                        chatMessages: {}
                    });
                    if (this.channel) {
                        this.supabase.removeChannel(this.channel);
                        this.channel = null;
                    }
                }
            });
        } catch (e) {
            console.error('Error al inicializar Supabase:', e);
            if (typeof window !== 'undefined' && window.alert) {
                window.alert('No se pudo conectar al servidor. Revisa tu conexión o las credenciales de Supabase.');
            }
        }
    }

    async fetchProfile(userId) {
        const { data: profile, error: profileError } = await this.supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        if (profileError) throw profileError;

        if (profile.role === 'provider') {
            const { data: details, error: detailsError } = await this.supabase
                .from('providers_details')
                .select('*')
                .eq('id', userId)
                .single();
            if (!detailsError && details) {
                return { ...profile, ...details };
            }
        }
        return profile;
    }

    async fetchInitialData() {
        if (window.CONFIG.DATABASE_MODE !== 'supabase' || !this._state.user || this._state.user.isDemo) return;

        try {
            // Cargar solicitudes
            const { data: dbRequests, error: reqError } = await this.supabase
                .from('service_requests')
                .select('*, client:profiles!client_id(name), provider:profiles!provider_id(name)');
            
            if (!reqError && dbRequests) {
                const mappedRequests = dbRequests.map(r => ({
                    ...this._mapRequest(r),
                    clientName: r.client?.name,
                    providerName: r.provider?.name
                }));
                this.set('requests', mappedRequests);
            }

            // Configurar suscripciones en tiempo real
            this.setupRealtimeSubscriptions();
        } catch (e) {
            console.error('Error fetching initial data:', e);
        }
    }

    setupRealtimeSubscriptions() {
        if (!this.supabase || !this._state.user || this._state.user.isDemo) return;

        if (this.channel) {
            this.supabase.removeChannel(this.channel);
        }

        const userId = this._state.user.id;
        const role = this._state.role;

        this.channel = this.supabase.channel('public:all_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'service_requests' }, async (payload) => {
                const newRow = payload.new;

                if (payload.eventType === 'INSERT') {
                    const isMyRequest = newRow.client_id === userId;
                    const matchesMyProfession = role === 'provider' && this._state.user.professions?.includes(newRow.service_id);
                    if (isMyRequest || matchesMyProfession) {
                        const { data: clientProfile } = await this.supabase.from('profiles').select('name').eq('id', newRow.client_id).single();
                        const mapped = {
                            ...this._mapRequest(newRow),
                            clientName: clientProfile?.name
                        };
                        const exists = this._state.requests.some(r => r.id === mapped.id);
                        if (!exists) {
                            this.set('requests', [...this._state.requests, mapped]);
                            this.addNotification(`Nueva solicitud: ${mapped.serviceTitle}`, 'info');
                        }
                    }
                } else if (payload.eventType === 'UPDATE') {
                    const isMyRequest = newRow.client_id === userId || newRow.provider_id === userId;
                    const isPendingAndMyProfession = newRow.status === 'pending' && role === 'provider' && this._state.user.professions?.includes(newRow.service_id);
                    if (isMyRequest || isPendingAndMyProfession) {
                        const { data: providerProfile } = newRow.provider_id ? await this.supabase.from('profiles').select('name').eq('id', newRow.provider_id).single() : { data: null };
                        const mapped = {
                            ...this._mapRequest(newRow),
                            providerName: providerProfile?.name
                        };
                        const updatedRequests = this._state.requests.map(r => r.id === mapped.id ? mapped : r);
                        this.set('requests', updatedRequests);
                        this.addNotification(`Solicitud de ${mapped.serviceTitle} actualizada: ${STATUS_LABELS[mapped.status]?.label || mapped.status}`, 'info');
                    }
                }
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
                const newMsg = payload.new;
                const reqId = newMsg.request_id;
                
                const chat = { ...this._state.chatMessages };
                if (!chat[reqId]) chat[reqId] = [];
                const exists = chat[reqId].some(m => m.id === newMsg.id);
                if (!exists) {
                    chat[reqId].push({
                        id: newMsg.id,
                        sender: newMsg.sender_id,
                        message: newMsg.message,
                        timestamp: newMsg.created_at
                    });
                    this.set('chatMessages', chat);
                    if (newMsg.sender_id !== userId) {
                        this.addNotification('Nuevo mensaje recibido', 'info');
                    }
                }
            })
            .subscribe();
    }

    _mapRequest(dbReq) {
        // Preservar campos locales que Supabase aún no tiene (scheduledAt, quote, timeline)
        const local = (this._state.requests || []).find(r => r.id === dbReq.id) || {};
        const timeline = local.statusTimeline || {};
        return {
            id: dbReq.id,
            clientId: dbReq.client_id,
            clientName: dbReq.client_name || this._state.user?.name,
            serviceId: dbReq.service_id,
            serviceTitle: dbReq.service_title,
            description: dbReq.description,
            photoData: dbReq.photo_url,
            urgency: dbReq.urgency,
            address: dbReq.address,
            status: dbReq.status,
            providerId: dbReq.provider_id,
            providerName: dbReq.provider_name,
            rating: dbReq.rating,
            review: dbReq.review,
            price: dbReq.price,
            createdAt: dbReq.created_at,
            updatedAt: dbReq.updated_at,
            scheduledAt: dbReq.scheduled_at || local.scheduledAt || null,
            quote: dbReq.quote !== undefined && dbReq.quote !== null ? dbReq.quote : (local.quote || null),
            quoteStatus: dbReq.quote_status || local.quoteStatus || 'none',
            paymentMethodId: dbReq.payment_method_id || local.paymentMethodId || null,
            lat: local.lat || null,
            lng: local.lng || null,
            priceMin: local.priceMin || null,
            priceMax: local.priceMax || null,
            couponCode: local.couponCode || null,
            photoUrls: local.photoUrls || (Array.isArray(dbReq.photo_urls) ? dbReq.photo_urls : (dbReq.photo_url ? [dbReq.photo_url] : [])),
            clientRating: local.clientRating !== undefined ? local.clientRating : (dbReq.client_rating !== undefined && dbReq.client_rating !== null ? dbReq.client_rating : null),
            clientReview: local.clientReview !== undefined ? local.clientReview : (dbReq.client_review !== undefined && dbReq.client_review !== null ? dbReq.client_review : null),
            statusTimeline: {
                ...timeline,
                ...(dbReq.status && dbReq.created_at ? { created: dbReq.created_at } : {})
            }
        };
    }

    _load() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                return { ...defaultState, ...parsed };
            }
        } catch (e) {
            console.warn('Error loading state:', e);
        }
        return { ...defaultState };
    }

    _save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
        } catch (e) {
            console.warn('Error saving state:', e);
        }
    }

    get(key) {
        return this._state[key];
    }

    set(key, value) {
        this._state[key] = value;
        this._save();
        this._notify();
    }

    update(updates) {
        Object.assign(this._state, updates);
        this._save();
        this._notify();
    }

    getState() {
        return { ...this._state };
    }

    subscribe(fn) {
        this._listeners.push(fn);
    }

    _notify() {
        this._listeners.forEach(fn => fn(this._state));
    }

    // Auth Methods
    async register(userData) {
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const { data, error } = await this.supabase.auth.signUp({
                email: userData.email,
                password: userData.password,
                options: {
                    data: {
                        name: userData.name,
                        phone: userData.phone,
                        role: userData.role,
                        address: userData.address,
                        country_code: window.CONFIG.ACTIVE_REGION
                    }
                }
            });
            if (error) throw error;

            if (userData.role === 'provider') {
                // Esperar a que el trigger handle_new_user complete la inserción
                await new Promise(resolve => setTimeout(resolve, 1000));
                const { error: detailError } = await this.supabase
                    .from('providers_details')
                    .update({
                        professions: userData.professions || [],
                        rate_per_hour: userData.ratePerHour || 0,
                        description: userData.description || ''
                    })
                    .eq('id', data.user.id);
                if (detailError) console.error('Error actualizando detalles del proveedor:', detailError);
            }

            const profile = await this.fetchProfile(data.user.id);
            this.update({
                isLoggedIn: true,
                user: profile,
                role: profile.role,
                currentView: 'home'
            });
            this.addNotification('¡Bienvenido a Kitu! Tu cuenta ha sido creada.', 'success');
            return profile;
        } else {
            const user = {
                id: 'user_' + Date.now(),
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                password: userData.password,
                avatar: null,
                role: userData.role || 'client',
                address: userData.address || '',
                professions: userData.professions || [],
                ratePerHour: userData.ratePerHour || 0,
                description: userData.description || '',
                certifications: [],
                rating: 5.0,
                totalJobs: 0,
                earnings: 0,
                createdAt: new Date().toISOString()
            };

            const users = this._getUsers();
            users.push(user);
            localStorage.setItem('kitu_users', JSON.stringify(users));

            this.update({
                isLoggedIn: true,
                user: user,
                role: user.role,
                currentView: 'home'
            });

            this.addNotification('¡Bienvenido a Kitu! Tu cuenta ha sido creada.', 'success');
            return user;
        }
    }

    async login(email, password) {
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });
            if (error) throw error;
            const profile = await this.fetchProfile(data.user.id);
            this.update({
                isLoggedIn: true,
                user: profile,
                role: profile.role,
                currentView: 'home'
            });
            this.addNotification('Has iniciado sesión correctamente.', 'info');
            return profile;
        } else {
            const users = this._getUsers();
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                this.update({
                    isLoggedIn: true,
                    user: user,
                    role: user.role,
                    currentView: 'home'
                });
                this.addNotification('Has iniciado sesión correctamente.', 'info');
                return user;
            }
            return null;
        }
    }

    // ---- Acceso demo / administrador (sin cuenta) ----
    loginAsAdmin() {
        const now = new Date();
        const demoUser = {
            id: 'admin_demo',
            name: 'Administrador Kitu',
            email: 'admin@kitu.app',
            phone: '+52 55 1234 5678',
            avatar: '🛡️',
            role: 'client',
            isAdmin: true,
            isDemo: true,
            address: 'Av. Presidente Masaryk 111, Polanco, CDMX',
            lat: 19.4326,
            lng: -99.1903,
            professions: ['plumbing', 'electrician', 'construction', 'cleaning', 'tech', 'repair', 'painting', 'gardening'],
            ratePerHour: 250,
            description: 'Cuenta de administrador para probar Kitu sin registro.',
            rating: 5.0,
            totalJobs: 0,
            earnings: 0,
            createdAt: now.toISOString()
        };

        const existingDemoRides = (this._state.rides || []).some(r => r.userId === demoUser.id);
        const rides = existingDemoRides
            ? this._state.rides
            : [...this._seedDemoRides(demoUser.id), ...(this._state.rides || [])];

        this.update({
            isLoggedIn: true,
            user: demoUser,
            role: 'client',
            currentView: 'home',
            rides: rides
        });

        this.addNotification('Modo administrador activado. Explora Kitu sin cuenta.', 'success');
        return demoUser;
    }

    _seedDemoRides(userId) {
        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;
        const first = new Date(now - 2 * day);
        const second = new Date(now - 5 * day);

        return [
            {
                id: 'ride_demo_1',
                userId: userId,
                status: 'completed',
                serviceClass: { id: 'comfort', name: 'Kitu Comfort', icon: '🚙' },
                pickup: { lat: 19.4326, lng: -99.1903, address: 'Av. Presidente Masaryk 111, Polanco', label: 'Casa' },
                destination: { lat: 19.4361, lng: -99.0719, address: 'Aeropuerto Internacional Benito Juárez', label: 'Aeropuerto CDMX' },
                distanceKm: 16.2,
                durationMin: 41,
                zone: { id: 'media', name: 'Zona Media', multiplier: 1.08 },
                demand: { level: 'normal', label: 'Demanda normal', multiplier: 1 },
                fare: {
                    baseFare: 47, distanceCost: 208, timeCost: 100, zoneSurcharge: 28,
                    demandSurcharge: 0, airportFee: 45, minFareAdjustment: 0, bookingFee: 9,
                    tip: 44, tipPercent: 10, discount: 0, couponCode: null, total: 481,
                    currency: 'MXN'
                },
                driver: { id: 'drv_001', name: 'Diego Ramírez', avatar: '🧑‍✈️', rating: 4.9, trips: 1240, car: 'Nissan Versa', color: 'Gris plata', plate: 'KTR-482-A' },
                paymentMethodId: null,
                paymentLabel: '💳 Tarjeta •••• 4242',
                rating: 5,
                review: '',
                cancellationFee: 0,
                statusTimeline: {
                    created: new Date(first.getTime() - 55 * 60000).toISOString(),
                    assigned: new Date(first.getTime() - 52 * 60000).toISOString(),
                    in_progress: new Date(first.getTime() - 48 * 60000).toISOString(),
                    completed: first.toISOString()
                },
                createdAt: new Date(first.getTime() - 55 * 60000).toISOString(),
                completedAt: first.toISOString(),
                updatedAt: first.toISOString()
            },
            {
                id: 'ride_demo_2',
                userId: userId,
                status: 'completed',
                serviceClass: { id: 'go', name: 'Kitu Go', icon: '🚗' },
                pickup: { lat: 19.4326, lng: -99.1903, address: 'Av. Presidente Masaryk 111, Polanco', label: 'Casa' },
                destination: { lat: 19.4120, lng: -99.1720, address: 'Parque México, Condesa', label: 'Condesa' },
                distanceKm: 3.8,
                durationMin: 14,
                zone: { id: 'media', name: 'Zona Media', multiplier: 1.08 },
                demand: { level: 'normal', label: 'Demanda normal', multiplier: 1 },
                fare: {
                    baseFare: 35, distanceCost: 36, timeCost: 25, zoneSurcharge: 8,
                    demandSurcharge: 0, airportFee: 0, minFareAdjustment: 0, bookingFee: 7,
                    tip: 11, tipPercent: 10, discount: 0, couponCode: null, total: 122,
                    currency: 'MXN'
                },
                driver: { id: 'drv_004', name: 'Valeria Cruz', avatar: '👩‍✈️', rating: 5.0, trips: 860, car: 'Kia Rio', color: 'Blanco', plate: 'KTS-119-B' },
                paymentMethodId: null,
                paymentLabel: '💵 Efectivo',
                rating: 4,
                review: '',
                cancellationFee: 0,
                statusTimeline: {
                    created: new Date(second.getTime() - 20 * 60000).toISOString(),
                    assigned: new Date(second.getTime() - 18 * 60000).toISOString(),
                    in_progress: new Date(second.getTime() - 16 * 60000).toISOString(),
                    completed: second.toISOString()
                },
                createdAt: new Date(second.getTime() - 20 * 60000).toISOString(),
                completedAt: second.toISOString(),
                updatedAt: second.toISOString()
            }
        ];
    }

    async logout() {
        if (this._state.user?.isDemo) {
            this.update({
                isLoggedIn: false,
                user: null,
                role: 'client',
                currentView: 'login'
            });
            return;
        }
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            await this.supabase.auth.signOut();
        } else {
            this.update({
                isLoggedIn: false,
                user: null,
                currentView: 'login',
                role: 'client'
            });
        }
    }

    async updateProfile(updates) {
        if (window.CONFIG.DATABASE_MODE === 'supabase' && !this._state.user?.isDemo) {
            const userId = this._state.user.id;
            const profileFields = ['name', 'phone', 'address', 'avatar_url'];
            const profileUpdates = {};
            const detailUpdates = {};

            Object.keys(updates).forEach(key => {
                if (profileFields.includes(key)) {
                    profileUpdates[key] = updates[key];
                } else {
                    const detailMapping = {
                        professions: 'professions',
                        ratePerHour: 'rate_per_hour',
                        description: 'description',
                        isAvailable: 'is_available',
                        latitude: 'latitude',
                        longitude: 'longitude'
                    };
                    if (detailMapping[key]) {
                        detailUpdates[detailMapping[key]] = updates[key];
                    }
                }
            });

            if (Object.keys(profileUpdates).length > 0) {
                const { error } = await this.supabase
                    .from('profiles')
                    .update(profileUpdates)
                    .eq('id', userId);
                if (error) throw error;
            }

            if (Object.keys(detailUpdates).length > 0 && this._state.role === 'provider') {
                const { error } = await this.supabase
                    .from('providers_details')
                    .update(detailUpdates)
                    .eq('id', userId);
                if (error) throw error;
            }

            const updatedUser = await this.fetchProfile(userId);
            this.set('user', updatedUser);
            this.addNotification('Perfil actualizado correctamente.', 'success');
        } else {
            const user = { ...this._state.user, ...updates };
            this.set('user', user);

            const users = this._getUsers();
            const idx = users.findIndex(u => u.id === user.id);
            if (idx !== -1) {
                users[idx] = user;
                localStorage.setItem('kitu_users', JSON.stringify(users));
            }
        }
    }

    _getUsers() {
        try {
            return JSON.parse(localStorage.getItem('kitu_users') || '[]');
        } catch {
            return [];
        }
    }

    // Request Methods
    async createRequest(requestData) {
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const request = {
                client_id: this._state.user.id,
                service_id: requestData.serviceId,
                service_title: requestData.serviceTitle,
                description: requestData.description,
                photo_urls: requestData.photoUrls || (requestData.photoData ? [requestData.photoData] : []),
                urgency: requestData.urgency || 'normal',
                address: requestData.address,
                status: 'pending'
            };
            const { data, error } = await this.supabase
                .from('service_requests')
                .insert(request)
                .select('*')
                .single();
            if (error) throw error;

            const mapped = {
                ...this._mapRequest(data),
                scheduledAt: requestData.scheduledAt || null,
                paymentMethodId: requestData.paymentMethodId || null,
                quote: requestData.quote || null,
                quoteStatus: requestData.quoteStatus || 'none',
                lat: requestData.lat || null,
                lng: requestData.lng || null,
                priceMin: requestData.priceMin || null,
                priceMax: requestData.priceMax || null,
                couponCode: requestData.couponCode || null,
                photoUrls: requestData.photoUrls || [],
                statusTimeline: { created: data.created_at }
            };
            this.set('requests', [...this._state.requests, mapped]);
            this.addNotification(`Solicitud de ${mapped.serviceTitle} creada. Buscando profesionales...`, 'info');
            return mapped;
        } else {
            const request = {
                id: 'req_' + Date.now(),
                clientId: this._state.user.id,
                clientName: this._state.user.name,
                serviceId: requestData.serviceId,
                serviceTitle: requestData.serviceTitle,
                description: requestData.description,
                photoData: requestData.photoData || null,
                urgency: requestData.urgency || 'normal',
                address: requestData.address,
                status: 'pending',
                providerId: null,
                providerName: null,
                rating: null,
                review: null,
                price: null,
                scheduledAt: requestData.scheduledAt || null,
                paymentMethodId: requestData.paymentMethodId || null,
                quote: requestData.quote || null,
                quoteStatus: requestData.quoteStatus || 'none',
                lat: requestData.lat || null,
                lng: requestData.lng || null,
                priceMin: requestData.priceMin || null,
                priceMax: requestData.priceMax || null,
                couponCode: requestData.couponCode || null,
                photoUrls: requestData.photoUrls || (requestData.photoData ? [requestData.photoData] : []),
                clientRating: null,
                clientReview: null,
                statusTimeline: { created: new Date().toISOString() },
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            const requests = [...this._state.requests, request];
            this.set('requests', requests);
            this.addNotification(`Solicitud de ${request.serviceTitle} creada. Buscando profesionales...`, 'info');
            return request;
        }
    }

    async updateRequest(requestId, updates) {
        // Registrar línea de tiempo cuando cambia el estado
        if (updates.status) {
            const timeline = (this._state.requests.find(r => r.id === requestId) || {}).statusTimeline || {};
            if (!timeline[updates.status]) {
                updates.statusTimeline = {
                    ...timeline,
                    [updates.status]: new Date().toISOString()
                };
            }
        }

        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const dbUpdates = {};
            const fieldMapping = {
                status: 'status',
                providerId: 'provider_id',
                price: 'price',
                rating: 'rating',
                review: 'review',
                clientRating: 'client_rating',
                clientReview: 'client_review'
            };
            Object.keys(updates).forEach(key => {
                if (fieldMapping[key]) {
                    dbUpdates[fieldMapping[key]] = updates[key];
                }
            });
            if (dbUpdates.status || dbUpdates.provider_id || dbUpdates.price !== undefined) {
                const { error } = await this.supabase
                    .from('service_requests')
                    .update(dbUpdates)
                    .eq('id', requestId);
                if (error) throw error;
            }
            // Aplicar campos locales (cita, cotización, timeline) sin enviarlos a Supabase
            const requests = this._state.requests.map(r =>
                r.id === requestId ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
            );
            this.set('requests', requests);
        } else {
            const requests = this._state.requests.map(r =>
                r.id === requestId ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
            );
            this.set('requests', requests);
        }
    }

    getRequest(requestId) {
        return this._state.requests.find(r => r.id === requestId);
    }

    getActiveRequests() {
        return this._state.requests.filter(r =>
            r.clientId === this._state.user?.id &&
            ['pending', 'accepted', 'in_progress'].includes(r.status)
        );
    }

    getCompletedRequests() {
        return this._state.requests.filter(r =>
            (r.clientId === this._state.user?.id || r.providerId === this._state.user?.id) &&
            r.status === 'completed'
        );
    }

    getProviderRequests() {
        if (!this._state.user) return [];
        const isAvailable = this.isAvailable();
        return this._state.requests.filter(r =>
            r.providerId === this._state.user.id ||
            (isAvailable && r.status === 'pending' && this._state.user.professions?.some(p => {
                const serviceMap = {
                    plumbing: 'plumbing', electrician: 'electrician',
                    construction: 'construction', cleaning: 'cleaning',
                    tech: 'tech', repair: 'repair', painting: 'painting', gardening: 'gardening'
                };
                return serviceMap[p] === r.serviceId;
            }))
        );
    }

    // ---- Kitu Viajes ----
    getRides() {
        return (this._state.rides || []).slice();
    }

    getRide(rideId) {
        return (this._state.rides || []).find(r => r.id === rideId) || null;
    }

    getActiveRide() {
        const userId = this._state.user?.id;
        return (this._state.rides || []).find(r =>
            r.userId === userId && ['searching', 'assigned', 'arriving', 'in_progress'].includes(r.status)
        ) || null;
    }

    getRideHistory() {
        const userId = this._state.user?.id;
        return (this._state.rides || [])
            .filter(r => r.userId === userId && ['completed', 'cancelled'].includes(r.status))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    createRide(data) {
        const now = new Date().toISOString();
        const ride = {
            id: 'ride_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            userId: this._state.user?.id,
            status: 'searching',
            serviceClass: data.serviceClass,
            pickup: data.pickup,
            destination: data.destination,
            distanceKm: data.distanceKm,
            durationMin: data.durationMin,
            route: Array.isArray(data.route) ? data.route : null,
            routeInfo: data.routeInfo || null,
            zone: data.zone,
            demand: data.demand,
            fare: data.fare,
            driver: null,
            paymentMethodId: data.paymentMethodId || null,
            paymentLabel: data.paymentLabel || 'Efectivo',
            rating: null,
            review: '',
            cancellationFee: 0,
            statusTimeline: { created: now },
            createdAt: now,
            updatedAt: now
        };
        this.set('rides', [ride, ...(this._state.rides || [])]);
        this.addNotification('Buscando un conductor cerca de ti...', 'info');
        return ride;
    }

    updateRide(rideId, updates) {
        const now = new Date().toISOString();
        const rides = (this._state.rides || []).map(r => {
            if (r.id !== rideId) return r;
            const timeline = { ...(r.statusTimeline || {}) };
            if (updates.status && !timeline[updates.status]) timeline[updates.status] = now;
            return { ...r, ...updates, statusTimeline: timeline, updatedAt: now };
        });
        this.set('rides', rides);
        return rides.find(r => r.id === rideId) || null;
    }

    cancelRide(rideId, fee) {
        const ride = this.getRide(rideId);
        if (!ride) return null;
        const updated = this.updateRide(rideId, {
            status: 'cancelled',
            cancellationFee: fee || 0,
            cancelledAt: new Date().toISOString()
        });
        this.addNotification(
            fee > 0 ? 'Viaje cancelado. Cargo por cancelación aplicado.' : 'Viaje cancelado sin cargo.',
            'info'
        );
        return updated;
    }

    rateRide(rideId, stars, comment) {
        return this.updateRide(rideId, {
            rating: stars,
            review: comment || ''
        });
    }

    // Notifications
    addNotification(message, type = 'info') {
        const notif = {
            id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            message,
            type,
            read: false,
            timestamp: new Date().toISOString()
        };
        const notifications = [notif, ...this._state.notifications].slice(0, 50);
        this.set('notifications', notifications);
        this._notifyNative(message);
    }

    // Notificación nativa (Capacitor Local Notifications) o del navegador (PWA)
    _notifyNative(message) {
        try {
            // Capacitor (iOS/Android)
            const cap = typeof window !== 'undefined' ? window.Capacitor : null;
            if (cap && cap.Plugins && cap.Plugins.LocalNotifications) {
                cap.Plugins.LocalNotifications.schedule({
                    notifications: [{
                        id: Date.now(),
                        title: 'Kitu',
                        body: message,
                        smallIcon: 'ic_stat_icon'
                    }]
                }).catch(function () { });
                return;
            }
            // PWA en navegador
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                new Notification('Kitu', { body: message, icon: 'icons/icon-192.png' });
            }
        } catch (e) { /* silencioso */ }
    }

    async requestNotificationPermission() {
        try {
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
                return await Notification.requestPermission();
            }
        } catch (e) { }
        return Notification?.permission || 'unsupported';
    }

    markNotificationRead(notifId) {
        const notifications = this._state.notifications.map(n =>
            n.id === notifId ? { ...n, read: true } : n
        );
        this.set('notifications', notifications);
    }

    markAllNotificationsRead() {
        const notifications = this._state.notifications.map(n => ({ ...n, read: true }));
        this.set('notifications', notifications);
    }

    getUnreadCount() {
        return this._state.notifications.filter(n => !n.read).length;
    }

    // Chat
    async loadChatMessages(requestId) {
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const { data, error } = await this.supabase
                .from('chat_messages')
                .select('*')
                .eq('request_id', requestId)
                .order('created_at', { ascending: true });
            if (!error && data) {
                const chat = { ...this._state.chatMessages };
                chat[requestId] = data.map(m => ({
                    id: m.id,
                    sender: m.sender_id,
                    message: m.message,
                    timestamp: m.created_at
                }));
                this.set('chatMessages', chat);
            }
        }
    }

    async addChatMessage(requestId, sender, message) {
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const { error } = await this.supabase
                .from('chat_messages')
                .insert({
                    request_id: requestId,
                    sender_id: sender,
                    message: message
                });
            if (error) throw error;
        } else {
            const chat = { ...this._state.chatMessages };
            if (!chat[requestId]) chat[requestId] = [];
            chat[requestId].push({
                id: 'msg_' + Date.now(),
                sender,
                message,
                timestamp: new Date().toISOString()
            });
            this.set('chatMessages', chat);
        }
    }

    getChatMessages(requestId) {
        return this._state.chatMessages[requestId] || [];
    }

    // Ratings (cliente → profesional, y profesional → cliente)
    async addRating(requestId, targetId, stars, comment, targetRole) {
        if (targetRole === 'client') {
            // El profesional califica al cliente: guarda en la solicitud y en ratings
            if (window.CONFIG.DATABASE_MODE === 'supabase') {
                const { error } = await this.supabase
                    .from('service_requests')
                    .update({
                        client_rating: stars,
                        client_review: comment
                    })
                    .eq('id', requestId);
                if (error) throw error;
            }
            const rating = {
                id: 'rat_' + Date.now(),
                requestId,
                targetId,
                userId: this._state.user.id,
                stars,
                comment,
                targetRole: 'client',
                createdAt: new Date().toISOString()
            };
            const ratings = [...this._state.ratings, rating];
            this.set('ratings', ratings);
            this.updateRequest(requestId, { clientRating: stars, clientReview: comment });
            return;
        }

        // Cliente califica al profesional (comportamiento original)
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            const rating = {
                request_id: requestId,
                provider_id: targetId,
                user_id: this._state.user.id,
                stars,
                comment
            };
            const { error } = await this.supabase
                .from('service_requests')
                .update({
                    rating: stars,
                    review: comment
                })
                .eq('id', requestId);
            if (error) throw error;
        } else {
            const rating = {
                id: 'rat_' + Date.now(),
                requestId,
                providerId: targetId,
                userId: this._state.user.id,
                stars,
                comment,
                targetRole: 'provider',
                createdAt: new Date().toISOString()
            };
            const ratings = [...this._state.ratings, rating];
            this.set('ratings', ratings);
            this.updateRequest(requestId, { rating: stars, review: comment });
        }
    }

    getProviderRatings(providerId) {
        return this._state.ratings.filter(r => r.providerId === providerId);
    }

    getClientRatings(clientId) {
        return this._state.ratings.filter(r => r.targetRole === 'client' && r.targetId === clientId);
    }

    // ---- Disponibilidad del profesional ----
    isAvailable() {
        return this._state.user?.isAvailable !== false && this._state.user?.is_available !== false;
    }

    async setAvailability(available) {
        const user = { ...this._state.user, isAvailable: available };
        if (window.CONFIG.DATABASE_MODE === 'supabase' && !user.isDemo) {
            const { error } = await this.supabase
                .from('providers_details')
                .update({ is_available: available })
                .eq('id', user.id);
            if (error) throw error;
            user.is_available = available;
        } else {
            const users = this._getUsers();
            const idx = users.findIndex(u => u.id === user.id);
            if (idx !== -1) {
                users[idx] = user;
                localStorage.setItem('kitu_users', JSON.stringify(users));
            }
        }
        this.set('user', user);
        this.addNotification(available ? 'Estás disponible para recibir trabajos. 🟢' : 'Estás en pausa. No recibirás nuevos pedidos.', available ? 'success' : 'info');
        return user;
    }

    // ---- Búsqueda geográfica real (PostGIS / Supabase RPC) ----
    async fetchNearbyProviders(lat, lng, serviceId, radiusMeters) {
        if (window.CONFIG.DATABASE_MODE !== 'supabase' || !this.supabase) return null;
        try {
            const { data, error } = await this.supabase.rpc('get_nearby_providers', {
                search_lat: lat,
                search_lng: lng,
                radius_meters: radiusMeters || 10000,
                required_profession: serviceId
            });
            if (error) throw error;
            return data || [];
        } catch (e) {
            console.error('Error en búsqueda geográfica:', e);
            return null;
        }
    }

    // ---- Recordatorios de citas programadas ----
    getPendingReminders() {
        const now = Date.now();
        const reminded = this._state.remindedScheduled || {};
        const pending = [];
        this._state.requests.forEach(function (r) {
            if (r.scheduledAt && r.status === 'pending' && !reminded[r.id]) {
                const schedMs = new Date(r.scheduledAt).getTime();
                const delta = schedMs - now;
                if (delta > 0 && delta <= 60 * 60 * 1000) {
                    pending.push(r);
                }
            }
        });
        return pending;
    }

    markReminded(requestId) {
        this.set('remindedScheduled', { ...(this._state.remindedScheduled || {}), [requestId]: true });
    }

    // Favorites
    isFavorite(providerId) {
        return (this._state.favorites || []).includes(providerId);
    }

    toggleFavorite(providerId) {
        const favorites = (this._state.favorites || []).slice();
        const idx = favorites.indexOf(providerId);
        if (idx > -1) favorites.splice(idx, 1); else favorites.push(providerId);
        this.set('favorites', favorites);
        return favorites.includes(providerId);
    }

    getFavorites() {
        return (this._state.favorites || []).slice();
    }

    // Payment Methods
    getPaymentMethods() {
        return (this._state.paymentMethods || []).slice();
    }

    addPaymentMethod(method) {
        const list = this._state.paymentMethods || [];
        const newMethod = {
            id: 'pm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            ...method,
            createdAt: new Date().toISOString()
        };
        const paymentMethods = [...list, newMethod];
        this.set('paymentMethods', paymentMethods);
        this.addNotification('Método de pago agregado.', 'success');
        return newMethod;
    }

    removePaymentMethod(id) {
        this.set('paymentMethods', (this._state.paymentMethods || []).filter(m => m.id !== id));
    }

    getPaymentMethod(id) {
        return (this._state.paymentMethods || []).find(m => m.id === id);
    }

    // Address Book
    getAddressBook() {
        return (this._state.addressBook || []).slice();
    }

    addAddress(address) {
        const list = this._state.addressBook || [];
        const newAddress = {
            id: 'addr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            ...address,
            createdAt: new Date().toISOString()
        };
        const addressBook = [...list, newAddress];
        this.set('addressBook', addressBook);
        this.addNotification('Dirección guardada.', 'success');
        return newAddress;
    }

    updateAddress(id, updates) {
        this.set('addressBook', (this._state.addressBook || []).map(a =>
            a.id === id ? { ...a, ...updates } : a
        ));
    }

    removeAddress(id) {
        this.set('addressBook', (this._state.addressBook || []).filter(a => a.id !== id));
    }

    getAddress(id) {
        return (this._state.addressBook || []).find(a => a.id === id);
    }

    // Wallet / Earnings
    getWalletStats() {
        const userId = this._state.user?.id;
        const isProvider = this._state.role === 'provider';
        const myRequests = this._state.requests.filter(r =>
            isProvider ? r.providerId === userId : r.clientId === userId
        );

        const completed = myRequests.filter(r => r.status === 'completed');
        const active = myRequests.filter(r => ['pending', 'accepted', 'in_progress'].includes(r.status));

        const totalEarned = isProvider
            ? completed.reduce((sum, r) => sum + (Number(r.price) || 0), 0)
            : completed.reduce((sum, r) => sum + (Number(r.price) || 0), 0);

        const pendingBalance = active.reduce((sum, r) => sum + (Number(r.price) || 0), 0);

        const totalWithdrawn = (this._state.withdrawals || [])
            .filter(w => w.userId === userId && w.status !== 'cancelled')
            .reduce((sum, w) => sum + (Number(w.amount) || 0), 0);

        return {
            totalJobs: completed.length,
            activeJobs: active.length,
            totalEarned,
            pendingBalance,
            availableBalance: isProvider ? Math.max(0, totalEarned - totalWithdrawn) : 0,
            totalWithdrawn,
            avgRating: this._state.user?.rating || 5.0,
            transactions: completed.slice().reverse()
        };
    }

    // ---- Retiros de ganancias ----
    getWithdrawals() {
        const userId = this._state.user?.id;
        return (this._state.withdrawals || [])
            .filter(w => w.userId === userId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    async requestWithdrawal(amount, method) {
        const stats = this.getWalletStats();
        if (this._state.role !== 'provider') throw new Error('Solo los profesionales pueden retirar ganancias.');
        if (!amount || amount <= 0) throw new Error('Ingresa un monto válido.');
        if (amount > stats.availableBalance) throw new Error('El monto supera tu balance disponible.');

        const withdrawal = {
            id: 'wd_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            userId: this._state.user.id,
            amount,
            method,
            status: 'processing',
            createdAt: new Date().toISOString()
        };
        this.set('withdrawals', [withdrawal, ...(this._state.withdrawals || [])]);
        this.addNotification('Solicitud de retiro por ' + formatCurrencySafe(amount) + ' en proceso.', 'info');
        return withdrawal;
    }

    // ---- Cupones ----
    getCoupons() {
        return (this._state.coupons || []).slice();
    }

    redeemCoupon(code) {
        code = (code || '').trim().toUpperCase();
        if (!code) throw new Error('Ingresa un código de cupón.');
        const existing = (this._state.coupons || []).find(c => c.code === code);
        if (existing) throw new Error('Ese cupón ya fue agregado.');
        if (this._state.user?.id && code === this.getReferralCode()) throw new Error('No puedes usar tu propio código de referido.');

        // Cupones de sistema + código de referido de otro usuario
        const systemCoupons = {
            KITU10: { discount: 10, type: 'percent', label: '10% de descuento' },
            KITU25: { discount: 25, type: 'percent', label: '25% de descuento' },
            BIENVENIDO: { discount: 50, type: 'amount', label: '50 de descuento' },
            AMIGO: { discount: 15, type: 'percent', label: '15% de descuento' }
        };

        let coupon = systemCoupons[code] ? { code, ...systemCoupons[code] } : null;

        // Códigos de referido de otros usuarios (formato REF-XXXX)
        if (!coupon && code.startsWith('REF-')) {
            const users = this._getUsers().filter(u => u.id !== this._state.user?.id);
            const refUser = users.find(u => (u.referralCode || '').toUpperCase() === code);
            if (refUser) {
                coupon = { code, discount: 10, type: 'percent', label: '10% por referido de ' + refUser.name };
            }
        }

        if (!coupon) throw new Error('Cupón no válido o expirado.');

        const newCoupon = {
            id: 'cpn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            ...coupon,
            used: false,
            createdAt: new Date().toISOString()
        };
        this.set('coupons', [...(this._state.coupons || []), newCoupon]);
        this.addNotification('Cupón ' + code + ' agregado: ' + coupon.label + '.', 'success');
        return newCoupon;
    }

    calculateCouponDiscount(code, baseAmount) {
        const coupon = (this._state.coupons || []).find(c => c.code === code && !c.used);
        if (!coupon) return 0;
        const discount = coupon.type === 'percent'
            ? Math.round((baseAmount * coupon.discount) / 100)
            : Math.min(coupon.discount, baseAmount);
        return discount;
    }

    useCoupon(code, requestId) {
        this.set('coupons', (this._state.coupons || []).map(c =>
            c.code === code ? { ...c, used: true, usedOn: requestId, usedAt: new Date().toISOString() } : c
        ));
    }

    // ---- Referidos ----
    getReferralCode() {
        const user = this._state.user;
        if (!user) return '';
        if (user.referralCode) return user.referralCode;
        const code = 'REF-' + (user.id || 'USER').replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase();
        if (window.CONFIG.DATABASE_MODE === 'supabase') {
            this.supabase?.from('profiles').update({ referral_code: code }).eq('id', user.id).then(() => { }).catch(() => { });
        }
        const updated = { ...user, referralCode: code };
        this.set('user', updated);
        const users = this._getUsers();
        const idx = users.findIndex(u => u.id === user.id);
        if (idx !== -1) { users[idx] = updated; localStorage.setItem('kitu_users', JSON.stringify(users)); }
        return code;
    }

    getReferralStats() {
        const code = this.getReferralCode();
        const referrals = (this._state.referrals || []).filter(r => r.referrerId === this._state.user?.id);
        return {
            code,
            total: referrals.length,
            pending: referrals.filter(r => r.status === 'pending').length,
            rewarded: referrals.filter(r => r.status === 'rewarded').length
        };
    }

    addReferral(email) {
        const referral = {
            id: 'ref_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            referrerId: this._state.user?.id,
            email,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        this.set('referrals', [...(this._state.referrals || []), referral]);
        this.addNotification('Invitación enviada a ' + email + '. Cuando se registre, ganarás 10% de descuento.', 'success');
        return referral;
    }

    // ---- Verificación de profesional ----
    requestVerification() {
        const user = this._state.user;
        if (!user || user.role !== 'provider') return;
        const updated = { ...user, verificationRequested: true };
        this.set('user', updated);
        this.addNotification('Solicitud de verificación enviada. Revisaremos tus documentos.', 'info');
        return updated;
    }

    isUserVerified() {
        const user = this._state.user;
        if (!user) return false;
        if (user.isVerified || user.is_verified) return true;
        const profile = this.getProProfile(user.id);
        return !!(profile && profile.status === 'verified');
    }

    // ---- Kitu Pro: solicitudes, documentos y verificación ----
    getProProfile(userId) {
        const all = this._state.proProfiles || {};
        return userId ? (all[userId] || null) : null;
    }

    saveProProfile(userId, profile) {
        if (!userId) return null;
        const all = { ...(this._state.proProfiles || {}), [userId]: profile };
        this.set('proProfiles', all);
        return profile;
    }

    activateProAccount(profile) {
        const user = this._state.user;
        if (!user) return null;
        const updated = {
            ...user,
            role: 'provider',
            professions: (profile && profile.professions ? profile.professions : (user.professions || [])).slice(),
            ratePerHour: (profile && profile.ratePerHour) || user.ratePerHour || 0,
            description: (profile && profile.description) || user.description || '',
            verificationRequested: false
        };
        // Mantener sincronizada la lista local de usuarios cuando el registro es local
        try {
            const users = this._getUsers();
            const idx = users.findIndex(u => u.id === updated.id);
            if (idx !== -1) {
                users[idx] = { ...users[idx], ...updated };
                localStorage.setItem('kitu_users', JSON.stringify(users));
            }
        } catch (e) { }
        this.update({ user: updated, role: 'provider' });
        this.addNotification('¡Tu cuenta Pro fue aprobada! Ya puedes recibir solicitudes.', 'success');
        return updated;
    }
}

const store = new Store();
store.CONFIG = window.CONFIG;
store.getActiveSettings = window.getActiveSettings;
if (typeof window !== 'undefined') {
    window.store = store;
}

// Helper de formato seguro (evita dependencia circular con app.js)
function formatCurrencySafe(amount) {
    try {
        const settings = window.getActiveSettings();
        if (settings && typeof settings.translations.currency_format === 'function') {
            return settings.translations.currency_format(amount);
        }
    } catch (e) { }
    return '$' + (Number(amount) || 0);
}

})();

// ============================================
// KITU v3 - Premium App Store Quality
// 20 Improvements Integrated
// ============================================

const CONFIG = window.store?.CONFIG;
const getActiveSettings = () => window.store?.getActiveSettings();

function formatCurrency(amount) {
    const settings = getActiveSettings();
    if (settings && settings.translations && typeof settings.translations.currency_format === 'function') {
        return settings.translations.currency_format(amount);
    }
    return '$' + amount;
}

// ============================================
// DATA
// ============================================

const SERVICES = [
    { id: 'plumbing', title: 'Fontanería', icon: '🚰', desc: 'Fugas, tuberías y drenaje.', color: '#3b82f6' },
    { id: 'electrician', title: 'Electricidad', icon: '⚡', desc: 'Cortocircuitos y cableado.', color: '#f59e0b' },
    { id: 'construction', title: 'Construcción', icon: '🏗️', desc: 'Albañilería y remodelación.', color: '#ef4444' },
    { id: 'cleaning', title: 'Limpieza', icon: '🧹', desc: 'Hogar y oficinas.', color: '#10b981' },
    { id: 'tech', title: 'Programación', icon: '💻', desc: 'Web, apps y soporte.', color: '#8b5cf6' },
    { id: 'repair', title: 'Reparaciones', icon: '🛠️', desc: 'Línea blanca y muebles.', color: '#ec4899' },
    { id: 'painting', title: 'Pintura', icon: '🎨', desc: 'Interior y exterior.', color: '#06b6d4' },
    { id: 'gardening', title: 'Jardinería', icon: '🌿', desc: 'Poda, riego y diseño.', color: '#22c55e' }
];

// ============================================
// KITU PRO — PROFESIONES, DOCUMENTOS Y REQUISITOS
// ============================================

const PRO_COMMON_DOCS = [
    { id: 'ine', title: 'Identificación oficial (INE)', hint: 'Frente y reverso, vigente', icon: 'idCard' },
    { id: 'address', title: 'Comprobante de domicilio', hint: 'No mayor a 3 meses (agua, luz o gas)', icon: 'fileText' },
    { id: 'selfie', title: 'Selfie de verificación', hint: 'Tu rostro con buena luz, sin gorra ni lentes', icon: 'camera' },
    { id: 'bank', title: 'Cuenta bancaria (CLABE)', hint: 'Carátula o estado de cuenta con tu CLABE', icon: 'banknote' }
];

const PRO_DRIVER_DOCS = [
    { id: 'license', title: 'Licencia de conducir', hint: 'Vigente, tipo A o B · frente y reverso', icon: 'idCard' },
    { id: 'circulation', title: 'Tarjeta de circulación', hint: 'Vigente y a tu nombre o con carta de autorización', icon: 'fileText' },
    { id: 'insurance', title: 'Póliza de seguro del vehículo', hint: 'Responsabilidad civil o cobertura amplia', icon: 'shield' },
    { id: 'verification', title: 'Verificación vehicular', hint: 'Constancia vigente del semestre en curso', icon: 'checkCircle' },
    { id: 'vehiclePhoto', title: 'Fotos de tu vehículo', hint: 'Frente, trasera, placas y tablero', icon: 'carFront' }
];

const PRO_TRADE_META = {
    plumbing: { minExp: 1, certTitle: 'Certificado de plomería o fontanería', certHint: 'Constancia de competencias o curso avalado', toolLabel: 'Herramientas de plomería' },
    electrician: { minExp: 2, certTitle: 'Certificado eléctrico', certHint: 'Constancia NOM-001-SEDE o de competencias laborales', toolLabel: 'Herramientas eléctricas y multímetro' },
    construction: { minExp: 2, certTitle: 'Constancia de albañilería', certHint: 'Constancia de estudios o experiencia comprobable', toolLabel: 'Herramientas de obra' },
    cleaning: { minExp: 1, certTitle: 'Constancia de capacitación', certHint: 'Curso de limpieza o carta de recomendación laboral', toolLabel: 'Equipo y productos de limpieza' },
    tech: { minExp: 2, certTitle: 'Título o certificación en sistemas', certHint: 'Título profesional o certificación (AWS, Cisco, etc.)', toolLabel: 'Equipo de cómputo propio', extraDoc: { id: 'portfolio', title: 'Portafolio o CV', hint: 'PDF o enlace con proyectos recientes', icon: 'briefcase' } },
    repair: { minExp: 1, certTitle: 'Certificado técnico', certHint: 'Constancia en reparación de línea blanca o electrodomésticos', toolLabel: 'Herramientas de reparación' },
    painting: { minExp: 1, certTitle: 'Certificado en pintura y acabados', certHint: 'Constancia de curso o capacitación', toolLabel: 'Herramientas de pintura' },
    gardening: { minExp: 1, certTitle: 'Certificado en jardinería', certHint: 'Constancia de poda, riego o diseño de jardines', toolLabel: 'Herramientas de jardinería' }
};

const PRO_DRIVER = {
    id: 'driver', title: 'Conductor', subtitle: 'Kitu Viajes', icon: 'carFront', color: '#0a84ff', track: 'driver',
    desc: 'Maneja tu auto y recibe solicitudes de viaje cuando tú quieras.',
    summary: ['Auto 4 puertas, modelo 2016 o más reciente', 'Licencia y tarjeta de circulación vigentes', 'Seguro y verificación al día', 'INE y selfie de verificación']
};

const PRO_TRADES = SERVICES.map(function (s) {
    var meta = PRO_TRADE_META[s.id] || { minExp: 1, certTitle: 'Certificado del oficio', certHint: 'Constancia o certificado', toolLabel: 'Herramientas propias' };
    return {
        id: s.id, title: s.title, subtitle: 'Oficio y técnica', icon: serviceIconName(s.id), color: s.color, track: 'tech',
        desc: s.desc, minExp: meta.minExp, certTitle: meta.certTitle, certHint: meta.certHint,
        toolLabel: meta.toolLabel, extraDoc: meta.extraDoc || null,
        summary: [
            meta.certTitle,
            meta.minExp === 1 ? 'Experiencia mínima de 1 año' : 'Experiencia mínima de ' + meta.minExp + ' años',
            meta.toolLabel,
            'INE y comprobante de domicilio'
        ]
    };
});

const PRO_PROFESSIONS = [PRO_DRIVER].concat(PRO_TRADES);

const MOCK_PROFESSIONALS = [
    { id: 'pro_001', name: 'Carlos Mendoza', avatar: '👷', professions: ['plumbing', 'repair'], rating: 4.8, totalJobs: 127, ratePerHour: 250, description: 'Fontanero certificado con 10 años de experiencia en instalaciones residenciales.', lat: 19.4326, lng: -99.1332, distance: 1.2, isVerified: true, isAvailable: true },
    { id: 'pro_002', name: 'Ana García', avatar: '👩‍🔧', professions: ['electrician'], rating: 4.9, totalJobs: 89, ratePerHour: 300, description: 'Ingeniera eléctrica especializada en instalaciones domésticas y comerciales.', lat: 19.4280, lng: -99.1400, distance: 2.1, isVerified: true, isAvailable: true },
    { id: 'pro_003', name: 'Roberto Jiménez', avatar: '👨‍🏭', professions: ['construction', 'painting'], rating: 4.6, totalJobs: 203, ratePerHour: 350, description: 'Maestro de obra con experiencia en remodelaciones completas y acabados finos.', lat: 19.4350, lng: -99.1250, distance: 0.8, isVerified: true, isAvailable: true },
    { id: 'pro_004', name: 'María López', avatar: '👩‍💻', professions: ['tech'], rating: 5.0, totalJobs: 45, ratePerHour: 500, description: 'Desarrolladora full-stack. Creo sitios web, apps móviles y automatizaciones.', lat: 19.4400, lng: -99.1500, distance: 3.4, isVerified: true, isAvailable: true },
    { id: 'pro_005', name: 'José Hernández', avatar: '🧔', professions: ['cleaning', 'gardening'], rating: 4.7, totalJobs: 310, ratePerHour: 180, description: 'Servicio integral de limpieza y mantenimiento de jardines residenciales.', lat: 19.4290, lng: -99.1280, distance: 1.5, isVerified: false, isAvailable: false },
    { id: 'pro_006', name: 'Luis Ramírez', avatar: '👨‍🔧', professions: ['repair', 'plumbing', 'electrician'], rating: 4.5, totalJobs: 178, ratePerHour: 220, description: 'Técnico multifacético. Reparo electrodomésticos, plomería y electricidad básica.', lat: 19.4310, lng: -99.1380, distance: 1.8, isVerified: false, isAvailable: true },
    { id: 'pro_007', name: 'Fernanda Torres', avatar: '👩‍🎨', professions: ['painting', 'construction'], rating: 4.9, totalJobs: 67, ratePerHour: 280, description: 'Especialista en pintura decorativa, murales y acabados texturizados.', lat: 19.4370, lng: -99.1420, distance: 2.5, isVerified: true, isAvailable: false },
    { id: 'pro_008', name: 'Miguel Ángel Ruiz', avatar: '🧑‍🏫', professions: ['tech', 'electrician'], rating: 4.8, totalJobs: 92, ratePerHour: 450, description: 'Ingeniero en sistemas. Redes, cámaras de seguridad e instalaciones inteligentes.', lat: 19.4260, lng: -99.1350, distance: 2.0, isVerified: true, isAvailable: true }
];

const URGENCY_OPTIONS = [
    { id: 'low', label: 'Puede esperar', icon: '🟢', desc: 'En los próximos días' },
    { id: 'normal', label: 'Normal', icon: '🟡', desc: 'Hoy o mañana' },
    { id: 'urgent', label: 'Urgente', icon: '🔴', desc: 'Lo antes posible' }
];

const STATUS_LABELS = {
    pending: { label: 'Buscando', color: '#f59e0b', icon: '⏳' },
    accepted: { label: 'En camino', color: '#3b82f6', icon: '🚗' },
    in_progress: { label: 'En progreso', color: '#8b5cf6', icon: '🔧' },
    completed: { label: 'Completado', color: '#10b981', icon: '✅' },
    cancelled: { label: 'Cancelado', color: '#ef4444', icon: '❌' }
};

const CHAT_RESPONSES = [
    'Perfecto, voy en camino. Llegaré en unos 15 minutos.',
    '¿Me puedes compartir una foto del problema?',
    'Entendido, llevo todas las herramientas necesarias.',
    'Ya estoy cerca de tu ubicación.',
    'Necesitaré unos materiales adicionales, ¿hay ferretería cerca?',
    'El trabajo tomará aproximadamente 2 horas.',
    'Listo, ya terminé. ¿Podrías revisar que todo quede bien?'
];

// ============================================
// ICONOGRAFÍA SVG (estilo SF Symbols)
// ============================================

const APP_ICON_PATHS = {
    dot: '<circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
    home: '<path d="m3 10.2 9-7 9 7"/><path d="M5.2 9v10.2a1.3 1.3 0 0 0 1.3 1.3h11a1.3 1.3 0 0 0 1.3-1.3V9"/><path d="M9.6 20.5v-5.6h4.8v5.6"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    carFront: '<path d="M11 4.5 8.7 3.8a1 1 0 0 0-1.3.7L6.6 7"/><path d="M13 4.5l2.3-.7a1 1 0 0 1 1.3.7l.8 2.5"/><path d="M4 12 5.6 8.9A2 2 0 0 1 7.4 7.8h9.2a2 2 0 0 1 1.8 1.1L20 12"/><rect x="3" y="11.5" width="18" height="5.8" rx="2"/><path d="M5.8 14.4h2.2M16 14.4h2.2"/><path d="M6.2 17.3v1.9M17.8 17.3v1.9"/>',
    van: '<path d="M4 16.8V9a2.5 2.5 0 0 1 2.5-2.5h7.7c.7 0 1.4.3 1.9.8l3.4 3.6c.3.4.5.9.5 1.4v4.5"/><path d="M4 12.2h16"/><path d="M6.5 9.4h6"/><path d="M4 16.8h1.8M9.2 16.8h5.6M18.2 16.8H20"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
    droplet: '<path d="M12 3.2S6 9.2 6 14a6 6 0 0 0 12 0c0-4.8-6-10.8-6-10.8Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    bolt: '<path d="M13 2.8 4.8 13.2h5.7L9.7 21.2 18.2 10.6h-5.7L13 2.8Z"/>',
    hardHat: '<path d="M4 16.2a8 8 0 0 1 16 0"/><rect x="2.5" y="16" width="19" height="2.8" rx="1.2"/><path d="M9.8 4.8h4.4v4.4H9.8z"/>',
    sparkles: '<path d="m11 3.5 1.7 5.1 5.1 1.7-5.1 1.7L11 17.1l-1.7-5.1L4.2 10.3l5.1-1.7L11 3.5Z"/><path d="m18.8 14.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.6 5.2l-3.2 13.6"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    paintbrush: '<path d="M18.4 2.6a2 2 0 0 1 2.8 2.8L12 14.6l-2.8-2.8L18.4 2.6Z"/><path d="M7.6 13.6c-2 .5-2.6 2.4-2.6 4-1 .5-2 1-2.5 2 3 .5 6 0 7.5-1.5 1-1 1-2.3.3-3.2"/>',
    leaf: '<path d="M20 4c-9 0-14 5-14 12 0 1.7.4 3 1 4 1-6 5-9 10-10-4 2-7 5-8 10 6 1 11-3 11-16Z"/>',
    plane: '<path d="M10.5 13.5 3 11.2V9l7.5 1.7V4.5a1.5 1.5 0 0 1 3 0v6.2L21 9v2.2l-7.5 2.3v4.2l2.5 1.8V21l-4-1.2L8 21v-1.5l2.5-1.8Z"/>',
    landmark: '<path d="m3 9 9-5 9 5"/><path d="M5.5 10v7.5M9.8 10v7.5M14.2 10v7.5M18.5 10v7.5"/><path d="M3 20.5h18"/>',
    shoppingBag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    tree: '<path d="M12 3 6.5 10.5h3L5.5 16h13L14.5 10.5h3L12 3Z"/><path d="M12 16v5"/>',
    building: '<path d="M4 20.5V5l8-2.5v18"/><path d="M12 9h8v11.5"/><path d="M2.5 20.5h19"/><path d="M7 8h2M7 12h2M7 16h2M15 12.5h2M15 16.5h2"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18h1.4a2 2 0 0 0 0-4h-.9a1.5 1.5 0 0 1 0-3h3.7A5.3 5.3 0 0 0 21 8.7C20.6 5.5 16.8 3 12 3Z"/><circle cx="7.6" cy="11.4" r="1"/><circle cx="10.2" cy="7.4" r="1"/><circle cx="15" cy="7.6" r="1"/>',
    graduation: '<path d="m2.5 9 9.5-5 9.5 5L12 14 2.5 9Z"/><path d="M6.5 11.4V16c1.5 1.4 3.4 2.2 5.5 2.2s4-.8 5.5-2.2v-4.6"/><path d="M21.5 9v5"/>',
    pin: '<path d="M12 21s7-5.5 7-11.2A7 7 0 0 0 5 9.8C5 15.5 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    locate: '<circle cx="12" cy="12" r="6.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M12 2.5v3.1M12 18.4v3.1M2.5 12h3.1M18.4 12h3.1"/>',
    arrowLeft: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    shield: '<path d="M12 3 5 5.8v5.4c0 4.6 2.9 8.3 7 9.8 4.1-1.5 7-5.2 7-9.8V5.8L12 3Z"/>',
    shieldCheck: '<path d="M12 3 5 5.8v5.4c0 4.6 2.9 8.3 7 9.8 4.1-1.5 7-5.2 7-9.8V5.8L12 3Z"/><path d="m9.1 11.8 2 2 3.9-4.1"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V3.2h6v1.3"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4.5"/>',
    map: '<path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.6 20.2c1.1-3.5 3.9-5.4 7.4-5.4s6.3 1.9 7.4 5.4"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',
    creditCard: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18"/><path d="M7 14.5h4"/>',
    ticket: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v1.7a2.8 2.8 0 0 0 0 5.6v1.7a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-1.7a2.8 2.8 0 0 0 0-5.6V7.5Z"/><path d="M14.5 7.2v1.4M14.5 11.3v1.4M14.5 15.4v1.4"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1.2"/><path d="M5 12v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12"/><path d="M12 8v12.5"/><path d="M12 8C10.5 4.2 6.2 4 6.2 6.4 6.2 8 9 8 12 8Zm0 0c1.5-3.8 5.8-4 5.8-1.6C17.8 8 15 8 12 8Z"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5v-9Z"/><path d="M4 9.5h13.5a1.5 1.5 0 0 1 1.5 1.5v5"/><circle cx="16.3" cy="13.4" r="1.1" fill="currentColor" stroke="none"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.3"/><path d="M3.5 4.2v4.1h4.1"/><path d="M12 7.8V12l2.8 1.9"/>',
    logout: '<path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10"/><path d="m14.5 8 4 4-4 4M9.5 12h8.8"/>',
    phone: '<path d="M21 16.4v2.6a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.7-2.7 17.5 17.5 0 0 1-5.4-5.4A17.8 17.8 0 0 1 3.2 5a1.8 1.8 0 0 1 1.8-2h2.6A1.8 1.8 0 0 1 9.4 4.5c.1.9.3 1.8.6 2.6a1.8 1.8 0 0 1-.4 1.9L8.5 10.1a14.4 14.4 0 0 0 5.4 5.4l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.7.5 2.6.6a1.8 1.8 0 0 1 1.5 1.8Z"/>',
    message: '<path d="M20.5 11.5a8.2 8.2 0 0 1-12 7.2L4 19.8l1.3-4.2A8.2 8.2 0 1 1 20.5 11.5Z"/>',
    share: '<path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v7A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 17.5 10H16"/><path d="M12 15V3.5M8.5 7 12 3.5 15.5 7"/>',
    printer: '<path d="M7 9V4.5h10V9"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14v5.5h10V14"/><path d="M7 17.2h10"/>',
    refresh: '<path d="M20 4.5v5.5h-5.5"/><path d="M19.1 14.8A8 8 0 1 1 17.4 6.6L20 10"/>',
    check: '<path d="m5 12.6 4.6 4.6L19 7.4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l3 1.9"/>',
    route: '<circle cx="6" cy="18" r="2.1"/><circle cx="18" cy="6" r="2.1"/><path d="M8.1 18H15a3.2 3.2 0 0 0 0-6.4H9a3.2 3.2 0 0 1 0-6.4h6.9"/>',
    turn: '<path d="M16 4.5v5.7a4 4 0 0 1-4 4H6"/><path d="m9.5 10.5-4 3.7 4 3.8"/>',
    navigation: '<path d="m12 2.8 6.4 17.8-6.4-4-6.4 4L12 2.8Z"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.3M12 17.2v.2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.5M6.2 7.2A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5c1.2 0 2.3-.2 3.3-.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    star: '<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.1 6.6 20l1.1-6.1L3.2 9.6l6.1-.8L12 3.2Z"/>',
    starFill: '<path fill="currentColor" stroke="none" d="m12 3.2 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.1 6.6 20l1.1-6.1L3.2 9.6l6.1-.8L12 3.2Z"/>',
    receipt: '<path d="M6 3.5h12v17l-2.2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 20.5v-17Z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5-5.4"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor" stroke="none"/>',
    lifeBuoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="m5.6 5.6 3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
    forward: '<path d="m5 6 6 6-6 6M13 6l6 6-6 6"/>',
    banknote: '<rect x="2.5" y="6.5" width="19" height="11" rx="2.5"/><circle cx="12" cy="12" r="2.4"/><path d="M6 9.6v.01M18 14.4v.01"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.8h17M8 3v3.6M16 3v3.6"/>',
    camera: '<path d="M4 8.5h2.6l1.4-2h8l1.4 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V10A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.8" r="3.2"/>',
    pause: '<rect x="6.5" y="4.5" width="3.8" height="15" rx="1.2"/><rect x="13.7" y="4.5" width="3.8" height="15" rx="1.2"/>',
    arrowDown: '<path d="M12 4.5v15M6 13.5l6 6 6-6"/>',
    arrowUp: '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>',
    send: '<path d="M20.5 3.5 3.5 10.4l6.6 2.9 2.9 6.6L20.5 3.5Z"/><path d="m10.1 13.3 4.6-4.6"/>',
    idCard: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><circle cx="8" cy="11" r="1.8"/><path d="M5.2 16c.5-1.3 1.6-2 2.8-2s2.3.7 2.8 2"/><path d="M14 10h4.5M14 13h4.5M14 16h2.8"/>',
    fileText: '<path d="M6.5 2.8h7.2l4.8 4.7v10.7a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2Z"/><path d="M13.5 2.8v4.9h5"/><path d="M8.5 12h7M8.5 15.5h5"/>',
    upload: '<path d="M12 15.8V4.5M7.8 8.5 12 4.3l4.2 4.2"/><path d="M4.5 14.8v3.2a1.8 1.8 0 0 0 1.8 1.8h11.4a1.8 1.8 0 0 0 1.8-1.8v-3.2"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7"/><path d="M3 12.5h18"/><path d="M10.5 12.5v2h3v-2"/>',
    chevronDown: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>'
};

function appIcon(name, cls, extraAttrs) {
    var path = APP_ICON_PATHS[name] || APP_ICON_PATHS.dot;
    return '<svg class="app-icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extraAttrs ? ' ' + extraAttrs : '') + '>' + path + '</svg>';
}

function serviceIconName(id) {
    var map = { plumbing: 'droplet', electrician: 'bolt', construction: 'hardHat', cleaning: 'sparkles', tech: 'code', repair: 'wrench', painting: 'paintbrush', gardening: 'leaf', driver: 'carFront' };
    return map[id] || 'wrench';
}

// ---- Helpers de Kitu Pro ----
function proEscape(value) {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function proProfession(id) {
    return PRO_PROFESSIONS.find(function (p) { return p.id === id; }) || null;
}

function proTradeDoc(prof) {
    return { id: 'cert_' + prof.id, title: prof.certTitle, hint: prof.certHint, icon: 'fileText' };
}

function proDocsFor(profIds) {
    var ids = profIds || [];
    var docs = PRO_COMMON_DOCS.slice();
    if (ids.indexOf('driver') !== -1) docs = docs.concat(PRO_DRIVER_DOCS);
    ids.forEach(function (pid) {
        if (pid === 'driver') return;
        var prof = proProfession(pid);
        if (!prof) return;
        docs.push(proTradeDoc(prof));
        if (prof.extraDoc) docs.push(prof.extraDoc);
    });
    return docs;
}

function proVehicleOk(data) {
    var year = parseInt((data && data.vehicle && data.vehicle.year) || 0, 10);
    return year >= 2016;
}

function proYears(data) {
    return parseInt((data && data.experienceYears) || 0, 10) || 0;
}

function proProfessionLines(profId, data) {
    var prof = proProfession(profId);
    if (!prof) return { prof: null, lines: [], ok: 0, total: 0, done: true };
    var docs = (data && data.docs) || {};
    var years = proYears(data);
    var lines = [];
    if (profId === 'driver') {
        lines.push({ label: 'Auto 4 puertas, modelo 2016 o más reciente', ok: proVehicleOk(data) });
        lines.push({ label: 'Licencia de conducir vigente', ok: !!docs.license });
        lines.push({ label: 'Tarjeta de circulación', ok: !!docs.circulation });
        lines.push({ label: 'Póliza de seguro del vehículo', ok: !!docs.insurance });
        lines.push({ label: 'Verificación vehicular', ok: !!docs.verification });
    } else {
        lines.push({ label: prof.certTitle, ok: !!docs['cert_' + prof.id] });
        if (prof.extraDoc) lines.push({ label: prof.extraDoc.title, ok: !!docs[prof.extraDoc.id] });
        lines.push({ label: 'Experiencia mínima: ' + prof.minExp + (prof.minExp === 1 ? ' año' : ' años'), ok: years >= prof.minExp });
        lines.push({ label: prof.toolLabel, ok: !!(data && data.hasTools) });
    }
    var ok = lines.filter(function (l) { return l.ok; }).length;
    return { prof: prof, lines: lines, ok: ok, total: lines.length, done: ok === lines.length };
}

function proProgress(profIds, data) {
    var ids = (profIds || []).filter(function (id) { return !!proProfession(id); });
    var docs = proDocsFor(ids);
    var docsData = (data && data.docs) || {};
    var docsOk = docs.filter(function (d) { return !!docsData[d.id]; }).length;
    var nonDoc = [];
    ids.forEach(function (pid) {
        if (pid === 'driver') {
            nonDoc.push({ label: 'Auto modelo 2016 o más reciente', ok: proVehicleOk(data) });
        } else {
            var prof = proProfession(pid);
            nonDoc.push({ label: 'Experiencia mínima: ' + prof.minExp + (prof.minExp === 1 ? ' año' : ' años'), ok: proYears(data) >= prof.minExp });
            nonDoc.push({ label: prof.toolLabel, ok: !!(data && data.hasTools) });
        }
    });
    var nonDocOk = nonDoc.filter(function (l) { return l.ok; }).length;
    var total = docs.length + nonDoc.length;
    var done = docsOk + nonDocOk;
    return {
        docs: docs, docsTotal: docs.length, docsOk: docsOk,
        nonDoc: nonDoc, nonDocTotal: nonDoc.length, nonDocOk: nonDocOk,
        total: total, done: done, pct: total ? Math.round(done * 100 / total) : 0
    };
}

function proBlankDraft() {
    return {
        professions: [],
        vehicle: { brand: '', model: '', year: '', plate: '', color: '', classId: 'go' },
        experienceYears: '',
        hasTools: false,
        portfolio: '',
        ratePerHour: '',
        description: '',
        docs: {},
        accepted: false
    };
}

function proDraftFrom(user, profile, preset) {
    var d = proBlankDraft();
    if (profile) {
        d.professions = (profile.professions || []).slice();
        if (profile.vehicle) d.vehicle = Object.assign({}, d.vehicle, profile.vehicle);
        if (profile.experienceYears !== undefined && profile.experienceYears !== null) d.experienceYears = String(profile.experienceYears);
        d.hasTools = !!profile.hasTools;
        d.portfolio = profile.portfolio || '';
        d.ratePerHour = profile.ratePerHour ? String(profile.ratePerHour) : '';
        d.description = profile.description || '';
        d.docs = Object.assign({}, profile.docs || {});
    } else if (user && user.role === 'provider') {
        d.professions = (user.professions || []).filter(function (id) { return !!proProfession(id); });
        d.ratePerHour = user.ratePerHour ? String(user.ratePerHour) : '';
        d.description = user.description || '';
    }
    if (preset === 'driver' && d.professions.indexOf('driver') === -1) d.professions.unshift('driver');
    return d;
}

function isDemoProUser(user) {
    return !!(user && (user.isDemo || user.isAdmin || String(user.id || '').indexOf('user_') === 0));
}

function formatProDate(iso) {
    if (!iso) return '';
    try {
        return new Date(iso).toLocaleDateString(getActiveSettings().locale, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return ''; }
}

function proRideClassLabel(classId) {
    var classes = (getActiveSettings().ridePricing && getActiveSettings().ridePricing.classes) || [];
    var found = classes.find(function (c) { return c.id === classId; });
    return found ? found.name : 'Kitu Go';
}

function proRideClassDesc(classId) {
    var classes = (getActiveSettings().ridePricing && getActiveSettings().ridePricing.classes) || [];
    var found = classes.find(function (c) { return c.id === classId; });
    return found ? found.desc : 'Económico · hasta 4 pasajeros';
}

function proReqPreviewHTML(profIds) {
    var ids = (profIds || []).filter(function (id) { return !!proProfession(id); });
    if (!ids.length) {
        return '<div class="pro-req-hint">' + appIcon('info') + '<span>Selecciona una opción para ver los requisitos que te pediremos.</span></div>';
    }
    var html = '<div class="pro-req-preview-head">' + appIcon('clipboard') + '<span>Requisitos que te pediremos</span></div>';
    ids.forEach(function (pid) {
        var p = proProfession(pid);
        html += '<div class="pro-req-preview-group">' +
            '<div class="pro-req-preview-title"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</div>' +
            '<div class="pro-req-chips">' + p.summary.map(function (s) {
                return '<span class="pro-req-chip">' + appIcon('check') + '<span>' + s + '</span></span>';
            }).join('') + '</div></div>';
    });
    return html;
}

function placeIconName(place) {
    var map = { airport: 'plane', centro: 'landmark', center: 'landmark', polanco: 'shoppingBag', condesa: 'tree', reforma: 'building', coyoacan: 'palette', santafe: 'building', unam: 'graduation', north: 'pin', south: 'pin' };
    return map[(place && place.id) || ''] || 'pin';
}

var PLACE_TONE_COLORS = {
    airport: '#0a84ff', centro: '#ff9f0a', center: '#0a84ff', polanco: '#ff375f', condesa: '#30d158',
    reforma: '#bf5af2', coyoacan: '#ffd60a', santafe: '#64d2ff', unam: '#5e5ce6', north: '#5e5ce6', south: '#30d158'
};
function placeToneColor(place) {
    return PLACE_TONE_COLORS[(place && place.id) || ''] || '#0a84ff';
}

function rideClassIconName(classId) {
    if (classId === 'comfort') return 'carFront';
    if (classId === 'xl') return 'van';
    return 'car';
}

function rideStatusIconName(status) {
    var map = { searching: 'search', assigned: 'car', arriving: 'navigation', in_progress: 'route', completed: 'check', cancelled: 'x' };
    return map[status] || 'car';
}

function statusIconName(status) {
    var map = { pending: 'clock', accepted: 'car', in_progress: 'wrench', completed: 'checkCircle', cancelled: 'xCircle' };
    return map[status] || 'clock';
}

function hexToRgba(hex, alpha) {
    var h = String(hex || '#0a84ff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 0;
    var g = parseInt(h.slice(2, 4), 16) || 0;
    var b = parseInt(h.slice(4, 6), 16) || 0;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
}

function getInitials(name) {
    var parts = String(name || 'K').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'K';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function avatarGradient(seed) {
    var gradients = [
        'linear-gradient(140deg, #4da6ff 0%, #0a6cff 55%, #5e5ce6 100%)',
        'linear-gradient(140deg, #ffb340 0%, #ff7a1a 55%, #ff375f 100%)',
        'linear-gradient(140deg, #64e08a 0%, #28b85a 55%, #0f9d8a 100%)',
        'linear-gradient(140deg, #d68cff 0%, #9b5cf6 55%, #5e5ce6 100%)',
        'linear-gradient(140deg, #64d2ff 0%, #2d9cff 55%, #0a6cff 100%)'
    ];
    var s = String(seed || 'kitu'), sum = 0;
    for (var i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return gradients[sum % gradients.length];
}

function starsHTML(count) {
    var n = Math.max(0, Math.min(5, Math.round(Number(count) || 0)));
    var out = '';
    for (var i = 0; i < 5; i++) out += appIcon(i < n ? 'starFill' : 'star', i < n ? 'star-on' : 'star-off');
    return '<span class="review-stars">' + out + '</span>';
}

// ============================================
// KITU VIAJES - Datos de conductores y estados
// ============================================

const MOCK_DRIVERS = [
    { id: 'drv_001', name: 'Diego Ramírez', avatar: '🧑‍✈️', rating: 4.9, trips: 1240, car: 'Nissan Versa', color: 'Gris plata', plate: 'KTR-482-A' },
    { id: 'drv_002', name: 'Sofía Herrera', avatar: '👩‍✈️', rating: 4.8, trips: 932, car: 'Chevrolet Aveo', color: 'Rojo', plate: 'KTP-730-C' },
    { id: 'drv_003', name: 'Mateo Vargas', avatar: '🧑‍✈️', rating: 5.0, trips: 615, car: 'Toyota Prius', color: 'Blanco', plate: 'KTV-205-D' },
    { id: 'drv_004', name: 'Valeria Cruz', avatar: '👩‍✈️', rating: 5.0, trips: 860, car: 'Kia Rio', color: 'Azul marino', plate: 'KTS-119-B' },
    { id: 'drv_005', name: 'Andrés Castillo', avatar: '🧑‍✈️', rating: 4.7, trips: 1580, car: 'Hyundai Elantra', color: 'Gris oscuro', plate: 'KTX-901-F' }
];

const RIDE_STATUS_LABELS = {
    searching: { title: 'Buscando conductor', subtitle: 'Encontrando el carro más cercano...', icon: '🔎', color: '#f59e0b', etaLabel: 'Buscando' },
    assigned: { title: 'Conductor en camino', subtitle: 'Tu conductor va hacia el punto de recogida', icon: '🚗', color: '#3b82f6', etaLabel: 'Llega en' },
    arriving: { title: 'Está llegando', subtitle: 'Sal a tu punto de recogida', icon: '📍', color: '#8b5cf6', etaLabel: 'Llega en' },
    in_progress: { title: 'Viaje en curso', subtitle: 'Disfruta tu viaje a destino', icon: '🛣️', color: '#0a84ff', etaLabel: 'Destino en' },
    completed: { title: 'Viaje completado', subtitle: 'Gracias por viajar con Kitu', icon: '✅', color: '#10b981', etaLabel: 'Finalizado' },
    cancelled: { title: 'Viaje cancelado', subtitle: 'Este viaje fue cancelado', icon: '❌', color: '#ef4444', etaLabel: 'Cancelado' }
};

// ============================================
// STORE
// ============================================

// El almacén 'store' se carga globalmente a través de window.store en index.html
if (typeof store !== 'undefined') {
    store.subscribe(function (state) {
        // Evitar bucles infinitos de re-renderizado en formularios activos si es necesario
        // Re-renderiza la interfaz para reflejar cambios en tiempo real
        renderShell();
        const currentView = store.get('currentView');
        // No re-renderizar login/register constantemente para no interrumpir la escritura
        if (currentView !== 'login' && currentView !== 'register' && currentView !== 'new-request') {
            renderView(currentView);
        }
    });
}

// ============================================
// [6] TOAST NOTIFICATION SYSTEM
// ============================================

function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var icons = { success: 'checkCircle', error: 'xCircle', info: 'info', warning: 'alert' };
    var toastType = icons[type] ? type : 'info';
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + toastType;
    toast.innerHTML = '<span class="toast-icon">' + appIcon(icons[toastType] || icons.info) + '</span><span class="toast-msg">' + message + '</span>';
    container.appendChild(toast);
    setTimeout(function () { toast.classList.add('toast-out'); setTimeout(function () { toast.remove(); }, 300); }, 3000);
}

// ============================================
// [8] BOTTOM SHEET / CONFIRMATION DIALOG
// ============================================

function showConfirm(title, message, confirmText, onConfirm) {
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="bottom-sheet"><div class="sheet-handle"></div><h3>' + title + '</h3><p>' + message + '</p><div class="sheet-actions"><button class="btn-danger" id="sheet-confirm">' + confirmText + '</button><button class="btn-secondary full" id="sheet-cancel">Cancelar</button></div></div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#sheet-confirm').addEventListener('click', function () { overlay.remove(); onConfirm(); });
    overlay.querySelector('#sheet-cancel').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
}

// ============================================
// [7] SKELETON LOADING
// ============================================

function showSkeleton() {
    viewContainer.innerHTML = '<div class="fade-in"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text short"></div><div style="margin-top:24px"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div></div></div>';
}

// ============================================
// STATUS BAR CLOCK
// ============================================

function updateClock() {
    var el = document.getElementById('status-time');
    if (el) {
        var now = new Date();
        el.textContent = now.toLocaleTimeString(getActiveSettings().locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    }
}
setInterval(updateClock, 30000);
updateClock();

// ============================================
// [3] RIPPLE EFFECT
// ============================================

document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-primary, .btn-icon, .nav-item');
    if (!btn) return;
    var ripple = document.createElement('span');
    ripple.className = 'ripple';
    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 600);
});

// ============================================
// APP CORE
// ============================================

var viewContainer = document.getElementById('view-container');
var appHeader = document.getElementById('app-header');
var appNav = document.getElementById('app-nav');
var _viewParams = {};
var _prevView = null;

function navigate(viewId, params) {
    var leavingView = store.get('currentView');
    if (leavingView === 'pro' && viewId !== 'pro' && typeof proResetTransient === 'function') {
        proResetTransient();
    }
    _prevView = leavingView;
    _viewParams = params || {};
    store.set('currentView', viewId);

    // Limpiar mapa de tracking si salimos de esa vista
    if (viewId !== 'tracking') {
        cleanupTracking();
    }

    // Limpiar mapas de Kitu Viajes si salimos de la vista de viajes
    if (viewId !== 'rides') {
        cleanupRideMaps();
    }
    if (viewId === 'login') {
        clearRideProgress();
        _rideDraft = null;
    }

    // Cargar mensajes si entramos a un chat en modo Supabase
    if (viewId === 'chat' && params && params.requestId && typeof store !== 'undefined' && store.supabase) {
        store.loadChatMessages(params.requestId);
    }

    // Refrescar solicitudes en pantallas clave
    if ((viewId === 'home' || viewId === 'requests') && typeof store !== 'undefined' && store.supabase) {
        store.fetchInitialData();
    }

    renderShell();
    renderView(viewId);
    viewContainer.scrollTop = 0;
}

function renderShell() {
    var isLoggedIn = store.get('isLoggedIn');
    var role = store.get('role');
    var unread = store.getUnreadCount();

    if (!isLoggedIn) {
        appHeader.style.display = 'none';
        appNav.style.display = 'none';
        return;
    }

    appHeader.style.display = 'flex';
    appNav.style.display = 'flex';

    // Solo reescribimos el DOM cuando cambia su contenido real: evita parpadeos
    // y permite que el indicador de la barra de pestañas se deslice con suavidad.
    var user = store.get('user');
    var isProAccount = !!(user && user.role === 'provider');
    var headerSig = role + '|' + unread + '|' + (isProAccount ? 'pro' : 'basic');
    if (appHeader.dataset.sig !== headerSig) {
        appHeader.dataset.sig = headerSig;
        var roleBtnHTML;
        if (role === 'client') {
            if (isProAccount) {
                roleBtnHTML = '<button class="btn-role-toggle" onclick="toggleRole()">' + appIcon('bolt') + '<span>Panel Pro</span></button>';
            } else {
                roleBtnHTML = '<button class="btn-role-toggle pro-entry" onclick="openProArea()">' + appIcon('bolt') + '<span>Trabaja con Kitu</span></button>';
            }
        } else {
            roleBtnHTML = '<button class="btn-role-toggle" onclick="toggleRole()">' + appIcon('home') + '<span>Cliente</span></button>';
        }
        appHeader.innerHTML = '<div class="logo-container"><span class="logo-glyph"><svg viewBox="0 0 100 100" class="logo-k"><path d="M30 20 L30 80 M30 50 L70 20 M30 50 L70 80" stroke="currentColor" stroke-width="10" stroke-linecap="round" fill="none" /></svg></span><span class="brand-name">Kitu</span></div>' +
            '<div class="header-actions"><button class="btn-icon" onclick="navigate(\'notifications\')" aria-label="Notificaciones">' + appIcon('bell') + (unread > 0 ? '<span class="badge">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</button>' +
            roleBtnHTML + '</div>';
    }

    var currentView = store.get('currentView');
    var navItems = [
        { id: 'home', icon: 'home', label: role === 'client' ? 'Inicio' : 'Panel' },
        { id: 'rides', icon: 'car', label: 'Viajes' },
        { id: 'requests', icon: 'clipboard', label: role === 'client' ? 'Solicitudes' : 'Trabajos' },
        { id: 'profile', icon: 'user', label: 'Perfil' }
    ];
    // Las subpantallas heredan la pestaña de la que dependen para que la barra
    // inferior siempre refleje el contexto real.
    var tabForView = {
        'ride-receipt': 'rides', tracking: 'rides', 'rate-service': 'rides',
        'request-detail': 'requests', chat: 'requests', receipt: 'requests', 'select-provider': 'requests', 'provider-detail': 'requests',
        notifications: 'profile', history: 'profile', wallet: 'profile', 'payment-methods': 'profile', 'address-book': 'profile',
        'edit-address': 'profile', favorites: 'profile', 'edit-profile': 'profile', coupons: 'profile', referrals: 'profile',
        pro: 'profile'
    };
    var activeTab = tabForView[currentView] || currentView;
    var activeIndex = 0;
    navItems.forEach(function (n, i) {
        if (activeTab === n.id) activeIndex = i;
    });

    var navSig = role + '|' + navItems.map(function (n) { return n.id + ':' + n.label; }).join(',');
    if (appNav.dataset.sig !== navSig) {
        appNav.dataset.sig = navSig;
        appNav.innerHTML = '<span class="nav-indicator" aria-hidden="true"></span>' + navItems.map(function (n) {
            return '<button class="nav-item" onclick="navigate(\'' + n.id + '\')" aria-label="' + n.label + '">' + appIcon(n.icon) + '<span>' + n.label + '</span></button>';
        }).join('');
    }
    var indicator = appNav.querySelector('.nav-indicator');
    if (indicator) indicator.style.setProperty('--nav-index', activeIndex);
    appNav.querySelectorAll('.nav-item').forEach(function (btn, i) {
        var isActive = i === activeIndex;
        btn.classList.toggle('active', isActive);
        if (isActive) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
}

function renderView(viewId) {
    viewContainer.classList.toggle('auth-mode', viewId === 'login' || viewId === 'register');
    var viewMap = {
        login: renderLogin, register: renderRegister, home: renderHome, requests: renderRequests,
        rides: renderRides, 'ride-receipt': renderRideReceipt,
        'request-detail': renderRequestDetail,
        'select-provider': renderSelectProvider, map: renderMap, profile: renderProfile,
        'edit-profile': renderEditProfile, notifications: renderNotifications, chat: renderChat,
        'rate-service': renderRateService, history: renderHistory, 'provider-detail': renderProviderDetail,
        wallet: renderWallet, 'payment-methods': renderPaymentMethods,
        'address-book': renderAddressBook, favorites: renderFavorites,
        'edit-address': renderEditAddress,
        tracking: renderTracking, coupons: renderCoupons, referrals: renderReferrals,
        receipt: renderReceipt, pro: renderPro
    };
    (viewMap[viewId] || renderHome)();
}

// ============================================
// [5] SPLASH SCREEN with delayed init
// ============================================

function splashThenInit() {
    console.log('splashThenInit called');
    setTimeout(function () {
        try {
            var st = window.store || (typeof store !== 'undefined' ? store : null);
            var requestedView = null;
            try { requestedView = new URLSearchParams(window.location.search).get('view'); } catch (e) { }
            var allowedViews = ['home', 'rides', 'requests', 'profile'];
            if (st && typeof st.get === 'function' && st.get('isLoggedIn')) {
                var targetView = (requestedView && allowedViews.indexOf(requestedView) !== -1)
                    ? requestedView
                    : (st.get('currentView') || 'home');
                if (targetView === 'login' || targetView === 'register') targetView = 'home';
                console.log('User logged in, navigating to', targetView);
                navigate(targetView);
                if (requestedView) {
                    try { window.history.replaceState(null, '', window.location.pathname); } catch (e) { }
                }
            } else {
                console.log('User not logged in, navigating to login');
                navigate('login');
            }
        } catch (err) {
            console.error('Error in splashThenInit:', err);
            try { navigate('login'); } catch (e) {}
        } finally {
            const loadingEl = document.querySelector('.loading-screen');
            if (loadingEl) loadingEl.remove();
        }
    }, 400);
}

// ---- LOGIN ----
function renderLogin() {
    viewContainer.innerHTML = '<div class="auth-screen fade-in"><div class="auth-logo"><div class="auth-logo-tile"><svg viewBox="0 0 100 100" class="logo-k large"><path d="M30 20 L30 80 M30 50 L70 20 M30 50 L70 80" stroke="currentColor" stroke-width="10" stroke-linecap="round" fill="none" /></svg></div><h1>Kitu</h1><p>Servicios y viajes a tu puerta, en minutos.</p></div><form id="login-form" class="auth-form"><div class="input-group"><label>Correo o usuario</label><input type="text" id="login-email" placeholder="tu@correo.com o admin" required autocomplete="username"></div><div class="input-group"><label>Contraseña</label><div class="password-wrapper"><input type="password" id="login-password" placeholder="••••••••" required autocomplete="current-password"><button type="button" class="toggle-password" data-target="login-password" aria-label="Mostrar contraseña">' + appIcon('eye') + '</button></div></div><div id="login-error" class="form-error hidden"></div><button type="submit" class="btn-primary">Iniciar sesión</button></form><p class="auth-switch">¿No tienes cuenta? <a href="#" id="go-register">Crear cuenta gratis</a></p><div class="admin-login-block"><div class="admin-login-divider"><span>o</span></div><button type="button" class="btn-secondary full admin-login-btn" id="login-admin">' + appIcon('shieldCheck') + '<span>Entrar como administrador</span></button><p class="admin-demo-note">Acceso de prueba · no requiere cuenta ni contraseña</p></div></div>';

    document.getElementById('login-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var email = document.getElementById('login-email').value;
        var password = document.getElementById('login-password').value;

        // Mostrar cargando
        var submitBtn = e.target.querySelector('button[type="submit"]');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Iniciando...';
        submitBtn.disabled = true;

        try {
            var user = await store.login(email, password);
            if (user) {
                navigate('home');
            } else {
                var err = document.getElementById('login-error');
                err.textContent = 'Credenciales incorrectas. Intenta de nuevo.';
                err.classList.remove('hidden');
            }
        } catch (errVal) {
            var err = document.getElementById('login-error');
            err.textContent = errVal.message || 'Error al iniciar sesión.';
            err.classList.remove('hidden');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    document.getElementById('go-register').addEventListener('click', function (e) { e.preventDefault(); navigate('register'); });

    var adminBtn = document.getElementById('login-admin');
    if (adminBtn) {
        adminBtn.addEventListener('click', function () {
            try {
                store.loginAsAdmin();
                showToast('Modo administrador activado', 'success');
                navigate('home');
            } catch (err) {
                showToast('No se pudo iniciar el modo administrador: ' + (err.message || err), 'error');
            }
        });
    }

    document.querySelectorAll('.toggle-password').forEach(function (toggle) {
        toggle.addEventListener('click', function () {
            var targetId = this.getAttribute('data-target');
            var input = document.getElementById(targetId);
            if (input.type === 'password') {
                input.type = 'text';
                this.innerHTML = appIcon('eyeOff');
                this.setAttribute('aria-label', 'Ocultar contraseña');
            } else {
                input.type = 'password';
                this.innerHTML = appIcon('eye');
                this.setAttribute('aria-label', 'Mostrar contraseña');
            }
        });
    });
}

// ============================================
// KITU PRO — VISTA "TRABAJA CON NOSOTROS" Y SOLICITUD
// ============================================

var proUI = { userId: null, mode: null, step: 1, draft: null, editing: false, notice: '' };
var _proScrollTop = false;

function proEnsureUI(user) {
    if (!user) return proUI;
    if (proUI.userId !== user.id) {
        proUI = { userId: user.id, mode: null, step: 1, draft: null, editing: false, notice: '' };
    }
    return proUI;
}

function proResetTransient() {
    proUI.mode = null;
    proUI.step = 1;
    proUI.draft = null;
    proUI.editing = false;
    proUI.notice = '';
}

function openProArea() { navigate('pro'); }

function proResolveMode(user, profile) {
    proEnsureUI(user);
    if (proUI.mode === 'wizard') return 'wizard';
    if (proUI.mode === 'approved' && profile && profile.status === 'verified') return 'approved';
    if (profile) {
        if (profile.status === 'verified') return 'active';
        if (profile.status === 'pending') return 'pending';
    }
    if (user && user.role === 'provider') return 'intro';
    return 'landing';
}

function proRerender(scrollTop) {
    _proScrollTop = !!scrollTop;
    renderPro();
    _proScrollTop = false;
}

function renderPro() {
    var user = store.get('user');
    if (!user) { navigate('login'); return; }
    var profile = store.getProProfile(user.id);
    var mode = proResolveMode(user, profile);
    if (mode === 'wizard' && !proUI.draft) {
        proResetTransient();
        mode = proResolveMode(user, profile);
    }
    var prevScroll = viewContainer.scrollTop;
    var html;
    if (mode === 'wizard') html = proWizardHTML(user, profile);
    else if (mode === 'pending') html = proPendingHTML(user, profile);
    else if (mode === 'approved') html = proApprovedHTML(user, profile);
    else if (mode === 'active') html = proActiveHTML(user, profile);
    else if (mode === 'intro') html = proIntroHTML(user, profile);
    else html = proLandingHTML(user, profile);
    viewContainer.innerHTML = '<div class="fade-in pro-view pro-view-' + mode + '">' + html + '</div>';
    viewContainer.scrollTop = _proScrollTop ? 0 : prevScroll;
}

function proTopbar() {
    return '<div class="pro-topbar"><button type="button" class="btn-back" onclick="proBack()">' + appIcon('arrowLeft') + 'Volver</button><span class="pro-brand-chip">' + appIcon('bolt') + ' Kitu Pro</span></div>';
}

function proBack() {
    var user = store.get('user');
    if (!user) return;
    var ui = proEnsureUI(user);
    if (ui.mode === 'wizard') {
        if (ui.step > 1) {
            ui.step--;
            ui.notice = '';
            proRerender(true);
        } else {
            proResetTransient();
            proRerender(true);
        }
        return;
    }
    if (ui.mode === 'approved') ui.mode = null;
    var target = (_prevView && _prevView !== 'pro' && _prevView !== 'login' && _prevView !== 'register') ? _prevView : 'profile';
    navigate(target);
}

function proStartApplication(preset) {
    var user = store.get('user');
    if (!user) return;
    proEnsureUI(user);
    var profile = store.getProProfile(user.id);
    var pre = preset === 'driver' ? 'driver' : null;
    var d;
    if (preset === 'update' && profile) {
        d = proDraftFrom(user, profile, null);
    } else if (user.role === 'provider') {
        d = proDraftFrom(user, profile || null, pre);
    } else {
        d = proDraftFrom(user, null, pre);
    }
    if (preset === 'update') {
        (user.professions || []).forEach(function (pid) {
            if (proProfession(pid) && d.professions.indexOf(pid) === -1) d.professions.push(pid);
        });
    }
    d.professions = PRO_PROFESSIONS.map(function (p) { return p.id; }).filter(function (id) { return d.professions.indexOf(id) !== -1; });
    proUI.draft = d;
    proUI.editing = preset === 'update';
    proUI.mode = 'wizard';
    proUI.step = 1;
    proUI.notice = '';
    proRerender(true);
}

function proDraftInput(path, value) {
    if (!proUI.draft) return;
    var parts = String(path).split('.');
    var obj = proUI.draft;
    for (var i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
    obj[parts[parts.length - 1]] = value;
}

function proNotice(msg) {
    proUI.notice = msg || '';
    proRerender(false);
    if (msg) showToast(msg, 'error');
}

// ---- Landing ----
function proLandingHTML(user, profile) {
    var benefits = [
        { icon: 'clock', tone: '#64d2ff', title: 'Horario libre', text: 'Conéctate cuando quieras.' },
        { icon: 'banknote', tone: '#30d158', title: 'Ingresos claros', text: 'Cobros directo a tu cuenta.' },
        { icon: 'shieldCheck', tone: '#bf5af2', title: 'Respaldo Kitu', text: 'Soporte y seguro en cada servicio.' }
    ];
    var benefitsHTML = benefits.map(function (b) {
        return '<div class="pro-benefit"><span class="pro-benefit-icon" style="color:' + b.tone + '">' + appIcon(b.icon) + '</span><strong>' + b.title + '</strong><span>' + b.text + '</span></div>';
    }).join('');
    var docsHTML = PRO_COMMON_DOCS.map(function (d) {
        return '<div class="pro-doc-mini">' + appIcon(d.icon) + '<span>' + d.title + '</span></div>';
    }).join('');
    var steps = [
        { title: 'Elige tu trabajo', text: 'Conductor, uno o varios oficios, o ambos.' },
        { title: 'Sube tus documentos', text: 'INE, licencia, certificados y comprobantes.' },
        { title: 'Recibe clientes', text: 'Revisamos tu solicitud en 24 a 48 horas.' }
    ];
    var stepsHTML = steps.map(function (s, i) {
        return '<div class="pro-how-step"><span class="pro-how-num">' + (i + 1) + '</span><div><strong>' + s.title + '</strong><span>' + s.text + '</span></div></div>';
    }).join('');

    return proTopbar() +
        '<div class="pro-hero">' +
            '<span class="pro-eyebrow">' + appIcon('bolt') + ' Kitu Pro</span>' +
            '<h1>Trabaja con nosotros</h1>' +
            '<p>Genera ingresos conduciendo o prestando tus servicios. Tú decides tu horario y nosotros te conectamos con clientes.</p>' +
            '<button type="button" class="btn-primary pro-hero-cta" onclick="proStartApplication()">' + appIcon('briefcase') + ' Empezar solicitud</button>' +
        '</div>' +
        '<div class="pro-benefits">' + benefitsHTML + '</div>' +
        '<div class="section pro-section">' +
            '<h2 class="section-title">Elige cómo trabajar</h2>' +
            '<button type="button" class="pro-track-card pro-track-driver" onclick="proStartApplication(\'driver\')">' +
                '<span class="pro-track-top"><span class="pro-track-icon">' + appIcon('carFront') + '</span>' +
                '<span class="pro-track-heading"><span class="pro-track-tag">Kitu Viajes</span><strong>Conductor</strong></span>' +
                '<span class="pro-track-arrow">' + appIcon('chevronRight') + '</span></span>' +
                '<span class="pro-track-desc">Maneja tu auto y recibe solicitudes de viaje cuando tú quieras.</span>' +
                '<span class="pro-track-chips"><span class="pro-track-chip">Auto 2016 o más reciente</span><span class="pro-track-chip">Licencia y seguro</span><span class="pro-track-chip">Verificación al día</span></span>' +
                '<span class="pro-track-cta">Postularme como conductor' + appIcon('chevronRight') + '</span>' +
            '</button>' +
            '<button type="button" class="pro-track-card pro-track-tech" onclick="proStartApplication()">' +
                '<span class="pro-track-top"><span class="pro-track-icon">' + appIcon('wrench') + '</span>' +
                '<span class="pro-track-heading"><span class="pro-track-tag">8 especialidades</span><strong>Técnico y oficios</strong></span>' +
                '<span class="pro-track-arrow">' + appIcon('chevronRight') + '</span></span>' +
                '<span class="pro-track-desc">Fontanería, electricidad, construcción, limpieza, programación, reparaciones, pintura y jardinería.</span>' +
                '<span class="pro-track-chips"><span class="pro-track-chip">Certificado del oficio</span><span class="pro-track-chip">Experiencia comprobable</span><span class="pro-track-chip">Herramientas propias</span></span>' +
                '<span class="pro-track-cta">Postularme como técnico' + appIcon('chevronRight') + '</span>' +
            '</button>' +
        '</div>' +
        '<div class="section pro-section">' +
            '<h2 class="section-title">Documentos que te pediremos</h2>' +
            '<div class="pro-doc-mini-grid">' + docsHTML + '</div>' +
            '<p class="pro-footnote">' + appIcon('info') + ' Además, cada oficio o la conducción tienen requisitos adicionales que verás al elegir tu trabajo.</p>' +
        '</div>' +
        '<div class="section pro-section">' +
            '<h2 class="section-title">Cómo funciona</h2>' +
            '<div class="pro-how">' + stepsHTML + '</div>' +
        '</div>' +
        '<div class="pro-cta-card">' +
            '<strong>¿Listo para empezar?</strong>' +
            '<p>Tu solicitud toma menos de 5 minutos.</p>' +
            '<button type="button" class="btn-primary full" onclick="proStartApplication()">' + appIcon('briefcase') + ' Empezar solicitud</button>' +
            '<span class="pro-cta-note">Al enviarla aceptas los Términos de Kitu Pro y el Aviso de Privacidad.</span>' +
        '</div>';
}

// ---- Intro (profesional sin verificar) ----
function proIntroHTML(user, profile) {
    var profs = (user.professions || []).map(proProfession).filter(Boolean);
    var chips = profs.map(function (p) {
        return '<span class="pro-review-chip"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</span>';
    }).join('');
    var steps = [
        { icon: 'briefcase', title: 'Confirma tu trabajo', text: 'Revisa tus oficios y agrega Conductor u otros si quieres.' },
        { icon: 'upload', title: 'Sube tus documentos', text: 'INE, comprobante de domicilio, selfie y los requisitos de cada oficio.' },
        { icon: 'shieldCheck', title: 'Recibe tu verificación', text: 'Revisamos tu solicitud en 24 a 48 horas hábiles.' }
    ];
    var stepsHTML = steps.map(function (s, i) {
        return '<div class="pro-how-step"><span class="pro-how-num">' + (i + 1) + '</span><div><strong>' + s.title + '</strong><span>' + s.text + '</span></div></div>';
    }).join('');
    return proTopbar() +
        '<div class="pro-hero pro-hero-intro">' +
            '<span class="pro-hero-icon">' + appIcon('shieldCheck') + '</span>' +
            '<span class="pro-eyebrow">Kitu Pro</span>' +
            '<h1>Verifica tu cuenta Pro</h1>' +
            '<p>Ya ofreces tus servicios en Kitu. Completa tu verificación para aparecer como profesional verificado y recibir más solicitudes.</p>' +
        '</div>' +
        (chips ? '<div class="pro-review-card"><div class="pro-review-head"><span class="pro-review-icon">' + appIcon('briefcase') + '</span><div><strong>Verificaremos tus profesiones</strong><span>Puedes ajustarlas durante la solicitud</span></div></div><div class="pro-review-chips">' + chips + '</div></div>' : '') +
        '<div class="pro-review-card"><div class="pro-review-head"><span class="pro-review-icon">' + appIcon('clipboard') + '</span><div><strong>Qué incluye tu verificación</strong><span>3 pasos sencillos</span></div></div><div class="pro-how">' + stepsHTML + '</div></div>' +
        proNoticeSlotHTML() +
        '<button type="button" class="btn-primary full pro-main-cta" onclick="proStartApplication()">' + appIcon('shieldCheck') + ' Iniciar verificación</button>' +
        '<p class="pro-footnote center">' + appIcon('info') + ' Durante la solicitud puedes agregar Conductor o más oficios.</p>';
}

// ---- Wizard: estructura, paso 1 y paso 2 ----
function proWizardStepsHTML(step) {
    var labels = ['Trabajo', 'Perfil', 'Documentos', 'Revisión'];
    return '<div class="pro-steps" role="list" aria-label="Progreso de la solicitud">' + labels.map(function (label, i) {
        var n = i + 1;
        var state = n < step ? 'done' : (n === step ? 'current' : 'todo');
        var dot = n < step ? appIcon('check') : String(n);
        return '<div class="pro-step ' + state + '" role="listitem"' + (n === step ? ' aria-current="step"' : '') + '><span class="pro-step-dot">' + dot + '</span><span class="pro-step-label">' + label + '</span></div>';
    }).join('') + '</div>';
}

function proNoticeSlotHTML() {
    if (!proUI.notice) return '';
    return '<div class="pro-notice" role="alert">' + appIcon('alert') + '<span>' + proEscape(proUI.notice) + '</span></div>';
}

function proWizardFooterHTML(buttonsHTML) {
    return '<div class="pro-wizard-footer">' + proNoticeSlotHTML() + buttonsHTML + '</div>';
}

function proWizardHTML(user, profile) {
    var d = proUI.draft;
    var step = Math.min(4, Math.max(1, proUI.step || 1));
    var body;
    if (step === 1) body = proWizardStep1HTML(d);
    else if (step === 2) body = proWizardStep2HTML(d);
    else if (step === 3) body = proWizardStep3HTML(d, user);
    else body = proWizardStep4HTML(d, user);
    return '<div class="pro-topbar"><button type="button" class="btn-back" onclick="proBack()">' + appIcon('arrowLeft') + 'Volver</button><span class="pro-step-count">Paso ' + step + ' de 4</span></div>' +
        proWizardStepsHTML(step) + body;
}

function proWizardStep1HTML(d) {
    var sel = d.professions || [];
    var driver = proProfession('driver');
    var driverOn = sel.indexOf('driver') !== -1;
    var driverCard = '<div class="pro-group-label">Conducción</div>' +
        '<button type="button" class="pro-prof-card pro-prof-wide' + (driverOn ? ' active' : '') + '" onclick="proToggleProfession(\'driver\')" aria-pressed="' + (driverOn ? 'true' : 'false') + '">' +
            '<span class="pro-prof-icon" style="color:' + driver.color + '">' + appIcon(driver.icon) + '</span>' +
            '<span class="pro-prof-body"><strong class="pro-prof-name">' + driver.title + '</strong><span class="pro-prof-sub">' + driver.subtitle + ' · Auto 2016 o más reciente</span></span>' +
            '<span class="pro-check">' + appIcon('check') + '</span>' +
        '</button>';
    var tradesCards = PRO_TRADES.map(function (p) {
        var on = sel.indexOf(p.id) !== -1;
        return '<button type="button" class="pro-prof-card' + (on ? ' active' : '') + '" onclick="proToggleProfession(\'' + p.id + '\')" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="pro-prof-icon" style="color:' + p.color + '">' + appIcon(p.icon) + '</span>' +
            '<span class="pro-prof-body"><strong class="pro-prof-name">' + p.title + '</strong><span class="pro-prof-sub">' + (p.minExp === 1 ? '1 año' : p.minExp + ' años') + ' de exp.</span></span>' +
            '<span class="pro-check">' + appIcon('check') + '</span>' +
        '</button>';
    }).join('');
    return '<div class="pro-step-head"><h1 class="pro-step-title">¿Qué quieres hacer en Kitu?</h1><p class="pro-step-sub">Elige una o varias opciones. Aquí abajo verás los requisitos de cada una.</p></div>' +
        driverCard +
        '<div class="pro-group-label">Oficios y profesiones</div>' +
        '<div class="pro-prof-grid">' + tradesCards + '</div>' +
        '<div class="pro-req-preview">' + proReqPreviewHTML(sel) + '</div>' +
        proWizardFooterHTML('<button type="button" class="btn-primary full" onclick="proStep1Next()">Continuar ' + appIcon('arrowRight') + '</button>');
}

function proWizardStep2HTML(d) {
    var hasDriver = d.professions.indexOf('driver') !== -1;
    var trades = d.professions.filter(function (id) { return id !== 'driver'; }).map(proProfession).filter(Boolean);
    var title = hasDriver && trades.length ? 'Tu vehículo y perfil' : (hasDriver ? 'Tu vehículo' : 'Tu perfil técnico');
    var h = '<div class="pro-step-head"><h1 class="pro-step-title">' + title + '</h1><p class="pro-step-sub">Estos datos se mostrarán a los clientes y nos ayudan a verificar tu cuenta.</p></div>';
    var maxYear = new Date().getFullYear() + 1;

    if (hasDriver) {
        var v = d.vehicle || {};
        var classes = (getActiveSettings().ridePricing && getActiveSettings().ridePricing.classes) || [];
        var classHTML = classes.length
            ? classes.map(function (c) {
                return '<option value="' + c.id + '"' + ((v.classId || 'go') === c.id ? ' selected' : '') + '>' + c.name + '</option>';
            }).join('')
            : '<option value="go">Kitu Go · Económico</option>';
        h += '<div class="pro-form-card">' +
            '<div class="pro-form-head"><span class="pro-form-icon">' + appIcon('carFront') + '</span><div><strong>Datos del vehículo</strong><span>Auto 4 puertas, modelo 2016 o más reciente.</span></div></div>' +
            '<div class="pro-field-row">' +
                '<div class="input-group"><label for="pro-v-brand">Marca</label><input type="text" id="pro-v-brand" value="' + proEscape(v.brand) + '" placeholder="Nissan" autocomplete="off" oninput="proDraftInput(\'vehicle.brand\', this.value)"></div>' +
                '<div class="input-group"><label for="pro-v-model">Modelo</label><input type="text" id="pro-v-model" value="' + proEscape(v.model) + '" placeholder="Versa" autocomplete="off" oninput="proDraftInput(\'vehicle.model\', this.value)"></div>' +
            '</div>' +
            '<div class="pro-field-row">' +
                '<div class="input-group"><label for="pro-v-year">Año</label><input type="number" id="pro-v-year" inputmode="numeric" min="2016" max="' + maxYear + '" value="' + proEscape(v.year) + '" placeholder="2020" oninput="proDraftInput(\'vehicle.year\', this.value)"></div>' +
                '<div class="input-group"><label for="pro-v-color">Color</label><input type="text" id="pro-v-color" value="' + proEscape(v.color) + '" placeholder="Blanco" autocomplete="off" oninput="proDraftInput(\'vehicle.color\', this.value)"></div>' +
            '</div>' +
            '<div class="pro-field-row">' +
                '<div class="input-group"><label for="pro-v-plate">Placas</label><input type="text" id="pro-v-plate" value="' + proEscape(v.plate) + '" placeholder="ABC-123-A" autocomplete="off" oninput="proDraftInput(\'vehicle.plate\', this.value)"></div>' +
                '<div class="input-group"><label for="pro-v-class">Clase de servicio</label><select id="pro-v-class" onchange="proDraftInput(\'vehicle.classId\', this.value)">' + classHTML + '</select></div>' +
            '</div>' +
            '<p class="pro-form-note">' + appIcon('info') + '<span>El auto debe estar a tu nombre o contar con carta de autorización.</span></p>' +
        '</div>';
    }

    if (trades.length) {
        var maxExp = trades.reduce(function (m, t) { return Math.max(m, t.minExp); }, 0);
        var toolLabels = trades.map(function (t) { return t.toolLabel; });
        var toolTitle = trades.length > 1 ? 'Tengo herramientas propias para mis oficios' : 'Cuento con ' + toolLabels[0].charAt(0).toLowerCase() + toolLabels[0].slice(1);
        var toolSub = trades.length > 1 ? toolLabels.join(' · ') : 'Las usarás en cada servicio.';
        var hasTech = trades.some(function (t) { return t.id === 'tech'; });
        h += '<div class="pro-form-card">' +
            '<div class="pro-form-head"><span class="pro-form-icon amber">' + appIcon('wrench') + '</span><div><strong>Perfil técnico</strong><span>' + trades.map(function (t) { return t.title; }).join(', ') + '</span></div></div>' +
            '<div class="pro-field-row">' +
                '<div class="input-group"><label for="pro-exp">Años de experiencia</label><input type="number" id="pro-exp" inputmode="numeric" min="0" max="60" value="' + proEscape(d.experienceYears) + '" placeholder="' + maxExp + '" oninput="proDraftInput(\'experienceYears\', this.value)"></div>' +
                '<div class="input-group"><label for="pro-rate">Tarifa por hora (' + getActiveSettings().currencySymbol + ' ' + getActiveSettings().currency + ')</label><input type="number" id="pro-rate" inputmode="numeric" min="50" step="10" value="' + proEscape(d.ratePerHour) + '" placeholder="250" oninput="proDraftInput(\'ratePerHour\', this.value)"></div>' +
            '</div>' +
            '<p class="pro-form-note">' + appIcon('info') + '<span>Experiencia mínima requerida: ' + maxExp + (maxExp === 1 ? ' año' : ' años') + '.</span></p>' +
            '<label class="pro-toggle-card">' +
                '<input type="checkbox" id="pro-tools" ' + (d.hasTools ? 'checked' : '') + ' onchange="proDraftInput(\'hasTools\', this.checked)">' +
                '<span class="pro-toggle-icon">' + appIcon('wrench') + '</span>' +
                '<span class="pro-toggle-text"><strong>' + toolTitle + '</strong><span>' + toolSub + '</span></span>' +
                '<span class="pro-check">' + appIcon('check') + '</span>' +
            '</label>';
        if (hasTech) {
            h += '<div class="input-group" style="margin-top:12px"><label for="pro-portfolio">Enlace de portafolio (opcional)</label><input type="url" id="pro-portfolio" value="' + proEscape(d.portfolio) + '" placeholder="https://tuportafolio.com" autocomplete="off" oninput="proDraftInput(\'portfolio\', this.value)"></div>';
        }
        h += '<div class="input-group" style="margin-top:12px;margin-bottom:0"><label for="pro-desc">Descripción profesional (opcional)</label><textarea id="pro-desc" rows="3" maxlength="260" placeholder="Cuéntales a los clientes sobre tu experiencia y cómo trabajas." oninput="proDraftInput(\'description\', this.value)">' + proEscape(d.description) + '</textarea></div>' +
        '</div>';
    }

    h += proWizardFooterHTML('<button type="button" class="btn-primary full" onclick="proStep2Next()">Continuar a documentos ' + appIcon('arrowRight') + '</button>');
    return h;
}

// ---- Wizard: paso 3 (documentos) ----
function proDocRowHTML(doc, d) {
    var file = d.docs && d.docs[doc.id];
    var done = !!file;
    return '<div class="pro-doc-row' + (done ? ' done' : '') + '">' +
        '<span class="pro-doc-icon">' + appIcon(doc.icon || 'fileText') + '</span>' +
        '<div class="pro-doc-info">' +
            '<strong>' + doc.title + '</strong>' +
            '<span class="pro-doc-hint">' + doc.hint + '</span>' +
            (done ? '<span class="pro-doc-file">' + appIcon('checkCircle') + '<span>' + proEscape(file.name) + '</span></span>' : '') +
        '</div>' +
        '<div class="pro-doc-actions">' +
            '<label class="pro-doc-upload">' + appIcon(done ? 'checkCircle' : 'upload') + '<span>' + (done ? 'Cambiar' : 'Adjuntar') + '</span>' +
            '<input type="file" accept="image/*,.pdf" onchange="proPickDoc(event, \'' + doc.id + '\')"></label>' +
            (done ? '<button type="button" class="pro-doc-remove" onclick="proRemoveDoc(\'' + doc.id + '\')" aria-label="Quitar ' + doc.title + '">' + appIcon('x') + '</button>' : '') +
        '</div>' +
    '</div>';
}

function proWizardStep3HTML(d, user) {
    var docs = proDocsFor(d.professions);
    var docsOk = docs.filter(function (doc) { return !!(d.docs && d.docs[doc.id]); }).length;
    var pct = docs.length ? Math.round(docsOk * 100 / docs.length) : 0;
    var groups = [];
    groups.push({ title: 'Documentos personales', icon: 'idCard', color: '#64d2ff', docs: PRO_COMMON_DOCS });
    if (d.professions.indexOf('driver') !== -1) {
        groups.push({ title: 'Requisitos de Conductor', icon: 'carFront', color: PRO_DRIVER.color, docs: PRO_DRIVER_DOCS });
    }
    PRO_PROFESSIONS.forEach(function (p) {
        if (p.id === 'driver' || d.professions.indexOf(p.id) === -1) return;
        var list = [proTradeDoc(p)];
        if (p.extraDoc) list.push(p.extraDoc);
        groups.push({ title: 'Requisitos de ' + p.title, icon: p.icon, color: p.color, docs: list });
    });
    var groupsHTML = groups.map(function (g) {
        return '<div class="pro-doc-group">' +
            '<div class="pro-doc-group-head"><span class="pro-doc-group-icon" style="color:' + g.color + '">' + appIcon(g.icon) + '</span><span>' + g.title + '</span></div>' +
            g.docs.map(function (doc) { return proDocRowHTML(doc, d); }).join('') +
            '</div>';
    }).join('');
    var demoFill = '';
    if (isDemoProUser(user) && docsOk < docs.length) {
        demoFill = '<button type="button" class="pro-demo-fill" onclick="proDemoFillDocs()">' + appIcon('sparkles') + ' Adjuntar de ejemplo</button>';
    }
    return '<div class="pro-step-head"><h1 class="pro-step-title">Sube tus documentos</h1><p class="pro-step-sub">Fotos o PDF, máximo 5 MB por archivo. Puedes reemplazarlos antes de enviar.</p></div>' +
        '<div class="pro-doc-progress">' +
            '<div class="pro-doc-progress-top"><strong>' + docsOk + ' de ' + docs.length + ' documentos</strong><span>' + pct + '%</span></div>' +
            '<div class="pro-doc-bar"><span style="width:' + pct + '%"></span></div>' +
            (demoFill ? '<div class="pro-doc-progress-actions">' + demoFill + '</div>' : '') +
        '</div>' +
        groupsHTML +
        proWizardFooterHTML('<button type="button" class="btn-primary full" onclick="proStep3Next()">Revisar solicitud ' + appIcon('arrowRight') + '</button>');
}

// ---- Wizard: paso 4 (revisión) ----
function proCheckListHTML(pid, data) {
    var r = proProfessionLines(pid, data);
    return '<div class="pro-check-list">' + r.lines.map(function (l) {
        return '<div class="pro-check-item ' + (l.ok ? 'ok' : 'bad') + '">' + appIcon(l.ok ? 'checkCircle' : 'xCircle') + '<span>' + l.label + '</span></div>';
    }).join('') + '</div>';
}

function proReqCardHTML(pid, data) {
    var r = proProfessionLines(pid, data);
    var p = r.prof || proProfession(pid);
    if (!p) return '';
    return '<div class="pro-req-card">' +
        '<div class="pro-req-head"><span class="pro-req-icon" style="color:' + p.color + '">' + appIcon(p.icon) + '</span><strong>' + p.title + '</strong><span class="pro-req-count ' + (r.done ? 'ok' : 'warn') + '">' + r.ok + '/' + r.total + '</span></div>' +
        proCheckListHTML(pid, data) +
    '</div>';
}

function proVehicleSummaryRows(v) {
    if (!v) return '';
    var year = parseInt(v.year, 10) || '';
    return '<div class="pro-review-rows">' +
        '<div class="pro-review-row"><span>Vehículo</span><strong>' + proEscape(v.brand) + ' ' + proEscape(v.model) + (year ? ' ' + year : '') + '</strong></div>' +
        '<div class="pro-review-row"><span>Color</span><strong>' + proEscape(v.color || '—') + '</strong></div>' +
        '<div class="pro-review-row"><span>Placas</span><strong>' + proEscape(String(v.plate || '—').toUpperCase()) + '</strong></div>' +
        '<div class="pro-review-row"><span>Clase de servicio</span><strong>' + proRideClassLabel(v.classId) + '</strong></div>' +
    '</div>';
}

function proWizardStep4HTML(d, user) {
    var hasDriver = d.professions.indexOf('driver') !== -1;
    var trades = d.professions.filter(function (id) { return id !== 'driver'; }).map(proProfession).filter(Boolean);
    var docs = proDocsFor(d.professions);
    var h = '<div class="pro-step-head"><h1 class="pro-step-title">Revisa tu solicitud</h1><p class="pro-step-sub">Confirma que todo esté correcto antes de enviarla a revisión.</p></div>';
    h += '<div class="pro-review-card">' +
        '<div class="pro-review-head"><span class="pro-review-icon">' + appIcon('briefcase') + '</span><div><strong>Trabajos seleccionados</strong><span>' + d.professions.length + (d.professions.length === 1 ? ' especialidad' : ' especialidades') + '</span></div></div>' +
        '<div class="pro-review-chips">' + d.professions.map(function (pid) {
            var p = proProfession(pid);
            return p ? '<span class="pro-review-chip"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</span>' : '';
        }).join('') + '</div>' +
        d.professions.map(function (pid) { return '<div class="pro-review-req">' + proCheckListHTML(pid, d) + '</div>'; }).join('') +
    '</div>';
    if (hasDriver) {
        var v = d.vehicle;
        var year = parseInt(v.year, 10) || '';
        h += '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon blue">' + appIcon('carFront') + '</span><div><strong>Vehículo</strong><span>' + proEscape(v.brand) + ' ' + proEscape(v.model) + (year ? ' ' + year : '') + '</span></div></div>' +
            '<div class="pro-review-rows">' +
                '<div class="pro-review-row"><span>Color</span><strong>' + proEscape(v.color) + '</strong></div>' +
                '<div class="pro-review-row"><span>Placas</span><strong>' + proEscape(String(v.plate || '').toUpperCase()) + '</strong></div>' +
                '<div class="pro-review-row"><span>Clase de servicio</span><strong>' + proRideClassLabel(v.classId) + '</strong></div>' +
            '</div>' +
        '</div>';
    }
    if (trades.length) {
        var years = parseInt(d.experienceYears, 10) || 0;
        h += '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon amber">' + appIcon('wrench') + '</span><div><strong>Perfil técnico</strong><span>' + trades.map(function (t) { return t.title; }).join(', ') + '</span></div></div>' +
            '<div class="pro-review-rows">' +
                '<div class="pro-review-row"><span>Experiencia</span><strong>' + years + (years === 1 ? ' año' : ' años') + '</strong></div>' +
                '<div class="pro-review-row"><span>Herramientas propias</span><strong>' + (d.hasTools ? 'Sí' : 'No') + '</strong></div>' +
                '<div class="pro-review-row"><span>Tarifa por hora</span><strong>' + formatCurrency(parseInt(d.ratePerHour, 10) || 0) + '</strong></div>' +
                (d.portfolio ? '<div class="pro-review-row"><span>Portafolio</span><strong class="pro-review-link">' + proEscape(d.portfolio) + '</strong></div>' : '') +
            '</div>' +
            (d.description ? '<p class="pro-review-desc">' + proEscape(d.description) + '</p>' : '') +
        '</div>';
    }
    h += '<div class="pro-review-card">' +
        '<div class="pro-review-head"><span class="pro-review-icon green">' + appIcon('fileText') + '</span><div><strong>Documentos</strong><span>' + docs.length + ' archivos adjuntos</span></div></div>' +
        '<div class="pro-review-docs">' + docs.map(function (doc) {
            var f = d.docs[doc.id];
            return '<div class="pro-review-doc">' + appIcon(f ? 'checkCircle' : 'xCircle') + '<span class="pro-review-doc-title">' + doc.title + '</span><span class="pro-review-doc-file">' + (f ? proEscape(f.name) : 'Falta') + '</span></div>';
        }).join('') + '</div>' +
    '</div>';
    h += '<div class="pro-wizard-footer">' + proNoticeSlotHTML() +
        '<label class="pro-terms"><input type="checkbox" id="pro-accept" ' + (d.accepted ? 'checked' : '') + ' onchange="proDraftInput(\'accepted\', this.checked)"><span class="pro-terms-box">' + appIcon('check') + '</span><span class="pro-terms-text">Declaro que la información y los documentos son veraces y acepto los <strong>Términos de Kitu Pro</strong> y el <strong>Aviso de Privacidad</strong>.</span></label>' +
        '<button type="button" class="btn-primary full pro-submit-btn" onclick="proSubmitApplication()">' + appIcon('checkCircle') + ' Enviar solicitud</button>' +
    '</div>';
    return h;
}

// ---- Solicitud en revisión ----
function proPendingHTML(user, profile) {
    var submitted = profile.resubmittedAt || profile.submittedAt;
    var profs = (profile.professions || []).map(proProfession).filter(Boolean);
    var docs = proDocsFor(profile.professions || []);
    var docsCount = docs.filter(function (doc) { return !!(profile.docs && profile.docs[doc.id]); }).length;
    var steps = [
        { state: 'done', title: 'Solicitud recibida', sub: formatProDate(submitted) || 'Hoy' },
        { state: 'current', title: 'Revisión de documentos', sub: 'En proceso · 24 a 48 horas hábiles' },
        { state: 'todo', title: 'Verificación de antecedentes', sub: 'Validamos licencia, seguro o certificados' },
        { state: 'todo', title: 'Cuenta Pro activada', sub: 'Podrás recibir solicitudes y viajes' }
    ];
    var timelineHTML = '<div class="pro-timeline">' + steps.map(function (s) {
        var dot = s.state === 'done' ? appIcon('check') : (s.state === 'current' ? appIcon('clock') : '');
        return '<div class="pro-timeline-item ' + s.state + '"><span class="pro-timeline-dot">' + dot + '</span><div class="pro-timeline-body"><strong>' + s.title + '</strong><span>' + s.sub + '</span></div></div>';
    }).join('') + '</div>';

    var summaryExtra = '';
    if (profile.vehicle) {
        var year = parseInt(profile.vehicle.year, 10) || '';
        summaryExtra += '<span>' + appIcon('carFront') + ' ' + proEscape(profile.vehicle.brand) + ' ' + proEscape(profile.vehicle.model) + (year ? ' ' + year : '') + ' · ' + proEscape(profile.vehicle.plate || '') + '</span>';
    }
    if (profile.experienceYears || profile.ratePerHour) {
        summaryExtra += '<span>' + appIcon('wrench') + ' ' + (profile.experienceYears || 0) + ((profile.experienceYears || 0) === 1 ? ' año' : ' años') + ' de experiencia' + (profile.ratePerHour ? ' · ' + formatCurrency(profile.ratePerHour) + '/h' : '') + '</span>';
    }

    return proTopbar() +
        '<div class="pro-pending-hero">' +
            '<div class="pro-pulse-ring"><span class="pro-pulse-core">' + appIcon('clock') + '</span></div>' +
            '<span class="pro-eyebrow warm">' + appIcon('shieldCheck') + ' Kitu Pro</span>' +
            '<h1>Solicitud en revisión</h1>' +
            '<p>Estamos revisando tus documentos. Te avisaremos en un máximo de 48 horas hábiles.</p>' +
            '<span class="pro-status-pill pending">' + appIcon('clock') + ' En revisión</span>' +
        '</div>' +
        '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon">' + appIcon('clipboard') + '</span><div><strong>Tu solicitud</strong><span>Enviada el ' + (formatProDate(submitted) || 'hoy') + (profile.resubmittedAt ? ' · Actualizada' : '') + '</span></div></div>' +
            '<div class="pro-review-chips">' + profs.map(function (p) {
                return '<span class="pro-review-chip"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</span>';
            }).join('') + '</div>' +
            '<div class="pro-summary-rows">' +
                '<span>' + appIcon('fileText') + ' ' + docsCount + ' de ' + docs.length + ' documentos recibidos</span>' +
                summaryExtra +
            '</div>' +
        '</div>' +
        '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon amber">' + appIcon('history') + '</span><div><strong>Proceso de verificación</strong><span>Te notificaremos en cada avance</span></div></div>' +
            timelineHTML +
        '</div>' +
        (isDemoProUser(user)
            ? '<div class="pro-demo-box"><p>' + appIcon('sparkles') + ' Modo demo: puedes aprobar tu solicitud al instante para probar la cuenta Pro.</p><button type="button" class="pro-demo-btn" onclick="proApproveDemo()">' + appIcon('shieldCheck') + ' Aprobar solicitud (demo)</button></div>'
            : '<p class="pro-footnote center">' + appIcon('info') + ' Si falta algún documento te lo pediremos por notificación.</p>');
}

// ---- Solicitud aprobada ----
function proApprovedHTML(user, profile) {
    var profs = (profile.professions || []).map(proProfession).filter(Boolean);
    return '<div class="pro-success">' +
        '<div class="pro-success-ring">' + appIcon('check') + '</div>' +
        '<span class="pro-eyebrow">' + appIcon('bolt') + ' Kitu Pro</span>' +
        '<h1>¡Listo! Ya eres Pro</h1>' +
        '<p>Tu cuenta fue verificada. Ya puedes recibir solicitudes de servicio y viajes cuando estés disponible.</p>' +
        '<div class="pro-success-card">' +
            '<div class="pro-review-chips">' + profs.map(function (p) {
                return '<span class="pro-review-chip"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</span>';
            }).join('') + '</div>' +
            '<div class="pro-success-rows">' +
                '<span>' + appIcon('shieldCheck') + ' Cuenta verificada</span>' +
                '<span>' + appIcon('briefcase') + ' Panel Profesional activado</span>' +
            '</div>' +
        '</div>' +
        '<button type="button" class="btn-primary full pro-main-cta" onclick="proGoPanel()">' + appIcon('briefcase') + ' Ir a mi Panel Profesional</button>' +
        '<p class="pro-footnote center">' + appIcon('info') + ' Puedes cambiar entre Cliente y Panel Pro desde el encabezado.</p>' +
    '</div>';
}

// ---- Cuenta Pro activa ----
function proActiveHTML(user, profile) {
    var profs = (profile.professions || []).map(proProfession).filter(Boolean);
    var ids = profs.map(function (p) { return p.id; });
    var extra = (user.professions || []).filter(function (pid) {
        return proProfession(pid) && ids.indexOf(pid) === -1;
    }).map(proProfession).filter(Boolean);
    var hasDriver = ids.indexOf('driver') !== -1;
    var trades = profs.filter(function (p) { return p.id !== 'driver'; });
    var docs = proDocsFor(ids);
    var verifiedAt = formatProDate(profile.verifiedAt || profile.updatedAt || profile.submittedAt);

    var h = proTopbar() +
        '<div class="pro-hero pro-hero-verified">' +
            '<span class="pro-hero-icon green">' + appIcon('shieldCheck') + '</span>' +
            '<span class="pro-eyebrow green">' + appIcon('bolt') + ' Kitu Pro</span>' +
            '<h1>Cuenta Pro activa</h1>' +
            '<p>Tus documentos y requisitos están al día. ' + (verifiedAt ? 'Verificado el ' + verifiedAt + '.' : 'Cuenta verificada.') + '</p>' +
            '<span class="pro-status-pill verified">' + appIcon('checkCircle') + ' Verificado</span>' +
        '</div>';

    if (extra.length) {
        h += '<div class="pro-warn-card">' + appIcon('alert') + '<div><strong>Profesiones sin verificar</strong><span>Agregaste ' + extra.map(function (p) { return p.title; }).join(', ') + '. Actualiza tus documentos para activarlas en tu cuenta Pro.</span></div></div>';
    }

    h += '<div class="pro-review-card">' +
        '<div class="pro-review-head"><span class="pro-review-icon">' + appIcon('briefcase') + '</span><div><strong>Tus profesiones verificadas</strong><span>' + profs.length + (profs.length === 1 ? ' especialidad' : ' especialidades') + '</span></div></div>' +
        '<div class="pro-review-chips">' + profs.map(function (p) {
            return '<span class="pro-review-chip"><span class="pro-dot" style="background:' + p.color + '"></span>' + p.title + '</span>';
        }).join('') + '</div>' +
    '</div>';

    h += '<div class="pro-section"><h2 class="section-title">Requisitos por profesión</h2>' +
        profs.map(function (p) { return proReqCardHTML(p.id, profile); }).join('') +
    '</div>';

    if (hasDriver && profile.vehicle) {
        h += '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon blue">' + appIcon('carFront') + '</span><div><strong>Tu vehículo</strong><span>' + proRideClassLabel(profile.vehicle.classId) + '</span></div></div>' +
            proVehicleSummaryRows(profile.vehicle) +
        '</div>';
    }

    if (trades.length) {
        var years = profile.experienceYears || 0;
        h += '<div class="pro-review-card">' +
            '<div class="pro-review-head"><span class="pro-review-icon amber">' + appIcon('wrench') + '</span><div><strong>Perfil técnico</strong><span>' + trades.map(function (t) { return t.title; }).join(', ') + '</span></div></div>' +
            '<div class="pro-review-rows">' +
                '<div class="pro-review-row"><span>Experiencia</span><strong>' + years + (years === 1 ? ' año' : ' años') + '</strong></div>' +
                '<div class="pro-review-row"><span>Herramientas propias</span><strong>' + (profile.hasTools ? 'Sí' : 'No') + '</strong></div>' +
                '<div class="pro-review-row"><span>Tarifa por hora</span><strong>' + formatCurrency(profile.ratePerHour || 0) + '</strong></div>' +
                (profile.portfolio ? '<div class="pro-review-row"><span>Portafolio</span><strong class="pro-review-link">' + proEscape(profile.portfolio) + '</strong></div>' : '') +
            '</div>' +
            (profile.description ? '<p class="pro-review-desc">' + proEscape(profile.description) + '</p>' : '') +
        '</div>';
    }

    h += '<div class="pro-review-card">' +
        '<div class="pro-review-head"><span class="pro-review-icon green">' + appIcon('fileText') + '</span><div><strong>Documentos verificados</strong><span>' + docs.length + ' archivos</span></div></div>' +
        '<div class="pro-verified-docs">' + docs.map(function (doc) {
            var f = profile.docs && profile.docs[doc.id];
            return '<div class="pro-verified-doc">' + appIcon('checkCircle') + '<span class="pro-verified-doc-title">' + doc.title + '</span><span class="pro-verified-doc-file">' + (f ? proEscape(f.name) : 'Verificado') + '</span></div>';
        }).join('') + '</div>' +
    '</div>';

    h += '<div class="pro-cta-row">' +
        '<button type="button" class="btn-primary full" onclick="proGoPanel()">' + appIcon('briefcase') + ' Ir a mi Panel Profesional</button>' +
        '<button type="button" class="btn-secondary full" onclick="proStartApplication(\'update\')">' + appIcon('refresh') + ' Actualizar documentos</button>' +
    '</div>';
    return h;
}

// ---- Acciones del wizard ----
function proToggleProfession(profId) {
    if (!proUI.draft || !proProfession(profId)) return;
    var list = proUI.draft.professions || [];
    var idx = list.indexOf(profId);
    if (idx > -1) list.splice(idx, 1); else list.push(profId);
    proUI.draft.professions = list;
    proUI.notice = '';
    proRerender(false);
}

function proStep1Next() {
    var d = proUI.draft;
    if (!d) return;
    d.professions = PRO_PROFESSIONS.map(function (p) { return p.id; }).filter(function (id) { return d.professions.indexOf(id) !== -1; });
    if (!d.professions.length) { proNotice('Elige al menos un trabajo para continuar.'); return; }
    proUI.step = 2;
    proUI.notice = '';
    proRerender(true);
}

function proValidateProfile(d) {
    var hasDriver = d.professions.indexOf('driver') !== -1;
    var tradeIds = d.professions.filter(function (id) { return id !== 'driver'; });
    if (hasDriver) {
        var v = d.vehicle || {};
        if (!String(v.brand || '').trim()) return 'Escribe la marca de tu vehículo.';
        if (!String(v.model || '').trim()) return 'Escribe el modelo de tu vehículo.';
        var year = parseInt(v.year, 10);
        var maxYear = new Date().getFullYear() + 1;
        if (!year) return 'Escribe el año de tu vehículo.';
        if (year < 2016) return 'Tu vehículo debe ser modelo 2016 o más reciente para Kitu Viajes.';
        if (year > maxYear) return 'Revisa el año de tu vehículo.';
        if (!String(v.color || '').trim()) return 'Escribe el color de tu vehículo.';
        if (!String(v.plate || '').trim()) return 'Escribe las placas de tu vehículo.';
    }
    if (tradeIds.length) {
        var maxExp = tradeIds.reduce(function (m, id) {
            var p = proProfession(id);
            return Math.max(m, p ? p.minExp : 0);
        }, 0);
        var years = parseInt(d.experienceYears, 10);
        if (d.experienceYears === '' || d.experienceYears === null || d.experienceYears === undefined || isNaN(years)) return 'Escribe tus años de experiencia.';
        if (years < 0) return 'Los años de experiencia no pueden ser negativos.';
        if (years < maxExp) return 'Necesitas al menos ' + maxExp + (maxExp === 1 ? ' año' : ' años') + ' de experiencia para ' + (tradeIds.length === 1 ? 'este oficio.' : 'estos oficios.');
        if (!d.hasTools) return 'Necesitas contar con herramientas propias para tu oficio.';
        var rate = parseInt(d.ratePerHour, 10);
        if (!rate || rate < 50) return 'Define tu tarifa por hora (mínimo ' + formatCurrency(50) + ').';
        if (rate > 100000) return 'Revisa tu tarifa por hora.';
    }
    return '';
}

function proStep2Next() {
    var d = proUI.draft;
    if (!d) return;
    var err = proValidateProfile(d);
    if (err) { proNotice(err); return; }
    proUI.step = 3;
    proUI.notice = '';
    proRerender(true);
}

function proStep3Next() {
    var d = proUI.draft;
    if (!d) return;
    var docs = proDocsFor(d.professions);
    var missing = docs.filter(function (doc) { return !(d.docs && d.docs[doc.id]); });
    if (missing.length) {
        proNotice('Faltan ' + missing.length + (missing.length === 1 ? ' documento' : ' documentos') + ' por adjuntar.');
        return;
    }
    proUI.step = 4;
    proUI.notice = '';
    proRerender(true);
}

function proPickDoc(event, docId) {
    var input = event.target;
    var file = input && input.files && input.files[0];
    var d = proUI.draft;
    if (!file || !d) return;
    var maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
        input.value = '';
        proUI.notice = 'El archivo "' + file.name + '" supera los 5 MB. Sube una versión más ligera.';
        proRerender(false);
        showToast('El archivo supera el límite de 5 MB.', 'error');
        return;
    }
    var okType = ['image/', 'application/pdf'].some(function (t) { return String(file.type || '').indexOf(t) === 0; }) || /\.(png|jpe?g|webp|heic|pdf)$/i.test(file.name || '');
    if (!okType) {
        input.value = '';
        proUI.notice = 'Formato no válido. Sube una imagen (JPG, PNG) o un PDF.';
        proRerender(false);
        showToast('Formato no válido. Usa imagen o PDF.', 'error');
        return;
    }
    d.docs[docId] = { name: file.name, size: file.size, type: file.type || '', addedAt: new Date().toISOString() };
    proUI.notice = '';
    proRerender(false);
}

function proRemoveDoc(docId) {
    if (!proUI.draft || !proUI.draft.docs) return;
    delete proUI.draft.docs[docId];
    proUI.notice = '';
    proRerender(false);
}

function proDemoFillDocs() {
    var d = proUI.draft;
    if (!d) return;
    var names = {
        ine: 'INE_frente_reverso.pdf', address: 'comprobante_domicilio.pdf', selfie: 'selfie_verificacion.jpg', bank: 'caratula_clabe.pdf',
        license: 'licencia_conducir.pdf', circulation: 'tarjeta_circulacion.pdf', insurance: 'poliza_seguro.pdf', verification: 'constancia_verificacion.pdf', vehiclePhoto: 'fotos_vehiculo.jpg',
        portfolio: 'portafolio_proyectos.pdf'
    };
    var now = new Date().toISOString();
    proDocsFor(d.professions).forEach(function (doc, i) {
        if (!d.docs[doc.id]) {
            d.docs[doc.id] = {
                name: names[doc.id] || ('certificado_' + String(doc.id).replace('cert_', '') + '.pdf'),
                size: 180000 + i * 14321,
                type: /\.(jpg|jpeg|png)$/i.test(names[doc.id] || '') ? 'image/jpeg' : 'application/pdf',
                addedAt: now,
                demo: true
            };
        }
    });
    proUI.notice = '';
    proRerender(false);
    showToast('Documentos de ejemplo adjuntados.', 'success');
}

function proSubmitApplication() {
    var user = store.get('user');
    var d = proUI.draft;
    if (!user || !d) return;
    if (!d.accepted) { proNotice('Debes aceptar los términos para enviar tu solicitud.'); return; }
    var err = proValidateProfile(d);
    if (err) {
        proUI.step = 2;
        proUI.notice = err;
        proRerender(true);
        showToast(err, 'error');
        return;
    }
    var docs = proDocsFor(d.professions);
    var missing = docs.filter(function (doc) { return !(d.docs && d.docs[doc.id]); });
    if (missing.length) {
        proUI.step = 3;
        proUI.notice = 'Faltan ' + missing.length + (missing.length === 1 ? ' documento' : ' documentos') + ' por adjuntar.';
        proRerender(true);
        showToast(proUI.notice, 'error');
        return;
    }
    var now = new Date().toISOString();
    var prev = store.getProProfile(user.id) || {};
    var isUpdate = prev.status === 'verified' || !!prev.submittedAt;
    var hasDriver = d.professions.indexOf('driver') !== -1;
    var hasTrades = d.professions.some(function (id) { return id !== 'driver'; });
    var profile = {
        status: 'pending',
        professions: d.professions.slice(),
        vehicle: hasDriver ? {
            brand: String(d.vehicle.brand || '').trim(),
            model: String(d.vehicle.model || '').trim(),
            year: parseInt(d.vehicle.year, 10),
            plate: String(d.vehicle.plate || '').trim().toUpperCase(),
            color: String(d.vehicle.color || '').trim(),
            classId: d.vehicle.classId || 'go'
        } : null,
        experienceYears: hasTrades ? (parseInt(d.experienceYears, 10) || 0) : 0,
        hasTools: hasTrades ? !!d.hasTools : false,
        portfolio: hasTrades ? String(d.portfolio || '').trim() : '',
        ratePerHour: hasTrades ? (parseInt(d.ratePerHour, 10) || 0) : 0,
        description: hasTrades ? String(d.description || '').trim() : '',
        docs: JSON.parse(JSON.stringify(d.docs || {})),
        submittedAt: isUpdate ? (prev.submittedAt || now) : now,
        updatedAt: now,
        resubmittedAt: prev.status === 'verified' ? now : (prev.resubmittedAt || null),
        verifiedAt: null,
        reviewedAt: null
    };
    proUI.mode = null;
    proUI.draft = null;
    proUI.step = 1;
    proUI.notice = '';
    proUI.editing = false;
    store.saveProProfile(user.id, profile);
    var msg = prev.status === 'verified'
        ? 'Actualizamos tu solicitud. Revisaremos los nuevos documentos en 24–48 h.'
        : 'Recibimos tu solicitud Pro. Revisaremos tus documentos en 24–48 h.';
    store.addNotification(msg, 'info');
    showToast('Solicitud enviada. Tu cuenta está en revisión.', 'success');
    viewContainer.scrollTop = 0;
}

function proApproveDemo() {
    var user = store.get('user');
    if (!user) return;
    var profile = store.getProProfile(user.id);
    if (!profile || profile.status !== 'pending') return;
    var now = new Date().toISOString();
    var verified = Object.assign({}, profile, { status: 'verified', verifiedAt: now, reviewedAt: now, updatedAt: now });
    proEnsureUI(user);
    proUI.mode = 'approved';
    store.saveProProfile(user.id, verified);
    store.activateProAccount(verified);
    viewContainer.scrollTop = 0;
}

function proGoPanel() {
    var user = store.get('user');
    if (user) proEnsureUI(user);
    proResetTransient();
    if (store.get('role') !== 'provider') {
        store.set('role', 'provider');
    }
    navigate('home');
}

function proVerificationState(user, profile) {
    if (store.isUserVerified()) return 'verified';
    if (profile && profile.status === 'pending') return 'pending';
    return 'incomplete';
}

// ---- Selector de profesiones reutilizable (registro y editar perfil) ----
function proPickerHTML(nameAttr, selectedIds, onChange) {
    var sel = selectedIds || [];
    var onChangeAttr = onChange ? ' onchange="' + onChange + '"' : '';
    var driver = PRO_DRIVER;
    var wide = '<label class="pro-prof-card pro-prof-wide pro-prof-edit">' +
        '<input type="checkbox" value="driver" name="' + nameAttr + '"' + (sel.indexOf('driver') !== -1 ? ' checked' : '') + onChangeAttr + '>' +
        '<span class="pro-prof-icon" style="color:' + driver.color + '">' + appIcon(driver.icon) + '</span>' +
        '<span class="pro-prof-body"><strong class="pro-prof-name">' + driver.title + '</strong><span class="pro-prof-sub">' + driver.subtitle + ' · Auto 2016 o más reciente</span></span>' +
        '<span class="pro-check">' + appIcon('check') + '</span>' +
        '</label>';
    var grid = PRO_TRADES.map(function (p) {
        return '<label class="pro-prof-card pro-prof-edit">' +
            '<input type="checkbox" value="' + p.id + '" name="' + nameAttr + '"' + (sel.indexOf(p.id) !== -1 ? ' checked' : '') + onChangeAttr + '>' +
            '<span class="pro-prof-icon" style="color:' + p.color + '">' + appIcon(p.icon) + '</span>' +
            '<span class="pro-prof-body"><strong class="pro-prof-name">' + p.title + '</strong><span class="pro-prof-sub">' + (p.minExp === 1 ? '1 año' : p.minExp + ' años') + ' de exp.</span></span>' +
            '<span class="pro-check">' + appIcon('check') + '</span>' +
            '</label>';
    }).join('');
    return '<div class="pro-group-label">Conducción</div>' + wide +
        '<div class="pro-group-label">Oficios y profesiones</div>' +
        '<div class="pro-prof-grid">' + grid + '</div>';
}

function proRegisterSectionHTML() {
    return '<div id="professions-section" class="hidden">' +
        '<div class="pro-picker-label">¿Qué trabajo quieres hacer?<span>Elige una o varias opciones</span></div>' +
        '<div class="pro-picker-wrap">' + proPickerHTML('professions', [], 'updateRegisterReqs()') + '</div>' +
        '<div id="reg-requirements-preview" class="pro-req-preview">' + proReqPreviewHTML([]) + '</div>' +
        '<div class="input-group" style="margin-top:14px"><label>Tarifa por hora (' + getActiveSettings().currencySymbol + ' ' + getActiveSettings().currency + ')</label><input type="number" id="reg-rate" placeholder="250" min="50"></div>' +
        '<div class="input-group"><label>Descripción profesional</label><textarea id="reg-desc" placeholder="Describe tu experiencia..." rows="3"></textarea></div>' +
        '<p class="pro-form-note">' + appIcon('info') + '<span>Al crear tu cuenta completarás tus documentos y requisitos en Kitu Pro.</span></p>' +
        '</div>';
}

function updateRegisterReqs() {
    var box = document.getElementById('reg-requirements-preview');
    if (!box) return;
    var ids = [];
    var root = document.getElementById('professions-section');
    if (root) {
        root.querySelectorAll('input[name="professions"]:checked').forEach(function (cb) { ids.push(cb.value); });
    }
    box.innerHTML = proReqPreviewHTML(ids);
}

// ---- REGISTER ----
function renderRegister() {
    viewContainer.innerHTML = '<div class="auth-screen fade-in"><div class="auth-logo small"><svg viewBox="0 0 100 100" class="logo-k medium"><path d="M30 20 L30 80 M30 50 L70 20 M30 50 L70 80" stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none" /></svg><h2>Crear Cuenta</h2><p>Únete a la comunidad Kitu</p></div><form id="register-form" class="auth-form"><div class="input-group"><label>Nombre completo</label><input type="text" id="reg-name" placeholder="Juan Pérez" required></div><div class="input-group"><label>Correo electrónico</label><input type="email" id="reg-email" placeholder="tu@correo.com" required></div><div class="input-group"><label>Teléfono</label><input type="tel" id="reg-phone" placeholder="' + getActiveSettings().translations.phone_placeholder + '" required></div><div class="input-group"><label>Contraseña</label><div class="password-wrapper"><input type="password" id="reg-password" placeholder="Mínimo 6 caracteres" required minlength="6"><button type="button" class="toggle-password" data-target="reg-password" aria-label="Mostrar contraseña">' + appIcon('eye') + '</button></div></div><div class="input-group"><label>¿Cómo usarás Kitu?</label><div class="role-selector"><button type="button" class="role-option active" data-role="client"><span class="role-icon">' + appIcon('home') + '</span><span class="role-label">Necesito servicios</span></button><button type="button" class="role-option" data-role="provider"><span class="role-icon">' + appIcon('wrench') + '</span><span class="role-label">Soy profesional</span></button></div></div>' + proRegisterSectionHTML() + '<button type="submit" class="btn-primary">Crear Cuenta</button></form><p class="auth-switch">¿Ya tienes cuenta? <a href="#" id="go-login">Inicia Sesión</a></p></div>';

    var selectedRole = 'client';
    document.querySelectorAll('.role-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.role-option').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedRole = btn.getAttribute('data-role');
            var profSection = document.getElementById('professions-section');
            if (profSection) profSection.classList.toggle('hidden', selectedRole !== 'provider');
            if (selectedRole === 'provider') updateRegisterReqs();
        });
    });

    document.getElementById('register-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var professions = [];
        if (selectedRole === 'provider') {
            document.querySelectorAll('#professions-section input[name="professions"]:checked').forEach(function (cb) { professions.push(cb.value); });
            if (professions.length === 0) {
                showToast('Elige al menos un trabajo para continuar.', 'error');
                return;
            }
        }

        var submitBtn = e.target.querySelector('button[type="submit"]');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Creando cuenta...';
        submitBtn.disabled = true;

        try {
            await store.register({
                name: document.getElementById('reg-name').value,
                email: document.getElementById('reg-email').value,
                phone: document.getElementById('reg-phone').value,
                address: document.getElementById('reg-address')?.value || '',
                password: document.getElementById('reg-password').value,
                role: selectedRole,
                professions: professions,
                ratePerHour: parseInt(document.getElementById('reg-rate')?.value) || 0,
                description: document.getElementById('reg-desc')?.value || ''
            });
            showToast(selectedRole === 'provider' ? '¡Cuenta creada! Completa tu verificación Pro.' : '¡Bienvenido a Kitu! Tu cuenta ha sido creada.', 'success');
            navigate(selectedRole === 'provider' ? 'pro' : 'home');
        } catch (errVal) {
            showToast(errVal.message || 'Error al registrar usuario.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    document.getElementById('go-login').addEventListener('click', function (e) { e.preventDefault(); navigate('login'); });

    document.querySelectorAll('.toggle-password').forEach(function (toggle) {
        toggle.addEventListener('click', function () {
            var targetId = this.getAttribute('data-target');
            var input = document.getElementById(targetId);
            if (input.type === 'password') {
                input.type = 'text';
                this.innerHTML = appIcon('eyeOff');
                this.setAttribute('aria-label', 'Ocultar contraseña');
            } else {
                input.type = 'password';
                this.innerHTML = appIcon('eye');
                this.setAttribute('aria-label', 'Mostrar contraseña');
            }
        });
    });
}

// ---- HOME (CLIENT) ----
function renderHome() {
    var role = store.get('role');
    if (role === 'provider') return renderProviderHome();

    var user = store.get('user');
    var activeRequests = store.getActiveRequests();
    var addressStr = user?.address || 'Seleccionar ubicación...';
    if (addressStr.length > 25) addressStr = addressStr.substring(0, 22) + '...';

    var activeHTML = '';
    if (activeRequests.length > 0) {
        activeHTML = '<div class="section" style="margin-top: 10px;"><h2 class="section-title">Solicitudes Activas</h2>';
        activeRequests.forEach(function (r) {
            var status = STATUS_LABELS[r.status];
            activeHTML += '<div class="request-card" onclick="navigate(\'request-detail\', {id:\'' + r.id + '\'})">';
            activeHTML += '<div class="request-card-top"><span class="request-service">' + r.serviceTitle + '</span>';
            activeHTML += '<span class="status-badge" style="background:' + status.color + '18; color:' + status.color + '">' + appIcon(statusIconName(r.status)) + ' ' + status.label + '</span></div>';
            activeHTML += '<p class="request-desc-preview">' + r.description.substring(0, 60) + '</p>';
            if (r.providerName) activeHTML += '<div class="request-card-bottom"><span class="text-secondary inline-meta">' + appIcon('user') + ' ' + r.providerName + '</span><span class="text-secondary">' + timeAgo(r.createdAt) + '</span></div>';
            activeHTML += '</div>';
        });
        activeHTML += '</div>';
    }

    var activeRide = store.getActiveRide ? store.getActiveRide() : null;
    var activeRideHTML = '';
    if (activeRide) {
        var rideStatus = RIDE_STATUS_LABELS[activeRide.status] || RIDE_STATUS_LABELS.searching;
        activeRideHTML = '<div class="ride-active-banner" onclick="navigate(\'rides\')"><span class="ride-active-icon">' + appIcon(rideStatusIconName(activeRide.status)) + '</span><div class="ride-active-text"><strong>' + rideStatus.title + (activeRide.driver ? ' · ' + activeRide.driver.name : '') + '</strong><p>' + rideStatus.subtitle + '</p></div><span class="ride-active-cta">Ver ' + appIcon('chevronRight') + '</span></div>';
    }
    var ridePromoHTML = '<div class="ride-promo" onclick="navigate(\'rides\')" role="button" tabindex="0">' +
        '<div class="ride-promo-icon">' + appIcon('car') + '</div>' +
        '<div class="ride-promo-text"><h3>Kitu Viajes</h3><p>Tu carro a un toque, con la mejor ruta por calles.</p></div>' +
        '<span class="ride-promo-cta">Pedir' + appIcon('chevronRight') + '</span></div>';

    var horizontalCatsHTML = SERVICES.map(function (s) {
        return '<div class="service-cat-card" onclick="openNewRequestSheet(\'' + s.id + '\')">' +
            '<div class="service-cat-icon" style="color:' + s.color + ';background:' + hexToRgba(s.color, 0.16) + ';border-color:' + hexToRgba(s.color, 0.26) + '">' + appIcon(serviceIconName(s.id)) + '</div>' +
            '<div class="service-cat-title">' + s.title + '</div></div>';
    }).join('');

    var servicesGridHTML = SERVICES.map(function (s) {
        return '<div class="service-card searchable-card" data-search="' + s.title.toLowerCase() + ' ' + s.desc.toLowerCase() + '" onclick="openNewRequestSheet(\'' + s.id + '\')">' +
            '<span class="service-chevron">' + appIcon('chevronRight') + '</span>' +
            '<div class="icon-wrapper" style="color:' + s.color + ';background:' + hexToRgba(s.color, 0.15) + ';border-color:' + hexToRgba(s.color, 0.24) + '">' + appIcon(serviceIconName(s.id)) + '</div>' +
            '<h3>' + s.title + '</h3><p>' + s.desc + '</p></div>';
    }).join('');

    var proProfile = store.getProProfile(user?.id);
    var hideProPromo = !!(user && user.role === 'provider') || !!(proProfile && proProfile.status === 'verified');
    var proPromoHTML = '';
    if (!hideProPromo) {
        var proPending = !!(proProfile && proProfile.status === 'pending');
        proPromoHTML = '<button type="button" class="pro-promo' + (proPending ? ' pending' : '') + '" onclick="openProArea()">' +
            '<span class="pro-promo-icon">' + appIcon(proPending ? 'clock' : 'bolt') + '</span>' +
            '<span class="pro-promo-text"><span class="pro-promo-eyebrow">Kitu Pro</span><strong>' + (proPending ? 'Solicitud Pro en revisión' : 'Trabaja con nosotros') + '</strong><span>' + (proPending ? 'Estamos revisando tus documentos.' : 'Gana conduciendo o con tu oficio.') + '</span></span>' +
            '<span class="pro-promo-cta">' + (proPending ? 'Ver estado' : 'Empezar') + appIcon('chevronRight') + '</span></button>';
    }

    var inviteHTML = '<div class="promo-banner invite-card" onclick="navigate(\'referrals\')">' +
        '<div class="invite-card-icon">' + appIcon('gift') + '</div>' +
        '<div class="invite-card-text"><h3>Invita y gana</h3><p>Comparte tu código y obtén 10% de descuento.</p></div>' +
        '<span class="promo-chevron">' + appIcon('chevronRight') + '</span></div>';

    viewContainer.innerHTML = '<div class="fade-in home-view">' +
        '<div class="home-header">' +
        '<div class="home-topline"><button type="button" class="location-bar" onclick="navigate(\'edit-profile\')" aria-label="Cambiar ubicación">' + appIcon('pin') + '<span>' + addressStr + '</span>' + appIcon('chevronRight') + '</button></div>' +
        '<div class="search-hero"><h1>¿Qué necesitas hoy?</h1><p class="home-hero-sub">Servicios de confianza y viajes en minutos.</p></div>' +
        '<div class="search-container"><span class="search-icon">' + appIcon('search') + '</span><input type="text" id="search-input" class="search-input" placeholder="Buscar servicios o profesionales" autocomplete="off"></div>' +
        '</div>' +
        activeRideHTML + ridePromoHTML +
        '<div class="horizontal-scroll stagger-in">' + horizontalCatsHTML + '</div>' +
        proPromoHTML +
        inviteHTML +
        activeHTML +
        '<div class="section home-services-section"><div class="section-head"><h2 class="section-title" id="all-services-title">Todos los servicios</h2><span class="section-count" id="all-services-count">8 servicios</span></div><div class="services-grid stagger-in" id="services-grid-container">' + servicesGridHTML + '</div><div id="pro-search-results" style="margin-top:16px"></div></div></div>';

    document.getElementById('search-input').addEventListener('input', function () {
        var query = this.value.toLowerCase().trim();
        document.querySelectorAll('.searchable-card').forEach(function (card) {
            var match = (!query || card.getAttribute('data-search').includes(query));
            card.style.display = match ? '' : 'none';
            card.classList.remove('reveal-now');
            if (match) { void card.offsetWidth; card.classList.add('reveal-now'); }
        });

        // Buscar también profesionales por nombre o profesión
        var proResults = document.getElementById('pro-search-results');
        if (query.length > 0) {
            var matched = MOCK_PROFESSIONALS.filter(function (p) {
                var profTitles = p.professions.map(function (pid) {
                    var s = SERVICES.find(function (ss) { return ss.id === pid; });
                    return s ? s.title.toLowerCase() : '';
                }).join(' ');
                return p.name.toLowerCase().includes(query) || profTitles.includes(query) || p.description.toLowerCase().includes(query);
            });
            if (matched.length > 0) {
                proResults.innerHTML = '<h3 class="section-title" style="margin-top:8px">Profesionales</h3>' + matched.slice(0, 4).map(function (p) {
                    return '<div class="provider-card compact"><div class="provider-avatar initials-avatar" style="background:' + avatarGradient(p.id) + '">' + getInitials(p.name) + '</div><div class="provider-info"><h3>' + p.name + (p.isVerified ? ' <span class="verified-badge" title="Verificado">' + appIcon('shieldCheck') + '</span>' : '') + '</h3><div class="provider-meta"><span class="inline-meta">' + appIcon('starFill') + p.rating + '</span><span>•</span><span>' + formatCurrency(p.ratePerHour) + '/hr</span></div></div><div class="provider-actions"><button class="btn-primary small" onclick="navigate(\'provider-detail\', {id:\'' + p.id + '\'})">Ver</button></div></div>';
                }).join('');
            } else {
                proResults.innerHTML = '';
            }
        } else {
            proResults.innerHTML = '';
        }

        var isSearching = query.length > 0;
        document.querySelector('.horizontal-scroll').style.display = isSearching ? 'none' : '';
        document.querySelector('.promo-banner').style.display = isSearching ? 'none' : '';
        var proPromoEl = document.querySelector('.pro-promo');
        if (proPromoEl) proPromoEl.style.display = isSearching ? 'none' : '';
        document.getElementById('all-services-title').textContent = isSearching ? 'Resultados' : 'Todos los servicios';
        var countEl = document.getElementById('all-services-count');
        if (countEl) countEl.textContent = isSearching ? '' : '8 servicios';
    });
}

// ---- HOME (PROVIDER) ----
function renderProviderHome() {
    var user = store.get('user');
    var isAvailable = store.isAvailable();
    var myRequests = store.getProviderRequests();
    var pendingRequests = myRequests.filter(function (r) { return r.status === 'pending'; });
    var activeJobs = myRequests.filter(function (r) { return r.status === 'accepted' || r.status === 'in_progress'; });

    var proProfile = store.getProProfile(user?.id);
    var proState = proVerificationState(user, proProfile);

    var chipsHTML = PRO_PROFESSIONS.map(function (p) {
        var selected = user?.professions?.includes(p.id);
        return '<button class="chip ' + (selected ? 'active' : '') + '" onclick="toggleProfession(\'' + p.id + '\')">' + appIcon(p.icon) + ' ' + p.title + '</button>';
    }).join('');

    var pendingHTML = '';
    if (pendingRequests.length > 0) {
        pendingHTML = '<div class="section"><h2 class="section-title">' + appIcon('bell') + ' Nuevas Solicitudes</h2>';
        pendingRequests.forEach(function (r) {
            var urg = URGENCY_OPTIONS.find(function (u) { return u.id === r.urgency; });
            var schedHTML = '';
            if (r.scheduledAt) {
                var schedDate = new Date(r.scheduledAt);
                schedHTML = '<p class="job-address">' + appIcon('calendar') + ' Programada: ' + schedDate.toLocaleString(getActiveSettings().locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</p>';
            }
            var hasQuote = r.quote !== null && r.quote !== undefined;
            var budgetHTML = '';
            if (r.priceMin || r.priceMax) {
                budgetHTML = '<p class="job-address">' + appIcon('banknote') + ' Presupuesto: ' + (r.priceMin ? formatCurrency(r.priceMin) : '') + (r.priceMin && r.priceMax ? ' – ' : '') + (r.priceMax ? formatCurrency(r.priceMax) : (r.priceMin ? ' o más' : '')) + '</p>';
            } else {
                budgetHTML = '<p class="job-address">' + appIcon('banknote') + ' Sin límite de presupuesto</p>';
            }
            var couponBadge = r.couponCode ? '<p class="job-address">' + appIcon('ticket') + ' Cupón: ' + r.couponCode + '</p>' : '';
            var photosBadge = (r.photoUrls && r.photoUrls.length > 0) ? '<p class="job-address">' + appIcon('camera') + ' ' + r.photoUrls.length + ' foto' + (r.photoUrls.length > 1 ? 's' : '') + ' adjunta' + (r.photoUrls.length > 1 ? 's' : '') + '</p>' : '';
            pendingHTML += '<div class="job-card"><div class="job-card-header"><span class="job-service">' + r.serviceTitle + '</span><span class="inline-meta">' + appIcon(r.urgency === 'urgent' ? 'alert' : 'clock') + ' ' + r.urgency + '</span></div><p class="job-desc">' + r.description + '</p><p class="job-address">' + appIcon('pin') + ' ' + r.address + '</p>' + budgetHTML + couponBadge + photosBadge + schedHTML + '<div class="job-actions"><button class="btn-accept" onclick="quoteRequest(\'' + r.id + '\')">' + (hasQuote ? 'Cotización enviada' : 'Enviar cotización') + '</button><button class="btn-decline" onclick="acceptRequest(\'' + r.id + '\')">Aceptar directo</button></div></div>';
        });
        pendingHTML += '</div>';
    }

    var activeHTML = '';
    if (activeJobs.length > 0) {
        activeHTML = '<div class="section"><h2 class="section-title">Trabajos Activos</h2>';
        activeJobs.forEach(function (r) {
            var status = STATUS_LABELS[r.status];
            activeHTML += '<div class="request-card" onclick="navigate(\'request-detail\', {id:\'' + r.id + '\'})">';
            activeHTML += '<div class="request-card-top"><span class="request-service">' + r.serviceTitle + '</span>';
            activeHTML += '<span class="status-badge" style="background:' + status.color + '18; color:' + status.color + '">' + appIcon(statusIconName(r.status)) + ' ' + status.label + '</span></div>';
            activeHTML += '<p class="request-desc-preview">' + r.description.substring(0, 60) + '</p></div>';
        });
        activeHTML += '</div>';
    }

    var emptyHTML = '';
    if (pendingRequests.length === 0 && activeJobs.length === 0) {
        if (!isAvailable) {
            emptyHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('pause') + '</span><p>Estás en pausa</p><p class="text-secondary" style="margin-top:4px;font-size:13px">Activa tu disponibilidad para recibir solicitudes</p></div>';
        } else {
            emptyHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('clipboard') + '</span><p>No hay solicitudes disponibles</p><p class="text-secondary" style="margin-top:4px;font-size:13px">Aparecerán según tus profesiones</p></div>';
        }
    }

    var availabilityHTML = '<div class="availability-card"><div class="availability-info"><div class="availability-title">' + (isAvailable ? appIcon('dot', 'icon-online') + ' Disponible para trabajar' : appIcon('pause') + ' En pausa') + '</div><div class="text-secondary" style="font-size:12px">' + (isAvailable ? 'Recibes solicitudes en tiempo real' : 'No recibirás solicitudes nuevas') + '</div></div><label class="switch"><input type="checkbox" id="availability-toggle" ' + (isAvailable ? 'checked' : '') + '><span class="slider"></span></label></div>';

    // Tarjeta de estado de verificación Pro
    var statusIcon = proState === 'verified' ? 'shieldCheck' : (proState === 'pending' ? 'clock' : 'alert');
    var statusTitle = proState === 'verified' ? 'Cuenta Pro verificada' : (proState === 'pending' ? 'Solicitud en revisión' : 'Completa tu verificación');
    var statusSub = proState === 'verified'
        ? (proProfile && proProfile.verifiedAt ? 'Verificado el ' + formatProDate(proProfile.verifiedAt) : 'Tus documentos están al día.')
        : (proState === 'pending' ? 'Estamos revisando tus documentos (24 a 48 h).' : 'Sube tus documentos para activar tu cuenta Pro.');
    var statusPct = proState === 'verified' ? 100 : (proState === 'pending' ? 66 : 0);
    var statusCardHTML = '<button type="button" class="pro-status-card ' + proState + '" onclick="openProArea()">' +
        '<span class="pro-status-icon">' + appIcon(statusIcon) + '</span>' +
        '<span class="pro-status-info"><strong>' + statusTitle + '</strong><span>' + statusSub + '</span>' +
        '<span class="pro-status-bar"><span style="width:' + statusPct + '%"></span></span></span>' +
        '<span class="pro-status-trailing">' + (proState === 'incomplete' ? '<span class="pro-status-cta">Comenzar</span>' : '') + appIcon('chevronRight') + '</span>' +
        '</button>';

    // Tarjeta del vehículo para conductores
    var driverActive = !!(user?.professions || []).includes('driver');
    var vehicleHTML = '';
    if (driverActive) {
        var vehicle = (proProfile && proProfile.vehicle) || user?.vehicle || null;
        if (vehicle && (vehicle.brand || vehicle.model)) {
            var vyear = parseInt(vehicle.year, 10) || '';
            vehicleHTML = '<div class="pro-vehicle-card">' +
                '<span class="pro-vehicle-icon">' + appIcon('carFront') + '</span>' +
                '<div class="pro-vehicle-info"><strong>Tu vehículo</strong><span>' + proEscape(vehicle.brand) + ' ' + proEscape(vehicle.model) + (vyear ? ' ' + vyear : '') + ' · ' + proEscape(vehicle.color || '') + '</span><span class="pro-vehicle-meta">' + appIcon('idCard') + ' ' + proEscape(String(vehicle.plate || '').toUpperCase()) + ' · ' + proRideClassLabel(vehicle.classId) + '</span></div>' +
                '</div>';
        } else {
            vehicleHTML = '<button type="button" class="pro-vehicle-card empty" onclick="openProArea()">' +
                '<span class="pro-vehicle-icon">' + appIcon('carFront') + '</span>' +
                '<div class="pro-vehicle-info"><strong>Registra tu vehículo</strong><span>Agrega marca, modelo, placas y documentos en tu solicitud Pro.</span></div>' +
                '<span class="pro-status-trailing">' + appIcon('chevronRight') + '</span></button>';
        }
    }

    // Resumen de requisitos por profesión activa
    var activeProfs = (user?.professions || []).filter(function (pid) { return !!proProfession(pid); });
    var reqsHTML = '';
    if (activeProfs.length) {
        var reqData = proProfile || { docs: {}, vehicle: (user && user.vehicle) || {}, experienceYears: 0, hasTools: false };
        reqsHTML = '<div class="section"><div class="section-head"><h2 class="section-title">Requisitos de tus profesiones</h2><button type="button" class="btn-text" onclick="openProArea()">Ver todo</button></div>' +
            activeProfs.map(function (pid) {
                var p = proProfession(pid);
                if (proState === 'verified' && !proProfile) {
                    return '<div class="pro-req-card"><div class="pro-req-head"><span class="pro-req-icon" style="color:' + p.color + '">' + appIcon(p.icon) + '</span><strong>' + p.title + '</strong><span class="pro-req-count ok">' + appIcon('shieldCheck') + ' Verificado</span></div></div>';
                }
                return proReqCardHTML(pid, reqData);
            }).join('') + '</div>';
    }

    viewContainer.innerHTML = '<div class="fade-in"><h1 class="greeting">Panel <span class="accent">Profesional</span></h1>' + statusCardHTML + availabilityHTML + '<div class="stats-grid"><div class="stat-card" onclick="navigate(\'wallet\')" style="cursor:pointer"><div class="stat-value">' + formatCurrency(user?.earnings || 0) + '</div><div class="stat-label">Ganancias</div></div><div class="stat-card"><div class="stat-value">' + (user?.totalJobs || 0) + '</div><div class="stat-label">Trabajos</div></div><div class="stat-card"><div class="stat-value inline-meta">' + appIcon('starFill') + ' ' + ((user?.rating || 5.0).toFixed(1)) + '</div><div class="stat-label">Rating</div></div></div><div class="section"><h2 class="section-title">Tus Profesiones</h2><div class="chips-row">' + chipsHTML + '</div></div>' + vehicleHTML + pendingHTML + activeHTML + emptyHTML + reqsHTML + '</div>';

    document.getElementById('availability-toggle').addEventListener('change', function () {
        store.setAvailability(this.checked).then(function () {
            renderView('home');
        }).catch(function (err) {
            showToast('Error al cambiar disponibilidad: ' + err.message, 'error');
        });
    });
}

// ---- MAP LOCATION PICKER (Fullscreen) ----
window.openMapPicker = function (initialCoords, onConfirm) {
    if (typeof L === 'undefined') {
        showToast('No se pudo cargar el mapa. Revisa tu conexión.', 'error');
        return;
    }

    var lat = initialCoords?.lat || store.get('user')?.lat || CONFIG.DEFAULT_LAT || 19.4326;
    var lng = initialCoords?.lng || store.get('user')?.lng || CONFIG.DEFAULT_LNG || -99.1332;

    var overlay = document.createElement('div');
    overlay.className = 'map-picker-overlay';
    overlay.innerHTML = '<div class="map-picker-header"><button class="btn-icon" id="mp-close" aria-label="Cerrar">' + appIcon('x') + '</button><h2>Elige tu ubicación</h2><span class="mp-gps-status" id="mp-gps-status"></span></div>' +
        '<div class="map-picker-map" id="mp-map"></div>' +
        '<button class="map-locate-btn" id="mp-locate" aria-label="Ir a mi ubicación"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><circle cx="12" cy="12" r="9" opacity="0.4"></circle><line x1="12" y1="1" x2="12" y2="5"></line><line x1="12" y1="19" x2="12" y2="23"></line><line x1="1" y1="12" x2="5" y2="12"></line><line x1="19" y1="12" x2="23" y2="12"></line></svg></button>' +
        '<div class="map-picker-footer"><div class="mp-address-label" id="mp-address">Obteniendo dirección...</div><button class="btn-primary" id="mp-confirm">' + appIcon('check') + ' Confirmar ubicación</button></div>';

    document.body.appendChild(overlay);

    var map = L.map('mp-map', { zoomControl: false }).setView([lat, lng], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);

    var marker = L.marker([lat, lng], { draggable: true }).addTo(map);

    var addressEl = document.getElementById('mp-address');
    var gpsStatusEl = document.getElementById('mp-gps-status');
    var resolvedAddress = null;
    var geocodeSeq = 0;

    function coordsLabel(ll) {
        return ll.lat.toFixed(5) + ', ' + ll.lng.toFixed(5);
    }

    function updateAddress() {
        var ll = marker.getLatLng();
        resolvedAddress = null;
        addressEl.textContent = coordsLabel(ll);
        var seq = ++geocodeSeq;
        // Reverse geocoding para dirección legible
        fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + ll.lat + '&lon=' + ll.lng + '&accept-language=' + (getActiveSettings() ? getActiveSettings().locale.split('-')[0] : 'es'))
            .then(function (r) { return r.json(); })
            .then(function (d) {
                if (seq !== geocodeSeq) return;
                if (d && d.display_name) {
                    var parts = d.display_name.split(', ').slice(0, 3).join(', ');
                    resolvedAddress = parts;
                    addressEl.textContent = parts;
                }
            })
            .catch(function () { });
    }

    updateAddress();

    marker.on('dragend', updateAddress);
    map.on('click', function (e) {
        marker.setLatLng(e.latlng);
        updateAddress();
    });

    // Botón "Ir a mi ubicación actual" (derecha)
    document.getElementById('mp-locate').addEventListener('click', function () {
        if (!navigator.geolocation) {
            showToast('Tu navegador no soporta geolocalización.', 'error');
            return;
        }
        gpsStatusEl.textContent = 'Buscando...';
        gpsStatusEl.classList.add('loading');
        navigator.geolocation.getCurrentPosition(function (pos) {
            var clat = pos.coords.latitude;
            var clng = pos.coords.longitude;
            marker.setLatLng([clat, clng]);
            map.setView([clat, clng], 17);
            located = true;
            gpsStatusEl.textContent = '';
            gpsStatusEl.classList.remove('loading');
            updateAddress();
            showToast('Esta es tu ubicación actual.', 'success');
        }, function (err) {
            gpsStatusEl.textContent = '';
            gpsStatusEl.classList.remove('loading');
            showToast('No se pudo obtener tu ubicación. Activa el GPS y los permisos.', 'warning');
        }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    });

    // Cerrar
    function closePicker() {
        overlay.remove();
        map.remove();
    }
    document.getElementById('mp-close').addEventListener('click', closePicker);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closePicker(); });

    // Confirmar
    document.getElementById('mp-confirm').addEventListener('click', function () {
        var ll = marker.getLatLng();
        var addr = resolvedAddress || coordsLabel(ll);
        closePicker();
        if (onConfirm) onConfirm({ lat: ll.lat, lng: ll.lng, address: addr });
    });
};

// ---- NEW REQUEST (Uber Bottom Sheet style) ----
window.openNewRequestSheet = function (serviceId) {
    var service = SERVICES.find(function (s) { return s.id === serviceId; }) || SERVICES[0];
    var userAddress = store.get('user')?.address || '';
    var savedAddresses = store.getAddressBook();
    var paymentMethods = store.getPaymentMethods();

    var addressBookHTML = '';
    if (savedAddresses.length > 0) {
        var addrOptions = savedAddresses.map(function (a) {
            return '<option value="' + a.address + '">' + (a.label || 'Dirección') + '</option>';
        }).join('');
        addressBookHTML = '<div class="input-group"><label>Dirección guardada</label><select id="req-saved-address"><option value="">Seleccionar de la libreta...</option>' + addrOptions + '</select></div>';
    }

    var paymentHTML = '';
    if (paymentMethods.length > 0) {
        var pmOptions = paymentMethods.map(function (m, i) {
            var label = m.brand === 'Efectivo' ? 'Efectivo' : m.brand + ' •••• ' + m.last4;
            return '<button type="button" class="urgency-btn ' + (i === 0 ? 'active' : '') + '" data-pmid="' + m.id + '" style="flex:1; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon(m.brand === 'Efectivo' ? 'banknote' : 'creditCard') + '</span><span>' + (m.last4 ? '•••• ' + m.last4 : m.brand) + '</span></button>';
        }).join('');
        paymentHTML = '<div class="input-group"><label>Método de pago</label><div style="display:flex; gap:8px;">' + pmOptions + '</div></div>';
    }

    var coupons = store.getCoupons();
    var couponsHTML = '';
    if (coupons.length > 0) {
        var couponChips = coupons.filter(function (c) { return !c.used; }).map(function (c, i) {
            return '<button type="button" class="urgency-btn ' + (i === 0 ? 'active' : '') + '" data-coupon="' + c.code + '" style="flex:1; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('ticket') + '</span><span>' + c.code + '</span></button>';
        }).join('');
        couponsHTML = '<div class="input-group"><label>Cupón de descuento</label><div style="display:flex; gap:8px; flex-wrap:wrap;">' + couponChips + '</div></div>';
    }

    var overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';

    var urgencyHTML = URGENCY_OPTIONS.map(function (u) {
        return '<button type="button" class="urgency-btn ' + (u.id === 'normal' ? 'active' : '') + '" data-urgency="' + u.id + '" style="flex:1; padding: 10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon(u.id === 'urgent' ? 'alert' : (u.id === 'low' ? 'leaf' : 'clock')) + '</span><span>' + u.label + '</span></button>';
    }).join('');

    var minSched = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);

    overlay.innerHTML = '<div class="uber-bottom-sheet" id="request-sheet" onclick="event.stopPropagation()">' +
        '<div class="sheet-handle"></div>' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 16px;">' +
        '<h2 style="font-size: 20px; font-weight:800; display:flex; align-items:center; gap:8px;">' + appIcon(serviceIconName(service.id)) + ' ' + service.title + '</h2>' +
        '<button class="btn-icon" id="close-sheet" aria-label="Cerrar">' + appIcon('x') + '</button>' +
        '</div>' +
        '<div class="mini-map" id="sheet-map"><div class="mini-map-hint">' + appIcon('pin') + ' Toca para elegir tu ubicación</div><button type="button" class="mini-map-locate" id="mini-locate" aria-label="Ir a mi ubicación">' + appIcon('locate') + '</button></div>' +
        '<form id="request-form">' +
        addressBookHTML +
        '<div class="input-group"><input type="text" id="req-address" placeholder="Confirma tu ubicación..." value="' + userAddress + '" required style="font-weight:600; font-size:15px; padding:14px; background:var(--bg-tertiary); border:1px solid var(--border); border-radius:12px; width:100%; color:var(--text);"></div>' +
        '<div class="input-group"><textarea id="req-desc" placeholder="¿Qué problema tienes exactamente?" rows="2" required style="font-size:14px; padding:14px; background:var(--bg-tertiary); border:1px solid var(--border); border-radius:12px; width:100%; color:var(--text); font-family:var(--font); outline:none; resize:none;"></textarea></div>' +
        '<div class="input-group"><label>Fotos del problema (opcional)</label><div class="photo-uploader"><input type="file" id="req-photos" accept="image/*" multiple style="display:none"><div class="photo-thumbs" id="photo-thumbs"></div><button type="button" class="photo-add-btn" id="photo-add">' + appIcon('camera') + '<span>Agregar foto</span></button></div></div>' +
        '<div class="input-group"><label>Urgencia</label><div style="display:flex; gap:8px;">' + urgencyHTML + '</div></div>' +
        '<div class="input-group"><label>¿Cuándo?</label><div style="display:flex; gap:8px;">' +
        '<button type="button" class="urgency-btn active" data-sched="now" style="flex:1; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('bolt') + '</span><span>Lo antes posible</span></button>' +
        '<button type="button" class="urgency-btn" data-sched="later" style="flex:1; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('calendar') + '</span><span>Programar cita</span></button>' +
        '</div></div>' +
        '<div class="input-group hidden" id="sched-field"><label>Fecha y hora</label><input type="datetime-local" id="req-scheduled" min="' + minSched + '" style="font-size:15px;"></div>' +
        '<div class="input-group"><label>Presupuesto</label><div style="display:flex; gap:8px; flex-wrap:wrap;">' +
        '<button type="button" class="urgency-btn budget-btn active" data-min="" data-max="" style="flex:1; min-width:30%; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('message') + '</span><span>Sin límite</span></button>' +
        '<button type="button" class="urgency-btn budget-btn" data-min="100" data-max="500" style="flex:1; min-width:30%; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('banknote') + '</span><span>$100–500</span></button>' +
        '<button type="button" class="urgency-btn budget-btn" data-min="500" data-max="1500" style="flex:1; min-width:30%; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('wallet') + '</span><span>$500–1500</span></button>' +
        '<button type="button" class="urgency-btn budget-btn" data-min="1500" data-max="" style="flex:1; min-width:30%; padding:10px; font-size:12px;"><span class="sheet-choice-icon">' + appIcon('sparkles') + '</span><span>+$1500</span></button>' +
        '</div></div>' +
        paymentHTML +
        couponsHTML +
        '<button type="submit" class="btn-primary" style="padding:16px; font-size:16px; border-radius:16px; margin-top:8px;">Pedir Servicio Ahora</button>' +
        '</form>' +
        '</div>';

    document.body.appendChild(overlay);

    var closeSheet = function () {
        document.getElementById('request-sheet').style.transform = 'translateY(100%)';
        overlay.style.opacity = '0';
        setTimeout(function () { overlay.remove(); }, 300);
    };

    document.getElementById('close-sheet').addEventListener('click', closeSheet);
    overlay.addEventListener('click', closeSheet);

    var selectedUrgency = 'normal';
    overlay.querySelectorAll('.urgency-btn[data-urgency]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.urgency-btn[data-urgency]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedUrgency = btn.getAttribute('data-urgency');
        });
    });

    var selectedSched = 'now';
    var selectedPaymentId = paymentMethods.length > 0 ? paymentMethods[0].id : null;
    var selectedBudget = { min: null, max: null };
    var selectedCoupon = coupons.length > 0 ? coupons[0].code : null;
    overlay.querySelectorAll('.urgency-btn[data-sched]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.urgency-btn[data-sched]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedSched = btn.getAttribute('data-sched');
            document.getElementById('sched-field').classList.toggle('hidden', selectedSched === 'now');
        });
    });

    overlay.querySelectorAll('.budget-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.budget-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedBudget = {
                min: btn.getAttribute('data-min') ? parseInt(btn.getAttribute('data-min')) : null,
                max: btn.getAttribute('data-max') ? parseInt(btn.getAttribute('data-max')) : null
            };
        });
    });

    overlay.querySelectorAll('.urgency-btn[data-coupon]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.urgency-btn[data-coupon]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedCoupon = btn.getAttribute('data-coupon');
        });
    });

    overlay.querySelectorAll('.urgency-btn[data-pmid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.urgency-btn[data-pmid]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedPaymentId = btn.getAttribute('data-pmid');
        });
    });

    var savedAddrSelect = document.getElementById('req-saved-address');
    if (savedAddrSelect) {
        savedAddrSelect.addEventListener('change', function () {
            if (this.value) document.getElementById('req-address').value = this.value;
        });
    }

    // ---- Selector de ubicación en el mapa (mini + fullscreen) ----
    var selectedCoords = null;
    var miniMap = null;
    var miniMarker = null;

    function placeMiniMap(lat, lng) {
        if (miniMap && miniMarker) {
            miniMap.setView([lat, lng], 15);
            miniMarker.setLatLng([lat, lng]);
        }
    }

    // Initialize Mini Map
    setTimeout(function () {
        var mapEl = document.getElementById('sheet-map');
        if (mapEl && window.L) {
            var lat = store.get('user')?.lat || CONFIG.DEFAULT_LAT || 19.4326;
            var lng = store.get('user')?.lng || CONFIG.DEFAULT_LNG || -99.1332;
            miniMap = L.map('sheet-map', { zoomControl: false }).setView([lat, lng], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(miniMap);
            miniMarker = L.marker([lat, lng]).addTo(miniMap);
        }
    }, 400);

    // Abrir el selector de ubicación a pantalla completa
    function openLocationPicker() {
        openMapPicker(selectedCoords, function (res) {
            selectedCoords = { lat: res.lat, lng: res.lng };
            document.getElementById('req-address').value = res.address;
            placeMiniMap(res.lat, res.lng);
            showToast('Ubicación confirmada', 'success');
        });
    }

    var sheetMapEl = document.getElementById('sheet-map');
    sheetMapEl.addEventListener('click', openLocationPicker);
    document.getElementById('mini-locate').addEventListener('click', function (e) {
        e.stopPropagation();
        openLocationPicker();
    });

    // ---- Subida de fotos ----
    var photoUrls = [];
    var photoInput = document.getElementById('req-photos');
    document.getElementById('photo-add').addEventListener('click', function () { photoInput.click(); });
    photoInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(this.files || []);
        files.forEach(function (file) {
            if (photoUrls.length >= 4) { showToast('Máximo 4 fotos.', 'warning'); return; }
            if (!file.type.startsWith('image/')) return;
            var reader = new FileReader();
            reader.onload = function (e) {
                // Comprimir a máx 800px para no saturar localStorage
                var img = new Image();
                img.onload = function () {
                    var canvas = document.createElement('canvas');
                    var scale = Math.min(1, 800 / Math.max(img.width, img.height));
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                    var dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    photoUrls.push(dataUrl);
                    renderPhotoThumbs();
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
        this.value = '';
    });

    function renderPhotoThumbs() {
        var box = document.getElementById('photo-thumbs');
        box.innerHTML = photoUrls.map(function (url, i) {
            return '<div class="photo-thumb"><img src="' + url + '" alt="Foto ' + (i + 1) + '"><button type="button" class="photo-thumb-remove" onclick="removeRequestPhoto(' + i + ')" aria-label="Quitar foto">' + appIcon('x') + '</button></div>';
        }).join('');
        document.getElementById('photo-add').style.display = photoUrls.length >= 4 ? 'none' : '';
    }
    window.removeRequestPhoto = function (idx) {
        photoUrls.splice(idx, 1);
        renderPhotoThumbs();
    };

    document.getElementById('request-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Buscando...'; submitBtn.disabled = true;

        try {
            var scheduledAt = null;
            if (selectedSched === 'later') {
                var schedVal = document.getElementById('req-scheduled').value;
                if (!schedVal) {
                    showToast('Selecciona una fecha para tu cita.', 'warning');
                    submitBtn.textContent = 'Pedir Servicio Ahora'; submitBtn.disabled = false;
                    return;
                }
                scheduledAt = new Date(schedVal).toISOString();
            }
            await store.createRequest({
                serviceId: service.id, serviceTitle: service.title,
                description: document.getElementById('req-desc').value,
                urgency: selectedUrgency, address: document.getElementById('req-address').value,
                scheduledAt: scheduledAt,
                paymentMethodId: selectedPaymentId,
                lat: selectedCoords?.lat || null,
                lng: selectedCoords?.lng || null,
                priceMin: selectedBudget.min,
                priceMax: selectedBudget.max,
                couponCode: selectedCoupon,
                photoUrls: photoUrls
            });
            showToast('Buscando profesionales cerca de ti...', 'success');
            closeSheet();
            setTimeout(function () { navigate('home'); }, 300);
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
            submitBtn.textContent = 'Pedir Servicio Ahora'; submitBtn.disabled = false;
        }
    });
};

// ---- SELECT PROVIDER ----
function renderSelectProvider() {
    var serviceId = _viewParams.serviceId;
    var favIds = store.getFavorites();
    var allPros = MOCK_PROFESSIONALS.filter(function (p) { return p.professions.includes(serviceId); });

    var stepperHTML = '<div class="stepper"><div class="stepper-step"><div class="step-circle done">' + appIcon('check') + '</div></div><div class="step-line done"></div><div class="stepper-step"><div class="step-circle active">2</div></div><div class="step-line"></div><div class="stepper-step"><div class="step-circle">3</div></div></div>';

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'requests\')">' + appIcon('arrowLeft') + 'Volver</button>' + stepperHTML + '<h2 class="page-title">Elige profesional</h2><p class="text-secondary" style="margin-top:-12px;margin-bottom:16px"><span id="pro-count">' + allPros.length + '</span> disponibles cerca de ti</p>' +
        '<div class="filter-bar"><button class="filter-chip active" data-sort="recommended">Recomendados</button><button class="filter-chip" data-sort="rating">' + appIcon('starFill') + ' Mejor rating</button><button class="filter-chip" data-sort="price">' + appIcon('banknote') + ' Menor precio</button><button class="filter-chip" data-sort="distance">' + appIcon('pin') + ' Más cerca</button><button class="filter-chip" data-sort="favorites">' + appIcon('starFill') + ' Favoritos</button><button class="filter-chip" data-sort="online">' + appIcon('dot', 'icon-online') + ' En línea</button></div>' +
        '<div class="providers-list" id="providers-list">' + buildProviderCards(allPros, favIds) + '</div></div>';

    document.querySelectorAll('.filter-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
            document.querySelectorAll('.filter-chip').forEach(function (c) { c.classList.remove('active'); });
            chip.classList.add('active');
            var sort = chip.getAttribute('data-sort');
            var list = allPros.slice();
            if (sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });
            else if (sort === 'price') list.sort(function (a, b) { return a.ratePerHour - b.ratePerHour; });
            else if (sort === 'distance') list.sort(function (a, b) { return a.distance - b.distance; });
            else if (sort === 'favorites') list = list.filter(function (p) { return favIds.includes(p.id); });
            else if (sort === 'online') list = list.filter(function (p) { return p.isAvailable !== false; });
            document.getElementById('providers-list').innerHTML = buildProviderCards(list, favIds);
            document.getElementById('pro-count').textContent = list.length;
        });
    });

    // Búsqueda geográfica real con PostGIS (Supabase) cuando hay coordenadas
    if (store.supabase && store.get('user')) {
        var user = store.get('user');
        var lat = user.lat || user.latitude || CONFIG.DEFAULT_LAT || 19.4326;
        var lng = user.lng || user.longitude || CONFIG.DEFAULT_LNG || -99.1332;
        store.fetchNearbyProviders(lat, lng, serviceId, 15000).then(function (realPros) {
            if (realPros && realPros.length > 0) {
                var merged = realPros.map(function (rp) {
                    return {
                        id: rp.id,
                        name: rp.name,
                        avatar: '',
                        professions: [serviceId],
                        rating: rp.rating || 5.0,
                        totalJobs: 0,
                        ratePerHour: rp.rate_per_hour || 250,
                        description: 'Profesional verificado cerca de ti.',
                        lat: lat, lng: lng,
                        distance: rp.distance ? (rp.distance / 1000).toFixed(1) : 1,
                        isVerified: true,
                        isAvailable: true,
                        isReal: true
                    };
                });
                allPros = merged;
                document.getElementById('providers-list').innerHTML = buildProviderCards(allPros, favIds);
                document.getElementById('pro-count').textContent = allPros.length;
            }
        }).catch(function () { });
    }
}

function buildProviderCards(pros, favIds) {
    if (pros.length === 0) {
        return '<div class="empty-state"><span class="empty-icon">' + appIcon('search') + '</span><p>No hay profesionales con ese filtro</p></div>';
    }
    return pros.map(function (p) {
        var isFav = favIds.includes(p.id);
        var onlineBadge = p.isAvailable === false
            ? '<span class="online-badge offline">' + appIcon('dot') + ' Offline</span>'
            : '<span class="online-badge">' + appIcon('dot') + ' En línea</span>';
        return '<div class="provider-card"><div class="provider-avatar initials-avatar" style="background:' + avatarGradient(p.id) + '">' + getInitials(p.name) + '</div><div class="provider-info"><h3>' + p.name + (p.isVerified ? ' <span class="verified-badge" title="Verificado">' + appIcon('shieldCheck') + '</span>' : '') + '</h3><div class="provider-meta"><span class="inline-meta">' + appIcon('starFill') + p.rating + '</span><span>•</span><span>' + p.totalJobs + ' trabajos</span><span>•</span><span class="inline-meta">' + appIcon('pin') + p.distance + ' km</span></div>' + onlineBadge + '<p class="provider-desc">' + p.description + '</p><div class="provider-rate">' + formatCurrency(p.ratePerHour) + '<small>/hr</small></div></div><div class="provider-actions"><button class="btn-icon fav-btn ' + (isFav ? 'active' : '') + '" onclick="toggleFavorite(\'' + p.id + '\')" aria-label="Favorito">' + appIcon(isFav ? 'starFill' : 'star') + '</button><button class="btn-secondary" onclick="navigate(\'provider-detail\', {id:\'' + p.id + '\'})">Ver</button><button class="btn-primary small" onclick="selectProvider(\'' + p.id + '\')">Solicitar</button></div></div>';
    }).join('');
}

// ---- PROVIDER DETAIL ----
function renderProviderDetail() {
    var pro = MOCK_PROFESSIONALS.find(function (p) { return p.id === _viewParams.id; });
    if (!pro) return navigate('home');
    var ratings = store.getProviderRatings(pro.id);
    var profNames = pro.professions.map(function (pid) { var s = SERVICES.find(function (ss) { return ss.id === pid; }); return s ? s.title : pid; });
    var isFav = store.isFavorite(pro.id);

    var ratingsHTML = '';
    if (ratings.length > 0) {
        ratingsHTML = '<div class="section"><h3 class="section-title">Reseñas (' + ratings.length + ')</h3>';
        ratings.forEach(function (r) { ratingsHTML += '<div class="review-card">' + starsHTML(r.stars) + '<p>' + r.comment + '</p><span class="text-secondary" style="font-size:12px">' + timeAgo(r.createdAt) + '</span></div>'; });
        ratingsHTML += '</div>';
    }

    var profChips = pro.professions.map(function (pid) {
        var ps = SERVICES.find(function (ss) { return ss.id === pid; });
        return ps ? '<span class="chip active">' + appIcon(serviceIconName(ps.id)) + ' ' + ps.title + '</span>' : '<span class="chip active">' + profNames[pro.professions.indexOf(pid)] + '</span>';
    }).join('');
    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'home\')">' + appIcon('arrowLeft') + 'Volver</button>' +
        '<div class="provider-profile-card"><div class="provider-profile">' +
        '<div class="provider-avatar large initials-avatar" style="background:' + avatarGradient(pro.id) + '">' + getInitials(pro.name) + '</div>' +
        '<button class="btn-icon fav-toggle ' + (isFav ? 'active' : '') + '" onclick="toggleFavorite(\'' + pro.id + '\')" aria-label="Favorito">' + appIcon(isFav ? 'starFill' : 'star') + '</button>' +
        '<h2>' + pro.name + (pro.isVerified ? ' <span class="verified-badge large" title="Profesional verificado">' + appIcon('shieldCheck') + '</span>' : '') + '</h2>' +
        (pro.isVerified ? '<span class="verified-chip">' + appIcon('shieldCheck') + ' Verificado por Kitu</span>' : '<span class="verified-chip pending">' + appIcon('clock') + ' Sin verificar</span>') +
        '<div class="provider-meta centered"><span class="inline-meta">' + appIcon('starFill') + pro.rating + '</span><span>•</span><span>' + pro.totalJobs + ' trabajos</span><span>•</span><span class="inline-meta">' + appIcon('pin') + pro.distance + ' km</span></div>' +
        '<div class="provider-rate-large">' + formatCurrency(pro.ratePerHour) + ' <span class="rate-unit">/hora</span></div>' +
        '</div>' +
        '<div class="section"><h3 class="section-title">Profesiones</h3><div class="chips-row" style="justify-content:center">' + profChips + '</div></div>' +
        '<div class="section"><h3 class="section-title">Sobre mí</h3><p class="profile-bio">' + pro.description + '</p></div>' +
        ratingsHTML + '</div></div>';
}

// ---- REQUESTS ----
function renderRequests() {
    var role = store.get('role');
    var userId = store.get('user')?.id;
    var allRequests = role === 'client'
        ? store.get('requests').filter(function (r) { return r.clientId === userId; })
        : store.getProviderRequests();

    var active = allRequests.filter(function (r) { return ['pending', 'accepted', 'in_progress'].includes(r.status); });
    var completed = allRequests.filter(function (r) { return r.status === 'completed'; });

    var activeHTML = '';
    if (active.length > 0) {
        activeHTML = '<div class="section" style="margin-top:0"><h3 class="section-title">Activas</h3>';
        active.forEach(function (r) {
            var status = STATUS_LABELS[r.status];
            activeHTML += '<div class="request-card" onclick="navigate(\'request-detail\', {id:\'' + r.id + '\'})">';
            activeHTML += '<div class="request-card-top"><span class="request-service">' + r.serviceTitle + '</span>';
            activeHTML += '<span class="status-badge" style="background:' + status.color + '18; color:' + status.color + '">' + appIcon(statusIconName(r.status)) + ' ' + status.label + '</span></div>';
            activeHTML += '<p class="request-desc-preview">' + r.description.substring(0, 80) + '</p>';
            activeHTML += '<div class="request-card-bottom"><span class="text-secondary">' + timeAgo(r.createdAt) + '</span>';
            if (r.providerName) activeHTML += '<span class="text-secondary inline-meta">' + appIcon('user') + ' ' + r.providerName + '</span>';
            activeHTML += '</div></div>';
        });
        activeHTML += '</div>';
    }

    var completedHTML = '';
    if (completed.length > 0) {
        completedHTML = '<div class="section"><h3 class="section-title">Completadas</h3>';
        completed.slice(0, 5).forEach(function (r) {
            completedHTML += '<div class="request-card completed" onclick="navigate(\'request-detail\', {id:\'' + r.id + '\'})">';
            completedHTML += '<div class="request-card-top"><span class="request-service">' + r.serviceTitle + '</span>';
            completedHTML += '<span class="status-badge" style="background:#10b98118; color:#10b981">' + appIcon('checkCircle') + ' Completado</span></div>';
            completedHTML += '<p class="request-desc-preview">' + r.description.substring(0, 80) + '</p>';
            if (r.rating) completedHTML += starsHTML(r.rating);
            completedHTML += '</div>';
        });
        if (completed.length > 5) completedHTML += '<button class="btn-secondary full" onclick="navigate(\'history\')">Ver historial completo</button>';
        completedHTML += '</div>';
    }

    var emptyHTML = '';
    if (active.length === 0 && completed.length === 0) {
        emptyHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon(role === 'client' ? 'clipboard' : 'wrench') + '</span><p>' + (role === 'client' ? 'Aún no has solicitado ningún servicio' : 'No tienes trabajos asignados') + '</p>' + (role === 'client' ? '<button class="btn-primary" onclick="navigate(\'home\')">Buscar Servicios</button>' : '') + '</div>';
    }

    viewContainer.innerHTML = '<div class="fade-in"><h2 class="page-title">' + (role === 'client' ? 'Mis Solicitudes' : 'Mis Trabajos') + '</h2>' + activeHTML + completedHTML + emptyHTML + '</div>';
}

// ---- REQUEST DETAIL ----
function renderRequestDetail() {
    var request = store.getRequest(_viewParams.id);
    if (!request) return navigate('requests');

    var status = STATUS_LABELS[request.status];
    var role = store.get('role');
    var provider = request.providerId ? MOCK_PROFESSIONALS.find(function (p) { return p.id === request.providerId; }) || { name: request.providerName, avatar: '', id: request.providerId } : null;
    var urgOpt = URGENCY_OPTIONS.find(function (u) { return u.id === request.urgency; });

    var providerHTML = '';
    if (provider) {
        providerHTML = '<div class="detail-section"><h3>Profesional</h3><div class="provider-mini" onclick="navigate(\'provider-detail\', {id:\'' + provider.id + '\'})"><span class="provider-avatar small initials-avatar" style="background:' + avatarGradient(provider.id) + '">' + getInitials(provider.name) + '</span><div style="flex:1"><div style="font-weight:600">' + provider.name + '</div>' + (provider.rating ? '<div class="text-secondary inline-meta" style="font-size:12px">' + appIcon('starFill') + ' ' + provider.rating + '</div>' : '') + '</div>' + appIcon('chevronRight') + '</div></div>';
    }

    var timelineHTML = '';
    var tl = request.statusTimeline || {};
    if (tl && Object.keys(tl).length > 0) {
        var tlSteps = [
            { key: 'created', label: 'Solicitado', icon: 'clipboard' },
            { key: 'accepted', label: 'Aceptado', icon: 'car' },
            { key: 'in_progress', label: 'En progreso', icon: 'wrench' },
            { key: 'completed', label: 'Completado', icon: 'checkCircle' },
            { key: 'cancelled', label: 'Cancelado', icon: 'xCircle' }
        ];
        var tlDone = 0;
        timelineHTML = '<div class="detail-section"><h3>Línea de tiempo</h3><div class="timeline">';
        tlSteps.forEach(function (step, i) {
            var ts = tl[step.key];
            var isDone = !!ts;
            var isLast = i === tlSteps.length - 1;
            var isActive = request.status === step.key;
            if (isDone) tlDone++;
            timelineHTML += '<div class="timeline-step ' + (isDone ? 'done' : '') + ' ' + (isActive ? 'active' : '') + '">' +
                '<div class="timeline-dot">' + (isDone ? appIcon(step.icon) : '') + '</div>' +
                (isLast ? '' : '<div class="timeline-line ' + (isDone ? 'done' : '') + '"></div>') +
                '<div class="timeline-content"><div class="timeline-label">' + step.label + '</div>' +
                (ts ? '<div class="timeline-date">' + new Date(ts).toLocaleString(getActiveSettings().locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div>' : '') +
                '</div></div>';
        });
        timelineHTML += '</div></div>';
    }

    var scheduledHTML = '';
    if (request.scheduledAt) {
        scheduledHTML = '<div class="detail-row"><span class="text-secondary">Programada</span><span class="inline-meta">' + appIcon('calendar') + ' ' + new Date(request.scheduledAt).toLocaleString(getActiveSettings().locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span></div>';
    }

    var paymentHTML = '';
    if (request.paymentMethodId) {
        var pm = store.getPaymentMethod(request.paymentMethodId);
        if (pm) {
            paymentHTML = '<div class="detail-row"><span class="text-secondary">Pago</span><span class="inline-meta">' + appIcon(pm.brand === 'Efectivo' ? 'banknote' : 'creditCard') + ' ' + (pm.brand === 'Efectivo' ? 'Efectivo' : pm.brand + ' •••• ' + pm.last4) + '</span></div>';
        }
    }

    var budgetHTML = '';
    if (request.priceMin || request.priceMax) {
        budgetHTML = '<div class="detail-row"><span class="text-secondary">Presupuesto</span><span class="inline-meta">' + appIcon('banknote') + ' ' + (request.priceMin ? formatCurrency(request.priceMin) : '') + (request.priceMin && request.priceMax ? ' – ' : '') + (request.priceMax ? formatCurrency(request.priceMax) : (request.priceMin ? ' o más' : '')) + '</span></div>';
    }
    var couponRowHTML = request.couponCode ? '<div class="detail-row"><span class="text-secondary">Cupón</span><span class="inline-meta">' + appIcon('ticket') + ' ' + request.couponCode + '</span></div>' : '';

    var quoteHTML = '';
    if (request.quoteStatus === 'pending' && request.quote !== null && request.quote !== undefined && role === 'client') {
        quoteHTML = '<div class="detail-section quote-box"><h3>Cotización recibida</h3><div class="quote-price">' + formatCurrency(request.quote) + '</div>' + (request.quoteNote ? '<p class="quote-note">" ' + request.quoteNote + '"</p>' : '') + '<p class="text-secondary" style="font-size:13px;margin-top:6px">' + (provider ? provider.name : request.providerName) + ' envió esta cotización.</p><div class="quote-actions"><button class="btn-primary" onclick="approveQuote(\'' + request.id + '\')">' + appIcon('check') + ' Aprobar cotización</button><button class="btn-danger" onclick="declineQuote(\'' + request.id + '\')">Rechazar</button></div></div>';
    }

    var actionsHTML = '<div class="detail-actions">';
    if (request.status === 'accepted' || request.status === 'in_progress') {
        actionsHTML += '<button class="btn-primary" onclick="navigate(\'chat\', {requestId:\'' + request.id + '\'})">' + appIcon('message') + ' Chat con profesional</button>';
        actionsHTML += '<button class="btn-secondary" onclick="navigate(\'tracking\', {requestId:\'' + request.id + '\'})">' + appIcon('map') + ' Seguir en el mapa</button>';
    }
    if (request.status === 'in_progress' && role === 'provider') {
        actionsHTML += '<button class="btn-success" onclick="completeRequest(\'' + request.id + '\')">' + appIcon('checkCircle') + ' Marcar como completado</button>';
    }
    if (request.status === 'accepted' && role === 'provider') {
        actionsHTML += '<button class="btn-primary" onclick="startWork(\'' + request.id + '\')">' + appIcon('wrench') + ' Iniciar trabajo</button>';
    }
    if (request.status === 'completed' && !request.rating && role === 'client') {
        actionsHTML += '<button class="btn-primary" onclick="navigate(\'rate-service\', {requestId:\'' + request.id + '\'})">' + appIcon('starFill') + ' Calificar servicio</button>';
    }
    if (request.status === 'completed' && !request.clientRating && role === 'provider' && request.clientId !== request.providerId) {
        actionsHTML += '<button class="btn-primary" onclick="navigate(\'rate-service\', {requestId:\'' + request.id + '\'})">' + appIcon('starFill') + ' Calificar cliente</button>';
    }
    if (request.status === 'completed' && (role === 'client' || role === 'provider')) {
        actionsHTML += '<button class="btn-secondary" onclick="navigate(\'receipt\', {requestId:\'' + request.id + '\'})">' + appIcon('receipt') + ' Ver recibo</button>';
    }
    if (request.status === 'pending' && role === 'client') {
        actionsHTML += '<button class="btn-danger" onclick="confirmCancel(\'' + request.id + '\')">Cancelar solicitud</button>';
    }
    actionsHTML += '</div>';

    var photoHTML = '';
    if (request.photoUrls && request.photoUrls.length > 0) {
        photoHTML = '<div class="detail-section"><h3>Fotos del problema</h3><div class="photo-gallery">' + request.photoUrls.map(function (url, i) {
            return '<img src="' + url + '" class="gallery-photo" alt="Foto ' + (i + 1) + '" onclick="openPhotoViewer(' + i + ')">';
        }).join('') + '</div></div>';
    } else if (request.photoData) {
        photoHTML = '<div class="detail-section"><h3>Foto</h3><img src="' + request.photoData + '" class="detail-photo" alt="Foto del problema"></div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'requests\')">' + appIcon('arrowLeft') + 'Volver</button><div class="detail-header"><h2>' + request.serviceTitle + '</h2><span class="status-badge large" style="background:' + status.color + '18; color:' + status.color + '">' + appIcon(statusIconName(request.status)) + ' ' + status.label + '</span></div><div class="detail-section"><h3>Descripción</h3><p style="line-height:1.5">' + request.description + '</p></div>' + photoHTML + '<div class="detail-section"><h3>Detalles</h3><div class="detail-row"><span class="text-secondary">Urgencia</span><span class="inline-meta">' + appIcon(request.urgency === 'urgent' ? 'alert' : 'clock') + ' ' + (urgOpt?.label || request.urgency) + '</span></div>' + scheduledHTML + '<div class="detail-row"><span class="text-secondary">Dirección</span><span class="inline-meta">' + appIcon('pin') + ' ' + request.address + '</span></div><div class="detail-row"><span class="text-secondary">Fecha</span><span>' + new Date(request.createdAt).toLocaleDateString(getActiveSettings().locale) + '</span></div>' + paymentHTML + budgetHTML + couponRowHTML + (request.price ? '<div class="detail-row"><span class="text-secondary">Precio</span><span style="font-weight:700;color:var(--accent)">' + formatCurrency(request.price) + '</span></div>' : '') + '</div>' + quoteHTML + providerHTML + timelineHTML + actionsHTML + '</div>';
}

// ---- CHAT ----
function renderChat() {
    var request = store.getRequest(_viewParams.requestId);
    if (!request) return navigate('requests');
    var messages = store.getChatMessages(_viewParams.requestId);
    var role = store.get('role');
    var userId = store.get('user')?.id;
    var chatPartner = role === 'client' ? (request.providerName || 'Profesional') : request.clientName;

    var msgsHTML = messages.length === 0
        ? '<div class="chat-empty"><span class="chat-empty-icon">' + appIcon('message') + '</span><p class="text-secondary">Envía un mensaje para coordinar</p></div>'
        : messages.map(function (m) {
            var isMine = m.sender === userId;
            var time = new Date(m.timestamp).toLocaleTimeString(getActiveSettings().locale, { hour: '2-digit', minute: '2-digit' });
            return '<div class="chat-bubble ' + (isMine ? 'mine' : 'theirs') + '"><p>' + m.message + '</p><span class="chat-time">' + time + '</span></div>';
        }).join('');

    viewContainer.innerHTML = '<div class="chat-screen fade-in"><div class="chat-header"><button class="btn-back" onclick="navigate(\'request-detail\', {id:\'' + request.id + '\'})">' + appIcon('arrowLeft') + '</button><div class="chat-title"><h3>' + chatPartner + '</h3><span class="text-secondary">' + request.serviceTitle + '</span></div></div><div class="chat-messages" id="chat-messages">' + msgsHTML + '</div><div class="chat-input-bar"><input type="text" id="chat-input" placeholder="Escribe un mensaje..." autocomplete="off"><button class="btn-send" onclick="sendMessage(\'' + _viewParams.requestId + '\')"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg></button></div></div>';

    var chatBox = document.getElementById('chat-messages');
    chatBox.scrollTop = chatBox.scrollHeight;

    document.getElementById('chat-input').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendMessage(_viewParams.requestId);
    });
}

// ---- TRACKING (Seguimiento del profesional en el mapa) ----
var _trackingMap = null;
var _trackingProviderMarker = null;
var _trackingRouteLine = null;
var _trackingAnim = null;

function renderTracking() {
    var request = store.getRequest(_viewParams.requestId);
    if (!request) return navigate('requests');

    var provider = MOCK_PROFESSIONALS.find(function (p) { return p.id === request.providerId; }) || { id: request.providerId || 'pro', name: request.providerName || 'Profesional', avatar: '', lat: null, lng: null };

    var destLat = request.lat || store.get('user')?.lat || CONFIG.DEFAULT_LAT || 19.4326;
    var destLng = request.lng || store.get('user')?.lng || CONFIG.DEFAULT_LNG || -99.1332;

    // Posición inicial del profesional: su propia ubicación o simulación cercana
    var startLat = provider.lat || destLat + 0.02;
    var startLng = provider.lng || destLng + 0.02;

    viewContainer.innerHTML = '<div class="slide-in tracking-view"><button class="btn-back" onclick="navigate(\'request-detail\', {id:\'' + request.id + '\'})">' + appIcon('arrowLeft') + 'Volver</button><div class="tracking-header"><div class="tracking-pro"><span class="provider-avatar small initials-avatar" style="background:' + avatarGradient(provider.id) + '">' + getInitials(provider.name) + '</span><div><div style="font-weight:700">' + provider.name + '</div><div class="text-secondary inline-meta" id="tracking-status" style="font-size:13px">' + appIcon(request.status === 'in_progress' ? 'wrench' : 'car') + ' ' + (request.status === 'in_progress' ? 'Trabajando en tu servicio' : 'En camino a tu ubicación') + '</div></div></div><div class="tracking-eta" id="tracking-eta">-- min</div></div><div id="tracking-map" class="tracking-map"></div><div class="tracking-footer"><div class="detail-row"><span class="text-secondary">Destino</span><span class="inline-meta">' + appIcon('pin') + ' ' + request.address + '</span></div>' + (request.status === 'accepted' ? '<button class="btn-primary" onclick="navigate(\'chat\', {requestId:\'' + request.id + '\'})">' + appIcon('message') + ' Mensaje</button>' : '') + '</div></div>';

    setTimeout(function () {
        var mapEl = document.getElementById('tracking-map');
        if (!mapEl || typeof L === 'undefined') return;

        _trackingMap = L.map('tracking-map', { zoomControl: false }).setView([startLat, startLng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(_trackingMap);

        // Destino (casa del cliente)
        L.circleMarker([destLat, destLng], { radius: 10, fillColor: '#10b981', fillOpacity: 1, color: '#fff', weight: 2 }).addTo(_trackingMap).bindPopup('<b>Tu ubicación</b>');

        // Profesional
        _trackingProviderMarker = L.marker([startLat, startLng], { icon: L.divIcon({ html: '<div class="tracking-pro-marker">' + appIcon('car') + '</div>', className: '', iconSize: [36, 36], iconAnchor: [18, 18] }) }).addTo(_trackingMap);
        _trackingProviderMarker.bindPopup('<b>' + provider.name + '</b>');

        // Ruta simulada (línea recta con desvíos)
        var midLat = (startLat + destLat) / 2 + (Math.random() - 0.5) * 0.02;
        var midLng = (startLng + destLng) / 2 + (Math.random() - 0.5) * 0.02;
        _trackingRouteLine = L.polyline([[startLat, startLng], [midLat, midLng], [destLat, destLng]], { color: '#007aff', weight: 3, dashArray: '8, 8', opacity: 0.8 }).addTo(_trackingMap);
        _trackingMap.fitBounds([[startLat, startLng], [destLat, destLng]], { padding: [40, 40] });

        // Animación de avance del profesional
        var status = request.status;
        var progressLimit = status === 'in_progress' ? 0.92 : 0.75;
        var t = 0;
        var steps = 120;
        var etaEl = document.getElementById('tracking-eta');

        if (_trackingAnim) clearInterval(_trackingAnim);
        _trackingAnim = setInterval(function () {
            t += 1 / steps;
            if (t >= progressLimit) { clearInterval(_trackingAnim); _trackingAnim = null; return; }
            var p1 = [startLat, startLng], p2 = [midLat, midLng], p3 = [destLat, destLng];
            var lat = t < 0.5
                ? p1[0] + (p2[0] - p1[0]) * (t * 2)
                : p2[0] + (p3[0] - p2[0]) * ((t - 0.5) * 2);
            var lng = t < 0.5
                ? p1[1] + (p2[1] - p1[1]) * (t * 2)
                : p2[1] + (p3[1] - p2[1]) * ((t - 0.5) * 2);
            _trackingProviderMarker.setLatLng([lat, lng]);
            if (etaEl) etaEl.textContent = Math.max(1, Math.round((1 - t) * 15)) + ' min';
        }, 300);
    }, 250);
}

function cleanupTracking() {
    if (_trackingAnim) { clearInterval(_trackingAnim); _trackingAnim = null; }
    if (_trackingMap) { _trackingMap.remove(); _trackingMap = null; }
    _trackingProviderMarker = null;
    _trackingRouteLine = null;
}

// ---- FOTO VIEWER (pantalla completa) ----
window.openPhotoViewer = function (idx) {
    var request = store.getRequest(_viewParams.id);
    if (!request || !request.photoUrls) return;
    var overlay = document.createElement('div');
    overlay.className = 'photo-viewer-overlay';
    overlay.innerHTML = '<button class="btn-icon" id="pv-close" aria-label="Cerrar" style="position:absolute;top:calc(16px + var(--safe-top));right:16px;z-index:3">' + appIcon('x') + '</button><div class="photo-viewer-img"><img src="' + request.photoUrls[idx] + '" alt="Foto"></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#pv-close').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
};

// ---- RECIBO / FACTURA ----
function renderReceipt() {
    var request = store.getRequest(_viewParams.requestId);
    if (!request) return navigate('requests');

    var subtotal = Number(request.price) || 0;
    var couponDiscount = request.couponCode ? store.calculateCouponDiscount(request.couponCode, subtotal) : 0;
    var total = Math.max(0, subtotal - couponDiscount);
    var pm = request.paymentMethodId ? store.getPaymentMethod(request.paymentMethodId) : null;
    var pmLabel = pm ? (pm.brand === 'Efectivo' ? appIcon('banknote') + ' Efectivo' : appIcon('creditCard') + ' ' + pm.brand + ' •••• ' + (pm.last4 || '····')) : '—';
    var receiptId = 'KTU-' + (request.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase();

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'request-detail\', {id:\'' + request.id + '\'})">' + appIcon('arrowLeft') + 'Volver</button><div class="receipt-card">' +
        '<div class="receipt-header"><svg viewBox="0 0 100 100" class="logo-k medium"><path d="M30 20 L30 80 M30 50 L70 20 M30 50 L70 80" stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none" /></svg><h2>Kitu</h2><p class="text-secondary">Recibo de servicio</p><div class="receipt-id">' + receiptId + '</div></div>' +
        '<div class="receipt-section"><div class="receipt-row"><span class="text-secondary">Fecha</span><span>' + new Date(request.createdAt).toLocaleDateString(getActiveSettings().locale) + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Servicio</span><span>' + request.serviceTitle + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Profesional</span><span>' + (request.providerName || '—') + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Dirección</span><span style="max-width:55%;text-align:right">' + request.address + '</span></div></div>' +
        '<div class="receipt-section"><div class="receipt-row"><span>Subtotal</span><span>' + formatCurrency(subtotal) + '</span></div>' +
        (couponDiscount > 0 ? '<div class="receipt-row discount"><span>' + appIcon('ticket') + ' Cupón ' + request.couponCode + '</span><span>−' + formatCurrency(couponDiscount) + '</span></div>' : '') +
        '<div class="receipt-row total"><span>Total</span><span>' + formatCurrency(total) + '</span></div></div>' +
        '<div class="receipt-section"><div class="receipt-row"><span class="text-secondary">Método de pago</span><span>' + pmLabel + '</span></div>' +
        (request.paymentMethodId && total === 0 ? '<p class="text-secondary" style="font-size:12px;text-align:center;margin-top:8px">' + appIcon('ticket') + ' Total cubierto por cupón</p>' : '') +
        '<p class="text-secondary" style="font-size:11px;text-align:center;margin-top:10px">Kitu • Servicios profesionales a domicilio</p></div>' +
        '</div><div class="receipt-actions"><button class="btn-primary" onclick="printReceipt()">' + appIcon('printer') + ' Imprimir</button>' +
        '<button class="btn-secondary" onclick="shareReceipt()">' + appIcon('share') + ' Compartir</button></div></div>';
}

window.printReceipt = function () {
    try {
        var content = document.querySelector('.receipt-card');
        if (!content) return;
        var printWin = window.open('', '_blank', 'width=440,height=680');
        if (!printWin) {
            showToast('Permite las ventanas emergentes para poder imprimir el recibo.', 'warning');
            return;
        }
        // Clonamos el recibo sin la sección interactiva de calificación
        var clone = content.cloneNode(true);
        clone.querySelectorAll('.ride-rating, .ride-rate-box').forEach(function (n) { n.remove(); });
        var printCss = 'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:24px;color:#111;max-width:440px;margin:0 auto;background:#fff}' +
            '.receipt-header{text-align:center;margin-bottom:14px}' +
            '.receipt-header h2{font-size:22px;margin:4px 0 2px}' +
            '.receipt-header p{margin:0 0 8px;font-size:12px}' +
            '.receipt-header .logo-k{display:block;margin:0 auto 6px;width:46px;height:46px;color:#0a84ff}' +
            '.ride-receipt-icon{display:block;font-size:34px;line-height:1;margin-bottom:4px}' +
            '.receipt-id{display:inline-block;border:1px solid #ddd;border-radius:8px;padding:3px 10px;font-size:12px;font-weight:700;letter-spacing:1px;background:#f6f6f6}' +
            '.receipt-section{border-top:1px dashed #ddd;margin-top:14px;padding-top:10px}' +
            '.receipt-row{display:flex;justify-content:space-between;gap:16px;padding:5px 0;font-size:13px;line-height:1.4}' +
            '.receipt-row span:last-child{text-align:right}' +
            '.text-secondary{color:#666}' +
            '.receipt-row.total{font-weight:800;font-size:17px;border-top:1px solid #ddd;margin-top:6px;padding-top:8px}' +
            '.receipt-row.discount{color:#16a34a}' +
            '.receipt-section p{margin:8px 0 0}' +
            '@media print{body{padding:0}}';
        printWin.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Recibo Kitu</title><style>' + printCss + '</style></head><body>' + clone.innerHTML + '</body></html>');
        printWin.document.close();
        printWin.focus();
        setTimeout(function () { try { printWin.print(); } catch (e) { } }, 350);
    } catch (e) {
        showToast('No se pudo imprimir: ' + e.message, 'error');
    }
};

window.shareReceipt = function () {
    var request = store.getRequest(_viewParams.requestId);
    if (!request) return;
    var subtotal = Number(request.price) || 0;
    var couponDiscount = request.couponCode ? store.calculateCouponDiscount(request.couponCode, subtotal) : 0;
    var total = Math.max(0, subtotal - couponDiscount);
    var text = 'Recibo Kitu · ' + request.serviceTitle + ' · ' + formatCurrency(total);
    shareOrCopyText('Recibo Kitu', text, 'Recibo copiado al portapapeles', 'Recibo compartido');
};

// ---- Recibo del viaje: texto para compartir y repetir viaje ----

function buildRideReceiptText(ride) {
    var completed = ride.status === 'completed';
    var driver = ride.driver || {};
    var lines = ['Recibo Kitu Viajes' + (completed ? '' : ' (cancelación)')];
    lines.push('Origen: ' + ((ride.pickup && (ride.pickup.address || ride.pickup.label)) || '—'));
    lines.push('Destino: ' + ((ride.destination && (ride.destination.address || ride.destination.label)) || '—'));
    if (ride.distanceKm) lines.push('Recorrido: ' + ride.distanceKm + ' km · ' + (ride.durationMin || 0) + ' min');
    if (ride.routeInfo && ride.routeInfo.safety) lines.push('Ruta ' + (ride.routeInfo.safetyLabel || 'segura') + ' · ' + ride.routeInfo.safety + '/100');
    if (driver.name) lines.push('Conductor: ' + driver.name + ' · ' + (driver.car || '') + ' · ' + (driver.plate || ''));
    if (completed) {
        lines.push('Total: ' + formatCurrency((ride.fare && ride.fare.total) || 0) + ' · ' + (ride.paymentLabel || 'Efectivo'));
    } else {
        lines.push('Cargo por cancelación: ' + formatCurrency(ride.cancellationFee || 0));
    }
    return lines.join('\n');
}

window.shareRideReceipt = function (rideId) {
    var ride = store.getRide(rideId);
    if (!ride) return;
    shareOrCopyText('Recibo Kitu Viajes', buildRideReceiptText(ride), 'Recibo copiado al portapapeles', 'Recibo compartido');
};

window.rebookRide = function (rideId) {
    var ride = store.getRide(rideId);
    if (!ride || !ride.pickup || !ride.destination) {
        showToast('Este viaje no tiene origen y destino para repetir.', 'warning');
        return;
    }
    var draft = getRideDraft();
    draft.pickup = {
        lat: ride.pickup.lat, lng: ride.pickup.lng,
        address: ride.pickup.address || ride.pickup.label || 'Origen',
        label: ride.pickup.label || 'Origen'
    };
    draft.destination = {
        lat: ride.destination.lat, lng: ride.destination.lng,
        address: ride.destination.address || ride.destination.label || 'Destino',
        label: ride.destination.label || 'Destino'
    };
    var classes = getRidePricing().classes || [];
    var clsId = ride.serviceClass && ride.serviceClass.id;
    if (clsId && classes.some(function (c) { return c.id === clsId; })) draft.classId = clsId;
    draft.couponCode = null;
    draft.tipPercent = 0;
    var payOptions = getRidePaymentOptions();
    var payId = ride.paymentMethodId || 'cash';
    if (!payOptions.some(function (o) { return o.id === payId; })) payId = 'cash';
    draft.paymentId = payId;
    _rideRouteState = { key: null, status: 'idle', route: null, error: null, seq: ++_rideRouteSeq };
    navigate('rides');
    showToast('Ajusta tu viaje y solicítalo de nuevo', 'info');
};

// ---- RATE SERVICE ----
function renderRateService() {
    var request = store.getRequest(_viewParams.requestId);
    if (!request) return navigate('requests');
    var role = store.get('role');
    var isProviderRating = role === 'provider';
    var targetName = isProviderRating ? (request.clientName || 'Cliente') : (request.providerName || 'Profesional');
    var targetId = isProviderRating ? request.clientId : request.providerId;

    var stepperHTML = '<div class="stepper"><div class="stepper-step"><div class="step-circle done">' + appIcon('check') + '</div></div><div class="step-line done"></div><div class="stepper-step"><div class="step-circle done">' + appIcon('check') + '</div></div><div class="step-line done"></div><div class="stepper-step"><div class="step-circle active">3</div></div></div>';

    viewContainer.innerHTML = '<div class="slide-in rate-screen"><button class="btn-back" onclick="navigate(\'request-detail\', {id:\'' + request.id + '\'})">' + appIcon('arrowLeft') + 'Volver</button>' + stepperHTML + '<h2 class="page-title">' + (isProviderRating ? 'Califica al cliente' : 'Califica el servicio') + '</h2><p class="text-secondary">' + request.serviceTitle + ' con ' + targetName + '</p><div class="star-selector" id="star-selector">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="star-btn" data-star="' + n + '" aria-label="' + n + ' estrellas">' + appIcon('star') + '</button>'; }).join('') + '</div><p id="star-label" class="star-label">Toca una estrella</p><div class="input-group" style="text-align:left"><label>Comentario (opcional)</label><textarea id="review-comment" placeholder="¿Cómo fue tu experiencia?" rows="3"></textarea></div><button class="btn-primary" id="submit-rating" disabled>Enviar Calificación</button></div>';

    var selectedStars = 0;
    var starLabels = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!'];

    document.querySelectorAll('.star-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            selectedStars = parseInt(btn.getAttribute('data-star'));
            document.querySelectorAll('.star-btn').forEach(function (b, i) {
                b.innerHTML = i < selectedStars ? appIcon('starFill') : appIcon('star');
                b.classList.toggle('filled', i < selectedStars);
            });
            document.getElementById('star-label').textContent = starLabels[selectedStars];
            document.getElementById('submit-rating').disabled = false;
        });
    });

    document.getElementById('submit-rating').addEventListener('click', function () {
        var comment = document.getElementById('review-comment').value;
        store.addRating(request.id, targetId, selectedStars, comment, isProviderRating ? 'client' : 'provider');
        showToast('¡Gracias! Calificación de ' + selectedStars + ' estrellas enviada.', 'success');
        navigate('request-detail', { id: request.id });
    });
}

// ---- NOTIFICATIONS ----
function renderNotifications() {
    var notifications = store.get('notifications');
    var hasUnread = notifications.some(function (n) { return !n.read; });

    var listHTML = '';
    if (notifications.length === 0) {
        listHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('bell') + '</span><p>No tienes notificaciones</p></div>';
    } else {
        listHTML = '<div class="notifications-list">';
        notifications.forEach(function (n) {
            listHTML += '<div class="notification-item ' + (n.read ? 'read' : 'unread') + '" onclick="readNotification(\'' + n.id + '\')">';
            listHTML += '<div class="notif-dot ' + (n.read ? '' : 'active') + '"></div>';
            listHTML += '<div class="notif-content"><p>' + n.message + '</p><span class="text-secondary">' + timeAgo(n.timestamp) + '</span></div></div>';
        });
        listHTML += '</div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'home\')">' + appIcon('arrowLeft') + 'Volver</button><div class="page-header-row"><h2 class="page-title" style="margin-bottom:0">Notificaciones</h2>' + (hasUnread ? '<button class="btn-text" onclick="markAllRead()">Leer todas</button>' : '') + '</div>' + listHTML + '</div>';
}

// ---- MAP ----
function renderMap() {
    var prosListHTML = MOCK_PROFESSIONALS.slice(0, 6).map(function (p) {
        return '<div class="mock-pro-item" onclick="navigate(\'provider-detail\', {id:\'' + p.id + '\'})">' +
            '<span class="mock-pro-avatar initials-avatar" style="background:' + avatarGradient(p.id) + '">' + getInitials(p.name) + '</span><span style="flex:1">' + p.name + '</span><span class="text-secondary">' + p.distance + ' km</span></div>';
    }).join('');

    viewContainer.innerHTML = '<div class="fade-in"><h2 class="page-title">Mapa</h2><div id="leaflet-map" class="map-container"></div><div class="map-legend"><span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span> Profesionales</span></div></div>';

    setTimeout(function () {
        var mapEl = document.getElementById('leaflet-map');
        if (!mapEl) return;
        if (typeof L === 'undefined') {
            mapEl.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('pin') + '</span><p>Profesionales cercanos</p><div class="mock-pros-list">' + prosListHTML + '</div></div>';
            return;
        }
        try {
            var coords = [getActiveSettings().defaultCoordinates.lat, getActiveSettings().defaultCoordinates.lng];
            var map = L.map('leaflet-map').setView(coords, 14);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
            L.circleMarker(coords, { radius: 8, fillColor: '#007aff', fillOpacity: 1, color: '#fff', weight: 2 }).addTo(map).bindPopup('Tu ubicación');
            MOCK_PROFESSIONALS.forEach(function (p) {
                var latOffset = p.lat - 19.4326;
                var lngOffset = p.lng - (-99.1332);
                var activeLat = coords[0] + latOffset;
                var activeLng = coords[1] + lngOffset;
                L.marker([activeLat, activeLng]).addTo(map).bindPopup('<b>' + p.name + '</b><br>' + p.rating + ' ★ • ' + formatCurrency(p.ratePerHour) + '/hr');
            });
        } catch (e) {
            mapEl.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('pin') + '</span><p>Profesionales cercanos</p><div class="mock-pros-list">' + prosListHTML + '</div></div>';
        }
    }, 200);
}

// ============================================================
// KITU VIAJES (ride-hailing estilo Uber)
// ============================================================

var _rideDraft = null;
var _rideProgressTimer = null;
var _rideRequestMap = null;
var _rideTrackingMap = null;
var _rideMapAnim = null;
var _rideLiveTimer = null;
var _rideRecentDestinations = [];
var _rideSearchResults = [];
var _rideSearchTimer = null;
var _rideSearchSeq = 0;

// Ruteo por calles (OSRM): caché de rutas y estado de la ruta del borrador actual
var ROUTING_ENDPOINT = 'https://router.project-osrm.org';
var _rideRouteCache = {};      // promesas en curso / resueltas
var _rideRouteValues = {};     // rutas ya resueltas para consulta síncrona
var _rideNearestCache = {};    // puntos cercanos ajustados a la calle más próxima
var _rideRouteState = { key: null, status: 'idle', route: null, error: null, seq: 0 };
var _rideRouteSeq = 0;

function getRidePricing() {
    var s = getActiveSettings();
    return (s && s.ridePricing) ? s.ridePricing : {};
}

function getRideClass(classId) {
    var p = getRidePricing();
    var classes = p.classes || [];
    return classes.find(function (c) { return c.id === classId; }) || classes[0] || { id: 'go', name: 'Kitu Go', icon: '🚗', desc: '', multiplier: 1, etaMin: 3 };
}

function getRidePlaces() {
    var s = getActiveSettings();
    if (s.ridePlaces && s.ridePlaces.length) return s.ridePlaces;
    var c = s.defaultCoordinates || { lat: 19.4326, lng: -99.1332 };
    return [
        { id: 'center', name: 'Centro', address: 'Centro de la ciudad', lat: c.lat, lng: c.lng, icon: '🏙️' },
        { id: 'airport', name: 'Aeropuerto', address: 'Aeropuerto', lat: c.lat + 0.06, lng: c.lng + 0.05, icon: '✈️' },
        { id: 'north', name: 'Zona Norte', address: 'Zona Norte', lat: c.lat + 0.08, lng: c.lng - 0.04, icon: '📍' },
        { id: 'south', name: 'Zona Sur', address: 'Zona Sur', lat: c.lat - 0.08, lng: c.lng + 0.04, icon: '📍' }
    ];
}

function getRideAirportPlace() {
    return getRidePlaces().find(function (p) { return p.id === 'airport'; }) || null;
}

function haversineKm(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLng = (b.lng - a.lng) * Math.PI / 180;
    var lat1 = a.lat * Math.PI / 180;
    var lat2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
}

// ---- Ruteo por calles: ruta óptima, segura y rápida ----

var ROUTE_MAJOR_ROAD_RE = /(avenida|av\.?\s|calzada|calz\.?\s|boulevard|blvd|autopista|carretera|viaducto|circuito|circunvalaci[oó]n|eje\s+\d|prolongaci[oó]n|insurgentes|paseo de la reforma|perif[eé]rico|tlalpan|universidad|revoluci[oó]n|patriotismo|r[ií]o de la plata|r[ií]o churubusco|r[ií]o san joaqu[ií]n|r[ií]o becerra|cuauht[eé]moc|divisi[oó]n del norte|eduardo molina|marina nacional|chapultepec|constituyentes|observatorio|zaragoza|ribera de san cosmos|fray servando|5 de mayo|20 de noviembre|chivatito|barranca del muerto|mixcoac|interstate|freeway|expressway|highway|parkway|pkwy|avenue|ave\.?\s|street|broadway|market\s+st|van\s+ness)/i;
var ROUTE_MINOR_ROAD_RE = /(privada|cerrada|callej[oó]n|andador|retorno|pasaje|sendero|peatonal|calle\s|calle$|ampliaci[oó]n|terracer[ií]a|brecha|alley|lane\b|court\b|cul-de-sac|driveway|circle\b|loop\b)/i;
var ROUTE_TURN_MANEUVER_TYPES = ['turn', 'fork', 'end of road', 'ramp', 'on ramp', 'off ramp', 'roundabout', 'rotary', 'merge', 'exit roundabout', 'exit rotary', 'new name'];

function escapeRideText(text) {
    return String(text == null ? '' : text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function rideCoordKey(point) {
    return (Math.round(point.lat * 1e5) / 1e5) + ',' + (Math.round(point.lng * 1e5) / 1e5);
}

function rideRouteKey(origin, destination) {
    return rideCoordKey(origin) + '>' + rideCoordKey(destination);
}

function shortRoadName(name) {
    var n = String(name || '').trim();
    return n.replace(/^Circuito Interior.*/i, 'Circuito Interior')
        .replace(/^Avenida\s+/i, 'Av. ')
        .replace(/^Calzada\s+/i, 'Calz. ')
        .replace(/^Boulevard\s+/i, 'Blvd. ')
        .replace(/^Prolongaci[oó]n\s+/i, 'Prol. ');
}

function describeRouteSafety(score) {
    if (score >= 85) return 'Muy segura';
    if (score >= 75) return 'Segura';
    return 'Moderada';
}

// Factor de tráfico: ajusta el tiempo libre del ruteo según la hora/demanda
function getRideTrafficFactor(pricing) {
    var p = pricing || getRidePricing();
    var base = p.trafficFactor || 1.4;
    var level = getRideDemand().level;
    if (level === 'nocturna') return base * 0.75;
    if (level === 'alta') return base * 1.1;
    return base;
}

// Analiza una ruta de OSRM: proporción de vías principales, giros, velocidad y seguridad
function analyzeOsrmRoute(rt, demandLevel) {
    var distanceM = rt.distance || 0;
    var durationS = rt.duration || 0;
    var distKm = distanceM / 1000;
    var steps = (rt.legs && rt.legs[0] && rt.legs[0].steps) || [];
    var totalM = 0, majorM = 0, minorM = 0, turns = 0;
    var majorByName = {}, firstSeen = {}, order = 0;

    steps.forEach(function (step) {
        var d = step.distance || 0;
        var type = step.maneuver && step.maneuver.type;
        if (type && ROUTE_TURN_MANEUVER_TYPES.indexOf(type) !== -1) turns++;
        if (d <= 0) return;
        var name = (step.name || '').trim();
        var speed = d / Math.max(1, step.duration || 1); // m/s
        var isMinorName = ROUTE_MINOR_ROAD_RE.test(name);
        var isMajor = ROUTE_MAJOR_ROAD_RE.test(name) || (!isMinorName && d > 120 && speed >= 9.6);
        var isMinor = !isMajor && (isMinorName || speed < 7.5);
        totalM += d;
        if (isMajor) {
            majorM += d;
            if (name && d >= 200) {
                var shortName = shortRoadName(name);
                if (!majorByName[shortName]) { majorByName[shortName] = 0; firstSeen[shortName] = order++; }
                majorByName[shortName] += d;
            }
        } else if (isMinor) {
            minorM += d;
        }
    });

    if (!totalM) totalM = Math.max(1, distanceM);
    var majorShare = majorM / totalM;
    var minorShare = minorM / totalM;
    var turnsPerKm = turns / Math.max(0.3, distKm);
    var avgSpeedKmh = (distKm > 0 && durationS > 0) ? (distKm / (durationS / 3600)) : 0;

    var safety = 46 + majorShare * 36 - minorShare * 18
        + Math.max(-6, Math.min(12, (avgSpeedKmh - 16) * 0.8))
        - Math.max(0, Math.min(14, (turnsPerKm - 1.8) * 3.2));
    safety = Math.max(25, Math.min(98, Math.round(safety)));

    // Puntaje menor = mejor: tiempo real + penalización por inseguridad, giros y desvío
    var nightPenalty = demandLevel === 'nocturna' ? 1.6 : 1;
    var score = durationS
        + (100 - safety) * 0.9 * nightPenalty
        + turns * 4
        + distanceM * 0.03
        + Math.max(0, turnsPerKm - 2.2) * 25;

    var mainRoads = Object.keys(majorByName)
        .filter(function (n) { return majorByName[n] >= 250; })
        .sort(function (a, b) { return majorByName[b] - majorByName[a]; })
        .slice(0, 3)
        .sort(function (a, b) { return firstSeen[a] - firstSeen[b]; });

    return {
        rt: rt, durationS: durationS, distKm: distKm,
        majorShare: majorShare, minorShare: minorShare,
        turns: turns, turnsPerKm: turnsPerKm, avgSpeedKmh: avgSpeedKmh,
        safety: safety, score: score, mainRoads: mainRoads
    };
}

function buildRideRoute(rt, analysis, trafficFactor, optionsCount) {
    var raw = (rt.geometry && rt.geometry.coordinates) || [];
    var coords = raw.map(function (c) { return [c[1], c[0]]; });
    var rawDriveMin = analysis.durationS / 60;
    return {
        provider: 'OSRM',
        coords: coords,
        distanceKm: Math.round(analysis.distKm * 10) / 10,
        driveMin: Math.max(1, Math.round(rawDriveMin)),
        durationMin: Math.max(3, Math.round(rawDriveMin * trafficFactor)),
        trafficFactor: trafficFactor,
        safety: analysis.safety,
        safetyLabel: describeRouteSafety(analysis.safety),
        majorShare: Math.round(analysis.majorShare * 100) / 100,
        minorShare: Math.round(analysis.minorShare * 100) / 100,
        turns: analysis.turns,
        mainRoads: analysis.mainRoads,
        alternativesCount: optionsCount || 1
    };
}

// Elige la mejor ruta entre las alternativas de OSRM (óptima, segura y rápida)
function pickBestRideRoute(routes, demandLevel, trafficFactor) {
    var analyzed = routes.map(function (rt) { return analyzeOsrmRoute(rt, demandLevel); });
    analyzed.sort(function (a, b) { return a.score - b.score; });
    var best = analyzed[0];
    return buildRideRoute(best.rt, best, trafficFactor, routes.length);
}

function fetchRideRoute(origin, destination, options) {
    options = options || {};
    var useAlternatives = options.alternatives !== false;
    var cacheKey = (useAlternatives ? 'alt:' : 'single:') + rideRouteKey(origin, destination);
    if (_rideRouteCache[cacheKey]) return _rideRouteCache[cacheKey];

    var trafficFactor = getRideTrafficFactor();
    var url = ROUTING_ENDPOINT + '/route/v1/driving/' +
        origin.lng.toFixed(6) + ',' + origin.lat.toFixed(6) + ';' +
        destination.lng.toFixed(6) + ',' + destination.lat.toFixed(6) +
        '?overview=full&geometries=geojson&steps=true&alternatives=' + (useAlternatives ? '3' : 'false');

    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 12000) : null;

    var promise = fetch(url, controller ? { signal: controller.signal } : undefined)
        .then(function (res) {
            if (!res.ok) throw new Error('El servicio de rutas respondió ' + res.status);
            return res.json();
        })
        .then(function (json) {
            if (timer) clearTimeout(timer);
            if (!json || json.code !== 'Ok' || !json.routes || !json.routes.length) {
                throw new Error('No se encontró una ruta por calles');
            }
            var demandLevel = getRideDemand().level;
            var route = useAlternatives
                ? pickBestRideRoute(json.routes, demandLevel, trafficFactor)
                : buildRideRoute(json.routes[0], analyzeOsrmRoute(json.routes[0], demandLevel), trafficFactor, 1);
            if (!route.coords || route.coords.length < 2) throw new Error('La ruta recibida no tiene trazado');
            _rideRouteValues[cacheKey] = route;
            return route;
        })
        .catch(function (err) {
            if (timer) clearTimeout(timer);
            delete _rideRouteCache[cacheKey];
            delete _rideRouteValues[cacheKey];
            var msg = (err && err.name === 'AbortError') ? 'Tiempo de espera agotado' : ((err && err.message) || 'Error de conexión');
            throw new Error(msg);
        });

    _rideRouteCache[cacheKey] = promise;
    return promise;
}

function getCachedRideRoute(origin, destination) {
    if (!origin || !destination) return null;
    return _rideRouteValues['alt:' + rideRouteKey(origin, destination)] || null;
}

// Ajusta un punto a la calle más cercana (para los autos visibles durante la búsqueda)
function fetchNearestRoad(point) {
    var key = rideCoordKey(point);
    if (_rideNearestCache[key]) return _rideNearestCache[key];
    var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;
    var promise = fetch(ROUTING_ENDPOINT + '/nearest/v1/driving/' + point.lng.toFixed(6) + ',' + point.lat.toFixed(6) + '?number=1', controller ? { signal: controller.signal } : undefined)
        .then(function (res) {
            if (!res.ok) throw new Error('nearest');
            return res.json();
        })
        .then(function (json) {
            if (timer) clearTimeout(timer);
            var wp = json && json.waypoints && json.waypoints[0];
            if (!wp || !wp.location) throw new Error('sin punto');
            return { lat: wp.location[1], lng: wp.location[0] };
        })
        .catch(function (err) {
            if (timer) clearTimeout(timer);
            delete _rideNearestCache[key];
            throw err;
        });
    _rideNearestCache[key] = promise;
    return promise;
}

// Dibuja una ruta por calles con contorno para que resalte sobre el mapa
function drawStreetRoute(map, coords, options) {
    options = options || {};
    var weight = options.weight || 5;
    var casing = L.polyline(coords, {
        color: options.casingColor || '#061224',
        weight: weight + 4,
        opacity: options.casingOpacity != null ? options.casingOpacity : 0.85,
        lineCap: 'round', lineJoin: 'round', interactive: false
    }).addTo(map);
    var line = L.polyline(coords, {
        color: options.color || '#0a84ff',
        weight: weight,
        opacity: options.opacity != null ? options.opacity : 0.95,
        dashArray: options.dashArray || null,
        lineCap: 'round', lineJoin: 'round', interactive: false
    }).addTo(map);
    return { casing: casing, line: line };
}

// ---- Recorrido sobre la polilínea (para animar el auto por las calles) ----

function buildRidePath(coords) {
    var pts = Array.isArray(coords) ? coords : [];
    var cum = [0];
    var total = 0;
    for (var i = 1; i < pts.length; i++) {
        total += haversineKm({ lat: pts[i - 1][0], lng: pts[i - 1][1] }, { lat: pts[i][0], lng: pts[i][1] });
        cum.push(total);
    }
    return { pts: pts, cum: cum, totalKm: total };
}

function pointAtRidePath(path, progress) {
    var pts = path.pts;
    if (!pts || !pts.length) return null;
    if (pts.length === 1 || path.totalKm <= 0) return { lat: pts[0][0], lng: pts[0][1] };
    var p = Math.max(0, Math.min(1, progress));
    var target = path.totalKm * p;
    var lo = 0, hi = path.cum.length - 1;
    while (lo < hi - 1) {
        var mid = (lo + hi) >> 1;
        if (path.cum[mid] <= target) lo = mid; else hi = mid;
    }
    var segLen = path.cum[hi] - path.cum[lo];
    var f = segLen > 0 ? (target - path.cum[lo]) / segLen : 0;
    return {
        lat: pts[lo][0] + (pts[hi][0] - pts[lo][0]) * f,
        lng: pts[lo][1] + (pts[hi][1] - pts[lo][1]) * f
    };
}

// Anima el auto a lo largo de la ruta. El avance se calcula desde la marca de tiempo
// de la etapa, así que continúa sin saltos al recargar o cambiar de etapa.
function animateRideAlongRoute(map, coords, carIcon, totalMs, startedAtIso, fixedProgress) {
    if (!coords || coords.length < 2 || !_rideTrackingMap || _rideTrackingMap !== map) return;
    var path = buildRidePath(coords);
    var marker = L.marker([coords[0][0], coords[0][1]], { icon: carIcon, interactive: false, zIndexOffset: 1000 }).addTo(map);
    function setAt(progress) {
        var pt = pointAtRidePath(path, progress);
        if (pt) marker.setLatLng([pt.lat, pt.lng]);
    }
    if (fixedProgress != null) { setAt(fixedProgress); return; }
    var startTs = startedAtIso ? new Date(startedAtIso).getTime() : Date.now();
    if (isNaN(startTs)) startTs = Date.now();
    var elapsedAtStart = Math.max(0, Date.now() - startTs);
    var t0 = Date.now();
    if (_rideMapAnim) { clearInterval(_rideMapAnim); _rideMapAnim = null; }
    setAt(Math.min(1, elapsedAtStart / totalMs));
    _rideMapAnim = setInterval(function () {
        if (!_rideTrackingMap || _rideTrackingMap !== map) {
            if (_rideMapAnim) { clearInterval(_rideMapAnim); _rideMapAnim = null; }
            return;
        }
        var p = Math.min(1, (elapsedAtStart + (Date.now() - t0)) / totalMs);
        setAt(p);
        if (p >= 1) { clearInterval(_rideMapAnim); _rideMapAnim = null; }
    }, 180);
}

// Punto de partida del conductor (a ~1 km del origen) para trazar su ruta por calles
function getDriverApproachStart(ride, driverOverride) {
    var driver = driverOverride || ride.driver || {};
    if (driver.start && typeof driver.start.lat === 'number' && typeof driver.start.lng === 'number') {
        return { lat: driver.start.lat, lng: driver.start.lng };
    }
    var pickup = ride.pickup;
    var seedStr = (driver.id || 'drv') + '|' + (driver.name || '') + '|' + (ride.id || '');
    var seed = 7;
    for (var i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    var angle = ((seed % 360) / 180) * Math.PI;
    var distKm = 0.9 + ((seed >> 9) % 5) / 10; // 0.9 a 1.3 km
    var dLat = (distKm / 111) * Math.cos(angle);
    var dLng = (distKm / (111 * Math.cos(pickup.lat * Math.PI / 180))) * Math.sin(angle);
    return { lat: pickup.lat + dLat, lng: pickup.lng + dLng };
}

// Sincroniza la ruta por calles del borrador: usa caché o la pide a OSRM
function syncRideDraftRoute(draft) {
    var key = draft.destination ? rideRouteKey(draft.pickup, draft.destination) : null;
    if (!key) {
        if (_rideRouteState.key !== null || _rideRouteState.status !== 'idle') {
            _rideRouteSeq++;
            _rideRouteState = { key: null, status: 'idle', route: null, error: null, seq: _rideRouteSeq };
        }
        return;
    }
    if (_rideRouteState.key === key) return;

    var cached = getCachedRideRoute(draft.pickup, draft.destination);
    if (cached) {
        _rideRouteState = { key: key, status: 'ready', route: cached, error: null, seq: ++_rideRouteSeq };
        return;
    }

    var seq = ++_rideRouteSeq;
    _rideRouteState = { key: key, status: 'loading', route: null, error: null, seq: seq };
    fetchRideRoute(draft.pickup, draft.destination, { alternatives: true }).then(function (route) {
        if (_rideRouteState.seq !== seq) return;
        _rideRouteState = { key: key, status: 'ready', route: route, error: null, seq: seq };
        if (store.get('currentView') === 'rides' && !store.getActiveRide()) renderView('rides');
    }).catch(function (err) {
        if (_rideRouteState.seq !== seq) return;
        _rideRouteState = { key: key, status: 'error', route: null, error: (err && err.message) || 'Error', seq: seq };
        if (store.get('currentView') === 'rides' && !store.getActiveRide()) renderView('rides');
    });
}

function getReadyRideDraftRoute(draft) {
    if (!draft || !draft.destination) return null;
    var key = rideRouteKey(draft.pickup, draft.destination);
    if (_rideRouteState.key === key && _rideRouteState.status === 'ready' && _rideRouteState.route) return _rideRouteState.route;
    return null;
}

window.retryRideRoute = function () {
    _rideRouteSeq++;
    _rideRouteState = { key: null, status: 'idle', route: null, error: null, seq: _rideRouteSeq };
    renderView('rides');
};

function roundRideMoney(value) {
    var s = getActiveSettings();
    var zeroDecimals = ['MXN', 'COP', 'CLP', 'ARS'].indexOf(s.currency) !== -1;
    return zeroDecimals ? Math.round(value) : Math.round(value * 100) / 100;
}

function getPickupZone(pickup) {
    var center = getActiveSettings().defaultCoordinates || { lat: 19.4326, lng: -99.1332 };
    var dist = haversineKm(center, pickup);
    if (dist <= 4) return { id: 'centro', name: 'Zona Centro', multiplier: 1 };
    if (dist <= 8) return { id: 'media', name: 'Zona Media', multiplier: 1.08 };
    if (dist <= 13) return { id: 'extendida', name: 'Zona Extendida', multiplier: 1.16 };
    return { id: 'periferia', name: 'Periferia', multiplier: 1.28 };
}

function getRideDemand() {
    var h = new Date().getHours();
    if ((h >= 7 && h < 10) || (h >= 18 && h < 22)) return { level: 'alta', label: 'Demanda alta', multiplier: 1.25 };
    if (h >= 22 || h < 6) return { level: 'nocturna', label: 'Tarifa nocturna', multiplier: 1.12 };
    return { level: 'normal', label: 'Demanda normal', multiplier: 1 };
}

function isNearRideAirport(point) {
    var airport = getRideAirportPlace();
    if (!airport) return false;
    return haversineKm(point, { lat: airport.lat, lng: airport.lng }) <= 3;
}

function calculateRideFare(pickup, destination, classId, options) {
    options = options || {};
    var p = getRidePricing();
    var cls = getRideClass(classId);
    var mult = cls.multiplier || 1;
    // Distancia y tiempo reales de la ruta por calles; si aún no hay ruta, estimación por respaldo
    var route = options.route !== undefined ? options.route : getCachedRideRoute(pickup, destination);
    var roadKm, durationMin, routeSource, routeSafety;
    if (route) {
        roadKm = route.distanceKm;
        durationMin = route.durationMin;
        routeSource = 'osrm';
        routeSafety = route.safety;
    } else {
        roadKm = haversineKm(pickup, destination) * (p.roadFactor || 1.32);
        durationMin = Math.max(3, Math.round((roadKm / (p.avgSpeedKmh || 24)) * 60));
        routeSource = 'estimate';
        routeSafety = null;
    }
    var baseFare = roundRideMoney((p.baseFare || 0) * mult);
    var distanceCost = roundRideMoney(roadKm * (p.perKm || 0) * mult);
    var timeCost = roundRideMoney(durationMin * (p.perMin || 0) * mult);
    var zone = getPickupZone(pickup);
    var demand = getRideDemand();
    var subtotal = baseFare + distanceCost + timeCost;
    var zoneSurcharge = roundRideMoney(subtotal * (zone.multiplier - 1));
    var demandSurcharge = roundRideMoney(subtotal * (demand.multiplier - 1));
    var airportFee = (isNearRideAirport(pickup) || isNearRideAirport(destination)) ? roundRideMoney(p.airportFee || 0) : 0;
    var minFare = roundRideMoney((p.minFare || 0) * mult);
    var beforeMin = subtotal + zoneSurcharge + demandSurcharge + airportFee;
    var minFareAdjustment = Math.max(0, minFare - beforeMin);
    var bookingFee = roundRideMoney((p.bookingFee || 0) * mult);
    var fareBeforeTip = beforeMin + minFareAdjustment + bookingFee;
    var couponCode = options.couponCode || null;
    var discount = 0;
    if (couponCode && typeof store !== 'undefined' && store.calculateCouponDiscount) {
        discount = Math.min(store.calculateCouponDiscount(couponCode, fareBeforeTip), fareBeforeTip);
    }
    var tipPercent = options.tipPercent || 0;
    var tip = roundRideMoney(Math.max(0, fareBeforeTip - discount) * (tipPercent / 100));
    var total = roundRideMoney(Math.max(0, fareBeforeTip - discount + tip));
    return {
        distanceKm: Math.round(roadKm * 10) / 10,
        durationMin: durationMin,
        routeSource: routeSource,
        routeSafety: routeSafety,
        zone: zone,
        demand: demand,
        classId: cls.id,
        className: cls.name,
        classIcon: cls.icon,
        etaMin: cls.etaMin || 3,
        baseFare: baseFare,
        distanceCost: distanceCost,
        timeCost: timeCost,
        zoneSurcharge: zoneSurcharge,
        demandSurcharge: demandSurcharge,
        airportFee: airportFee,
        minFareAdjustment: minFareAdjustment,
        bookingFee: bookingFee,
        tip: tip,
        tipPercent: tipPercent,
        discount: discount,
        couponCode: couponCode,
        total: total,
        currency: getActiveSettings().currency
    };
}

function getRideDraft() {
    if (_rideDraft) return _rideDraft;
    var user = store.get('user') || {};
    var s = getActiveSettings();
    var c = s.defaultCoordinates || { lat: 19.4326, lng: -99.1332 };
    var p = getRidePricing();
    _rideDraft = {
        pickup: {
            lat: typeof user.lat === 'number' ? user.lat : c.lat,
            lng: typeof user.lng === 'number' ? user.lng : c.lng,
            address: user.address || 'Mi ubicación',
            label: 'Mi ubicación'
        },
        destination: null,
        classId: (p.classes && p.classes[0]) ? p.classes[0].id : 'go',
        paymentId: 'cash',
        couponCode: null,
        tipPercent: 0
    };
    return _rideDraft;
}

function getRidePaymentOptions() {
    var options = [{ id: 'cash', label: 'Efectivo', icon: 'banknote' }];
    store.getPaymentMethods().forEach(function (m) {
        if (m.brand === 'Efectivo') return;
        options.push({ id: m.id, label: m.brand + ' •••• ' + (m.last4 || '····'), icon: 'creditCard' });
    });
    return options;
}

function getRidePaymentLabel(paymentId) {
    var opt = getRidePaymentOptions().find(function (o) { return o.id === paymentId; });
    return opt ? opt.label : 'Efectivo';
}

function formatPaymentLabel(label) {
    var s = String(label || 'Efectivo').replace(/💵/g, '').replace(/💳/g, '').trim();
    return s || 'Efectivo';
}

function cleanupRideRequestMap() {
    if (_rideRequestMap) {
        try { _rideRequestMap.remove(); } catch (e) { }
        _rideRequestMap = null;
    }
}

function cleanupRideTrackingMap() {
    if (_rideMapAnim) { clearInterval(_rideMapAnim); _rideMapAnim = null; }
    if (_rideTrackingMap) {
        try { _rideTrackingMap.remove(); } catch (e) { }
        _rideTrackingMap = null;
    }
}

function cleanupRideMaps() {
    cleanupRideRequestMap();
    cleanupRideTrackingMap();
    clearRideLiveUpdates();
}

function clearRideProgress() {
    if (_rideProgressTimer) { clearTimeout(_rideProgressTimer); _rideProgressTimer = null; }
}

// ---- Utilidades de viaje: geocodificación, portapapeles, compartir ----

function reverseGeocodeRide(lat, lng) {
    var lang = 'es';
    try { lang = (getActiveSettings().locale || 'es-MX').split('-')[0]; } catch (e) { }
    return fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lng + '&accept-language=' + lang)
        .then(function (r) { if (!r.ok) throw new Error('geocode'); return r.json(); })
        .then(function (d) {
            if (!d || !d.display_name) throw new Error('sin dirección');
            return d.display_name.split(', ').slice(0, 3).join(', ');
        });
}

function legacyCopyText(text) {
    try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    } catch (e) {
        return false;
    }
}

function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text)
            .then(function () { return true; })
            .catch(function () { return legacyCopyText(text); });
    }
    return Promise.resolve(legacyCopyText(text));
}

function shareOrCopyText(title, text, copiedMsg, sharedMsg) {
    function fallbackCopy() {
        return copyTextToClipboard(text).then(function (ok) {
            showToast(ok ? (copiedMsg || 'Texto copiado al portapapeles') : 'No se pudo compartir en este dispositivo.', ok ? 'success' : 'warning');
        });
    }
    if (navigator.share) {
        return navigator.share({ title: title, text: text }).then(function () {
            showToast(sharedMsg || 'Compartido', 'success');
        }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            return fallbackCopy();
        });
    }
    return fallbackCopy();
}

// ---- Tiempo real restante y progreso del viaje (según la etapa y su marca de tiempo) ----

function getRideLiveState(ride) {
    var tl = (ride && ride.statusTimeline) || {};
    var now = Date.now();
    if (!ride) return { progress: null, remainingMin: null, showEta: false };
    if (ride.status === 'in_progress') {
        var s = new Date(tl.in_progress || now).getTime();
        if (isNaN(s)) s = now;
        var p = Math.max(0, Math.min(1, (now - s) / 22000));
        var totalMin = ride.durationMin || 1;
        return { progress: p, remainingMin: Math.max(1, Math.ceil(totalMin * (1 - p))), showEta: true };
    }
    if (ride.status === 'assigned' || ride.status === 'arriving') {
        var a = new Date(tl.assigned || now).getTime();
        if (isNaN(a)) a = now;
        var ap = Math.max(0, Math.min(1, (now - a) / 11500));
        var etaTotal = (ride.driver && ride.driver.etaMin) || 4;
        return { progress: ap, remainingMin: Math.max(1, Math.ceil(etaTotal * (1 - ap))), showEta: true };
    }
    return { progress: null, remainingMin: null, showEta: false };
}

function clearRideLiveUpdates() {
    if (_rideLiveTimer) { clearInterval(_rideLiveTimer); _rideLiveTimer = null; }
}

function startRideLiveUpdates(ride) {
    clearRideLiveUpdates();
    if (!ride) return;
    if (['assigned', 'arriving', 'in_progress'].indexOf(ride.status) === -1) return;
    var apply = function () {
        if (store.get('currentView') !== 'rides') return;
        var live = getRideLiveState(ride);
        if (!live.showEta) return;
        var etaEl = document.getElementById('ride-eta-value');
        if (etaEl) etaEl.textContent = live.remainingMin + ' min';
        var pctVal = Math.round(live.progress * 100);
        var fill = document.getElementById('ride-live-fill');
        if (fill) fill.style.width = pctVal + '%';
        var pct = document.getElementById('ride-live-pct');
        if (pct) pct.textContent = pctVal + '%';
        var bar = document.querySelector('.ride-live-progress');
        if (bar) bar.setAttribute('aria-valuenow', String(pctVal));
    };
    apply();
    _rideLiveTimer = setInterval(apply, 400);
}

// ---- Controles de mapa (acercar, alejar y recentrar) ----

function fitRideMapHome(map, bounds, maxZoom) {
    if (!map) return;
    var b = L.latLngBounds(bounds);
    map._rideHomeBounds = b;
    map.fitBounds(b, { padding: [30, 30], maxZoom: maxZoom || 16, animate: false });
}

function setRideMapHomePoint(map, lat, lng, zoom) {
    if (!map) return;
    map._rideHomeBounds = null;
    map._rideHomePoint = { lat: lat, lng: lng };
    map._rideHomeZoom = zoom || 14;
    map.setView([lat, lng], zoom || 14, { animate: false });
}

window.rideMapZoom = function (which, delta) {
    var map = which === 'tracking' ? _rideTrackingMap : _rideRequestMap;
    if (!map) return;
    map.setZoom(map.getZoom() + (delta > 0 ? 1 : -1), { animate: false });
};

window.rideMapRecenter = function (which) {
    var map = which === 'tracking' ? _rideTrackingMap : _rideRequestMap;
    if (!map) return;
    if (map._rideHomeBounds) {
        map.fitBounds(map._rideHomeBounds, { padding: [30, 30], maxZoom: 16, animate: false });
    } else if (map._rideHomePoint) {
        map.setView([map._rideHomePoint.lat, map._rideHomePoint.lng], map._rideHomeZoom || 14, { animate: false });
    }
};

// ---- Hojas inferiores del viaje: mensajes rápidos, seguridad y compartir ----

function closeRideSheets() {
    document.querySelectorAll('.modal-overlay.ride-sheet-overlay').forEach(function (o) { o.remove(); });
}

function openRideBottomSheet(html) {
    closeRideSheets();
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay ride-sheet-overlay';
    overlay.innerHTML = '<div class="bottom-sheet"><div class="sheet-handle"></div>' + html + '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });
    return overlay;
}

function buildRideShareText(ride) {
    var statusInfo = RIDE_STATUS_LABELS[ride.status] || RIDE_STATUS_LABELS.searching;
    var d = ride.driver || {};
    var live = getRideLiveState(ride);
    var lines = ['Estoy viajando con Kitu Viajes'];
    if (d.name) lines.push('Conductor: ' + d.name + ' · ' + (d.car || '') + ' · ' + (d.color || '') + ' · ' + (d.plate || ''));
    lines.push('Ruta: ' + ((ride.pickup && (ride.pickup.address || ride.pickup.label)) || 'Origen') + ' → ' + ((ride.destination && (ride.destination.address || ride.destination.label)) || 'Destino'));
    var etaText = '';
    if (ride.status === 'assigned' || ride.status === 'arriving') etaText = ' · llega en ' + (live.remainingMin || 1) + ' min';
    else if (ride.status === 'in_progress') etaText = ' · destino en ' + (live.remainingMin || ride.durationMin) + ' min';
    lines.push('Estado: ' + statusInfo.title + etaText);
    if (ride.routeInfo && ride.routeInfo.safety) {
        lines.push('Ruta ' + (ride.routeInfo.safetyLabel || 'segura') + ' (' + ride.routeInfo.safety + '/100)');
    }
    return lines.join('\n');
}

window.shareRideTrip = function (rideId, closeSheet) {
    if (closeSheet) closeRideSheets();
    var ride = store.getRide(rideId);
    if (!ride) return;
    shareOrCopyText('Mi viaje en Kitu', buildRideShareText(ride), 'Viaje copiado al portapapeles', 'Viaje compartido');
};

window.openRideMessageSheet = function (rideId) {
    var ride = store.getRide(rideId);
    if (!ride || !ride.driver) return;
    var quick = ['Ya salgo', 'Estoy en la puerta', '¿Dónde estás?', 'Espérame 2 minutos', 'Gracias'];
    var html = '<h3>' + appIcon('message') + ' Mensaje a ' + escapeRideText(ride.driver.name) + '</h3>' +
        '<p>Elige una respuesta rápida; tu conductor la recibirá al instante.</p>' +
        '<div class="ride-quick-msgs">' + quick.map(function (m, i) {
            return '<button type="button" class="ride-quick-msg" onclick="sendRideQuickMessage(\'' + ride.id + '\', ' + i + ')">' + m + '</button>';
        }).join('') + '</div>' +
        '<button type="button" class="btn-secondary full" onclick="closeRideSheets()">Cerrar</button>';
    openRideBottomSheet(html);
};

window.sendRideQuickMessage = function (rideId, index) {
    var ride = store.getRide(rideId);
    closeRideSheets();
    if (!ride || !ride.driver) return;
    var driverName = ride.driver.name;
    showToast('Mensaje enviado a ' + driverName, 'success');
    var replies = ['¡Perfecto, gracias!', '¡Voy en camino!', 'Ya casi llego', 'Entendido, te espero', '¡Gracias a ti!'];
    setTimeout(function () {
        showToast(driverName + ': ' + replies[index % replies.length], 'info');
    }, 1600);
};

window.openRideSafety = function (rideId) {
    var ride = store.getRide(rideId);
    if (!ride) return;
    var emergency = (getActiveSettings() && getActiveSettings().emergencyNumber) || '911';
    var html = '<h3>' + appIcon('shieldCheck') + ' Seguridad en tu viaje</h3>' +
        '<p>Comparte tu viaje en tiempo real o pide ayuda si la necesitas.</p>' +
        '<div class="ride-safety-sheet">' +
        '<button type="button" class="btn-secondary full" onclick="shareRideTrip(\'' + ride.id + '\', true)">' + appIcon('share') + ' Compartir mi viaje</button>' +
        '<a class="btn-secondary full ride-safety-link danger" href="tel:' + emergency + '">' + appIcon('phone') + ' Llamar a emergencias (' + emergency + ')</a>' +
        '<button type="button" class="btn-secondary full" onclick="closeRideSheets(); showToast(\'Soporte Kitu Viajes: 55 1234 5678\', \'info\')">' + appIcon('lifeBuoy') + ' Contactar a soporte</button>' +
        '</div>' +
        '<button type="button" class="btn-text full" onclick="closeRideSheets()">Cerrar</button>';
    openRideBottomSheet(html);
};

window.closeRideSheets = closeRideSheets;

// ---- Búsqueda de destinos por dirección (Nominatim / OpenStreetMap) ----

window.onRideDestinationSearch = function (value) {
    var query = String(value || '').trim();
    var clearBtn = document.getElementById('ride-dest-search-clear');
    if (clearBtn) clearBtn.style.display = query ? 'flex' : 'none';
    if (_rideSearchTimer) { clearTimeout(_rideSearchTimer); _rideSearchTimer = null; }
    var resultsEl = document.getElementById('ride-search-results');
    if (!resultsEl) return;
    if (query.length < 3) {
        _rideSearchSeq++;
        resultsEl.innerHTML = '';
        return;
    }
    var seq = ++_rideSearchSeq;
    resultsEl.innerHTML = '<div class="ride-search-state"><span class="ride-street-spinner"></span><span>Buscando direcciones…</span></div>';
    _rideSearchTimer = setTimeout(function () {
        _rideSearchTimer = null;
        var draft = getRideDraft();
        var lang = 'es';
        try { lang = (getActiveSettings().locale || 'es-MX').split('-')[0]; } catch (e) { }
        var p = draft.pickup || { lat: 19.4326, lng: -99.1332 };
        var viewbox = (p.lng - 0.45).toFixed(4) + ',' + (p.lat + 0.3).toFixed(4) + ',' + (p.lng + 0.45).toFixed(4) + ',' + (p.lat - 0.3).toFixed(4);
        var url = 'https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&accept-language=' + lang +
            '&viewbox=' + viewbox + '&q=' + encodeURIComponent(query);
        fetch(url)
            .then(function (r) { if (!r.ok) throw new Error('búsqueda'); return r.json(); })
            .then(function (data) {
                if (seq !== _rideSearchSeq) return;
                var el = document.getElementById('ride-search-results');
                if (!el) return;
                var list = Array.isArray(data) ? data.slice(0, 5) : [];
                _rideSearchResults = list.map(function (r) {
                    var parts = String(r.display_name || '').split(', ');
                    var label = r.name || parts[0] || 'Lugar';
                    return {
                        lat: parseFloat(r.lat),
                        lng: parseFloat(r.lon),
                        label: label,
                        address: parts.slice(0, 3).join(', ') || label
                    };
                }).filter(function (r) { return !isNaN(r.lat) && !isNaN(r.lng); });
                if (!_rideSearchResults.length) {
                    el.innerHTML = '<div class="ride-search-state">Sin resultados. Prueba con calle y colonia, o elige el destino en el mapa.</div>';
                    return;
                }
                el.innerHTML = _rideSearchResults.map(function (r, i) {
                    return '<button type="button" class="ride-search-result" onclick="selectRideSearchResult(' + i + ')">' +
                        '<span class="ride-search-pin">' + appIcon('pin') + '</span>' +
                        '<span class="ride-search-info"><strong>' + escapeRideText(r.label) + '</strong><small>' + escapeRideText(r.address) + '</small></span>' +
                        '</button>';
                }).join('');
            })
            .catch(function () {
                if (seq !== _rideSearchSeq) return;
                var el = document.getElementById('ride-search-results');
                if (el) el.innerHTML = '<div class="ride-search-state">No se pudo buscar. Revisa tu conexión o elige el destino en el mapa.</div>';
            });
    }, 500);
};

window.clearRideDestinationSearch = function () {
    if (_rideSearchTimer) { clearTimeout(_rideSearchTimer); _rideSearchTimer = null; }
    _rideSearchSeq++;
    _rideSearchResults = [];
    var input = document.getElementById('ride-dest-search');
    if (input) { input.value = ''; input.focus(); }
    var clearBtn = document.getElementById('ride-dest-search-clear');
    if (clearBtn) clearBtn.style.display = 'none';
    var resultsEl = document.getElementById('ride-search-results');
    if (resultsEl) resultsEl.innerHTML = '';
};

window.selectRideSearchResult = function (index) {
    var r = _rideSearchResults[index];
    if (!r) return;
    var draft = getRideDraft();
    draft.destination = { lat: r.lat, lng: r.lng, address: r.address, label: r.label };
    if (_rideSearchTimer) { clearTimeout(_rideSearchTimer); _rideSearchTimer = null; }
    _rideSearchSeq++;
    _rideSearchResults = [];
    renderRides();
};

// ---- Destinos recientes (desde el historial de viajes) ----

function getRideRecentDestinations(limit) {
    var seen = {}, out = [];
    var rides = store.getRideHistory ? store.getRideHistory() : [];
    rides.forEach(function (r) {
        var d = r.destination;
        if (!d || typeof d.lat !== 'number' || typeof d.lng !== 'number') return;
        var label = d.label || d.address || 'Destino';
        var key = (Math.round(d.lat * 1e4) + ',' + Math.round(d.lng * 1e4) + '|' + label).toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        out.push({ lat: d.lat, lng: d.lng, address: d.address || label, label: label });
    });
    return out.slice(0, limit || 4);
}

window.selectRideRecentDestination = function (index) {
    var d = (_rideRecentDestinations || [])[index];
    if (!d) return;
    var draft = getRideDraft();
    draft.destination = { lat: d.lat, lng: d.lng, address: d.address, label: d.label };
    renderRides();
};

// ---- Acciones de la vista de viajes ----

window.openRidePlacePicker = function (kind) {
    var draft = getRideDraft();
    var current = kind === 'pickup' ? draft.pickup : (draft.destination || draft.pickup);
    openMapPicker(current, function (res) {
        var place = {
            lat: res.lat, lng: res.lng, address: res.address,
            label: kind === 'pickup' ? 'Punto de recogida' : 'Destino'
        };
        if (kind === 'pickup') draft.pickup = place;
        else draft.destination = place;
        renderRides();
        showToast(kind === 'pickup' ? 'Origen actualizado' : 'Destino actualizado', 'success');
    });
};

window.useRideCurrentLocation = function () {
    var draft = getRideDraft();
    function apply(lat, lng, label, isReal) {
        draft.pickup = { lat: lat, lng: lng, address: label, label: isReal ? 'Mi ubicación actual' : 'Mi ubicación' };
        renderRides();
        showToast(isReal ? 'Usando tu ubicación actual' : 'Usamos tu dirección guardada', isReal ? 'success' : 'info');
        if (isReal) {
            // Completar la dirección legible sin bloquear el cálculo de la ruta
            reverseGeocodeRide(lat, lng).then(function (addr) {
                if (draft.pickup && Math.abs(draft.pickup.lat - lat) < 1e-6 && Math.abs(draft.pickup.lng - lng) < 1e-6) {
                    draft.pickup.address = addr;
                    if (store.get('currentView') === 'rides' && !store.getActiveRide()) renderView('rides');
                }
            }).catch(function () { });
        }
    }
    var fallback = function () {
        var user = store.get('user') || {};
        var c = getActiveSettings().defaultCoordinates || { lat: 19.4326, lng: -99.1332 };
        apply(typeof user.lat === 'number' ? user.lat : c.lat, typeof user.lng === 'number' ? user.lng : c.lng, user.address || 'Mi ubicación', false);
    };
    if (!navigator.geolocation) { fallback(); return; }
    showToast('Buscando tu ubicación...', 'info');
    navigator.geolocation.getCurrentPosition(function (pos) {
        apply(pos.coords.latitude, pos.coords.longitude, 'Mi ubicación actual', true);
    }, fallback, { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 });
};

window.selectRideDestination = function (placeId) {
    var place = getRidePlaces().find(function (p) { return p.id === placeId; });
    if (!place) return;
    var draft = getRideDraft();
    draft.destination = { lat: place.lat, lng: place.lng, address: place.address, label: place.name };
    renderRides();
};

window.clearRideDestination = function () {
    var draft = getRideDraft();
    draft.destination = null;
    renderRides();
};

window.selectRideClass = function (classId) {
    getRideDraft().classId = classId;
    renderRides();
};

window.selectRidePayment = function (paymentId) {
    getRideDraft().paymentId = paymentId;
    renderRides();
};

window.selectRideTip = function (percent) {
    getRideDraft().tipPercent = percent;
    renderRides();
};

window.toggleRideCoupon = function (code) {
    var draft = getRideDraft();
    draft.couponCode = draft.couponCode === code ? null : code;
    renderRides();
};

window.requestRide = function () {
    var draft = getRideDraft();
    if (!draft.destination) { showToast('Elige un destino para continuar.', 'warning'); return; }
    var draftKey = rideRouteKey(draft.pickup, draft.destination);
    if (_rideRouteState.key === draftKey && _rideRouteState.status === 'loading') {
        showToast('Estamos calculando la mejor ruta por calles…', 'info');
        return;
    }
    var route = getReadyRideDraftRoute(draft) || getCachedRideRoute(draft.pickup, draft.destination);
    var calc = calculateRideFare(draft.pickup, draft.destination, draft.classId, { couponCode: draft.couponCode, tipPercent: draft.tipPercent, route: route });
    var cls = getRideClass(draft.classId);
    var fare = {
        baseFare: calc.baseFare, distanceCost: calc.distanceCost, timeCost: calc.timeCost,
        zoneSurcharge: calc.zoneSurcharge, demandSurcharge: calc.demandSurcharge,
        airportFee: calc.airportFee, minFareAdjustment: calc.minFareAdjustment,
        bookingFee: calc.bookingFee, tip: calc.tip, tipPercent: calc.tipPercent,
        discount: calc.discount, couponCode: calc.couponCode, total: calc.total,
        currency: calc.currency
    };
    var paymentId = draft.paymentId;
    var paymentLabel = getRidePaymentLabel(paymentId);
    var routeInfo = route ? {
        provider: route.provider,
        safety: route.safety,
        safetyLabel: route.safetyLabel,
        mainRoads: route.mainRoads || [],
        turns: route.turns,
        driveMin: route.driveMin,
        trafficFactor: route.trafficFactor,
        alternativesCount: route.alternativesCount
    } : null;
    var ride = store.createRide({
        serviceClass: { id: cls.id, name: cls.name, icon: cls.icon },
        pickup: draft.pickup,
        destination: draft.destination,
        distanceKm: calc.distanceKm,
        durationMin: calc.durationMin,
        route: route ? route.coords : null,
        routeInfo: routeInfo,
        zone: calc.zone,
        demand: calc.demand,
        fare: fare,
        paymentMethodId: paymentId === 'cash' ? null : paymentId,
        paymentLabel: paymentLabel
    });
    if (calc.couponCode && calc.discount > 0) {
        store.useCoupon(calc.couponCode, ride.id);
    }
    _rideDraft = null;
    _rideRouteSeq++;
    _rideRouteState = { key: null, status: 'idle', route: null, error: null, seq: _rideRouteSeq };
    showToast('Buscando un conductor cerca de ti...', 'success');
    navigate('rides');
};

function buildRideHistoryCards(rides) {
    return rides.map(function (r) {
        var completed = r.status === 'completed';
        var total = completed ? (r.fare ? r.fare.total : 0) : (r.cancellationFee || 0);
        var date = new Date(r.createdAt).toLocaleDateString(getActiveSettings().locale, { day: 'numeric', month: 'short' });
        var destLabel = (r.destination && (r.destination.label || r.destination.address)) || 'Destino';
        var originLabel = (r.pickup && (r.pickup.label || r.pickup.address)) || 'Origen';
        return '<div class="ride-history-card" onclick="navigate(\'ride-receipt\', {rideId:\'' + r.id + '\'})">' +
            '<div class="ride-history-icon" style="color:' + (completed ? '#5eb0ff' : 'var(--danger)') + '">' + appIcon(completed ? rideClassIconName(r.serviceClass && r.serviceClass.id) : 'xCircle') + '</div>' +
            '<div class="ride-history-info"><strong>' + originLabel + ' → ' + destLabel + '</strong><span>' + date + ' · ' + (r.distanceKm || 0) + ' km · ' + (r.serviceClass ? r.serviceClass.name : 'Kitu') + '</span></div>' +
            '<div class="ride-history-right"><strong>' + formatCurrency(total) + '</strong><span>' + (completed ? 'Completado' : 'Cancelado') + '</span></div></div>';
    }).join('');
}

// ---- VISTA PRINCIPAL: pedir viaje o seguir el activo ----

function renderRides() {
    var active = store.getActiveRide ? store.getActiveRide() : null;
    if (active) { renderRideTracking(active); return; }
    renderRideRequest();
}

function renderRideRequest() {
    cleanupRideTrackingMap();
    var draft = getRideDraft();
    syncRideDraftRoute(draft);
    var routeKey = draft.destination ? rideRouteKey(draft.pickup, draft.destination) : null;
    var routeState = (routeKey && _rideRouteState.key === routeKey) ? _rideRouteState : { key: routeKey, status: draft.destination ? 'loading' : 'idle', route: null, error: null };
    var currentRoute = routeState.status === 'ready' ? routeState.route : null;
    var routeLoading = routeState.status === 'loading';
    var routeOptions = { couponCode: draft.couponCode, tipPercent: draft.tipPercent, route: currentRoute };
    var calc = draft.destination ? calculateRideFare(draft.pickup, draft.destination, draft.classId, routeOptions) : null;
    var places = getRidePlaces();
    var classes = getRidePricing().classes || [];
    var paymentOptions = getRidePaymentOptions();
    if (!paymentOptions.some(function (o) { return o.id === draft.paymentId; })) draft.paymentId = paymentOptions[0].id;
    var coupons = store.getCoupons ? store.getCoupons().filter(function (c) { return !c.used; }) : [];
    if (draft.couponCode && !coupons.some(function (c) { return c.code === draft.couponCode; })) draft.couponCode = null;
    _rideRecentDestinations = draft.destination ? [] : getRideRecentDestinations(4);

    var placesHTML = places.map(function (p) {
        // Precio aproximado inmediato (estimación sin ruta); al elegir se recalcula con la ruta real por calles
        var est = calculateRideFare(draft.pickup, p, draft.classId, { couponCode: draft.couponCode, tipPercent: draft.tipPercent, route: null });
        var tone = placeToneColor(p);
        return '<button type="button" class="ride-place-card" onclick="selectRideDestination(\'' + p.id + '\')">' +
            '<span class="ride-place-icon" style="color:' + tone + ';background:' + hexToRgba(tone, 0.15) + '">' + appIcon(placeIconName(p)) + '</span>' +
            '<span class="ride-place-info"><strong>' + escapeRideText(p.name) + '</strong><span>≈ ' + formatCurrency(est.total) + ' · ' + est.durationMin + ' min</span></span></button>';
    }).join('');

    var classesHTML = classes.map(function (c) {
        var cc = draft.destination ? calculateRideFare(draft.pickup, draft.destination, c.id, routeOptions) : null;
        var selected = c.id === draft.classId;
        return '<button type="button" class="ride-class-card ' + (selected ? 'active' : '') + '" onclick="selectRideClass(\'' + c.id + '\')">' +
            '<span class="ride-class-icon">' + appIcon(rideClassIconName(c.id)) + '</span>' +
            '<span class="ride-class-info"><strong>' + c.name + (c.id === 'go' ? ' <span class="ride-popular">POPULAR</span>' : '') + '</strong><p>' + c.desc + '</p></span>' +
            '<span class="ride-class-price"><strong>' + (cc ? formatCurrency(cc.total) : '—') + '</strong><span>' + (c.etaMin || 3) + ' min' + (cc ? ' · ' + cc.distanceKm + ' km' : '') + '</span></span></button>';
    }).join('');

    var breakdownHTML = '';
    if (calc) {
        var rows = '';
        rows += '<div class="ride-fare-row"><span>Tarifa base (' + calc.className + ')</span><strong>' + formatCurrency(calc.baseFare) + '</strong></div>';
        rows += '<div class="ride-fare-row"><span>Distancia · ' + calc.distanceKm + ' km</span><strong>' + formatCurrency(calc.distanceCost) + '</strong></div>';
        rows += '<div class="ride-fare-row"><span>Tiempo estimado · ' + calc.durationMin + ' min</span><strong>' + formatCurrency(calc.timeCost) + '</strong></div>';
        if (calc.zoneSurcharge > 0) rows += '<div class="ride-fare-row"><span>Recargo ' + calc.zone.name + ' (×' + calc.zone.multiplier + ')</span><strong>+' + formatCurrency(calc.zoneSurcharge) + '</strong></div>';
        if (calc.demandSurcharge > 0) rows += '<div class="ride-fare-row"><span>' + calc.demand.label + ' (×' + calc.demand.multiplier + ')</span><strong>+' + formatCurrency(calc.demandSurcharge) + '</strong></div>';
        if (calc.airportFee > 0) rows += '<div class="ride-fare-row"><span>Cargo por aeropuerto</span><strong>+' + formatCurrency(calc.airportFee) + '</strong></div>';
        if (calc.minFareAdjustment > 0) rows += '<div class="ride-fare-row"><span>Ajuste a tarifa mínima</span><strong>+' + formatCurrency(calc.minFareAdjustment) + '</strong></div>';
        rows += '<div class="ride-fare-row"><span>Cargo por servicio</span><strong>' + formatCurrency(calc.bookingFee) + '</strong></div>';
        if (calc.discount > 0) rows += '<div class="ride-fare-row discount"><span>' + appIcon('ticket') + ' Cupón ' + calc.couponCode + '</span><strong>−' + formatCurrency(calc.discount) + '</strong></div>';
        if (calc.tip > 0) rows += '<div class="ride-fare-row"><span>Propina (' + calc.tipPercent + '%)</span><strong>' + formatCurrency(calc.tip) + '</strong></div>';
        rows += '<div class="ride-fare-row total"><span>Total estimado</span><strong>' + formatCurrency(calc.total) + '</strong></div>';
        rows += '<p class="ride-fare-note">Precios con impuestos incluidos. La tarifa depende del punto de recogida (zona), la ' + (calc.routeSource === 'osrm' ? 'distancia y el tiempo reales de la ruta óptima por calles' : 'distancia, el tiempo') + ' y la demanda. El total final puede variar por tráfico o tiempo de espera.</p>';
        breakdownHTML = '<div class="ride-breakdown"><h4>Desglose de tarifa</h4>' + rows + '</div>';
    }

    // Panel de ruta por calles: cargando / ruta óptima calculada / error con reintento
    var routeInfoHTML = '';
    if (draft.destination) {
        if (routeState.status === 'ready' && currentRoute) {
            var roadsText = (currentRoute.mainRoads && currentRoute.mainRoads.length)
                ? 'Por ' + currentRoute.mainRoads.map(escapeRideText).join(' → ')
                : 'Siguiendo las calles principales';
            var compareText = currentRoute.alternativesCount > 1
                ? 'La mejor de ' + currentRoute.alternativesCount + ' rutas evaluadas por tiempo, seguridad y giros'
                : 'Ruta más rápida y segura por calles';
            routeInfoHTML = '<div class="ride-street-route">' +
                '<div class="ride-street-top">' +
                '<span class="ride-street-badge">' + appIcon('route') + ' Ruta óptima</span>' +
                '<strong>' + currentRoute.distanceKm + ' km · ' + currentRoute.durationMin + ' min</strong>' +
                '</div>' +
                '<div class="ride-street-meta"><span>' + appIcon('shieldCheck') + ' Seguridad ' + currentRoute.safety + '/100 · ' + currentRoute.safetyLabel + '</span><span>' + appIcon('turn') + ' ' + currentRoute.turns + ' giros</span></div>' +
                '<div class="ride-street-roads">' + roadsText + '</div>' +
                '<div class="ride-street-compare">' + compareText + '</div>' +
                '</div>';
        } else if (routeState.status === 'error') {
            routeInfoHTML = '<div class="ride-street-route error">' +
                '<div class="ride-street-top"><span class="ride-street-badge">' + appIcon('alert') + ' Ruta</span><strong>No se pudo trazar la ruta por calles</strong></div>' +
                '<p>Revisa tu conexión e inténtalo de nuevo para calcular la ruta más óptima, segura y rápida.</p>' +
                '<button type="button" class="btn-text" onclick="retryRideRoute()">Reintentar</button>' +
                '</div>';
        } else {
            routeInfoHTML = '<div class="ride-street-route loading">' +
                '<span class="ride-street-spinner"></span>' +
                '<div><strong>Calculando la mejor ruta por calles…</strong><p>Evaluando tiempo, seguridad y giros</p></div>' +
                '</div>';
        }
    }

    var paymentHTML = paymentOptions.map(function (o) {
        return '<button type="button" class="ride-chip ' + (o.id === draft.paymentId ? 'active' : '') + '" onclick="selectRidePayment(\'' + o.id + '\')">' + o.label + '</button>';
    }).join('');

    var couponsHTML = '';
    if (coupons.length > 0) {
        couponsHTML = '<div class="ride-field"><div class="ride-section-label">Cupón de descuento</div><div class="ride-chip-row">' +
            coupons.map(function (c) {
                return '<button type="button" class="ride-chip ' + (draft.couponCode === c.code ? 'active' : '') + '" onclick="toggleRideCoupon(\'' + c.code + '\')">' + appIcon('ticket') + ' ' + c.code + ' · ' + c.label + '</button>';
            }).join('') + '</div></div>';
    }

    var tipsHTML = [0, 10, 15, 20].map(function (t) {
        return '<button type="button" class="ride-chip ' + (draft.tipPercent === t ? 'active' : '') + '" onclick="selectRideTip(' + t + ')">' + (t === 0 ? 'Sin propina' : t + '%') + '</button>';
    }).join('');

    var recentRides = store.getRideHistory ? store.getRideHistory().slice(0, 3) : [];
    var recentHTML = recentRides.length > 0
        ? '<div class="section"><div class="ride-section-head"><h3 class="section-title" style="margin-bottom:0">Viajes recientes</h3><button class="btn-text" onclick="navigate(\'history\')">Ver todos</button></div>' + buildRideHistoryCards(recentRides) + '</div>'
        : '';

    var destText = draft.destination
        ? (draft.destination.label && draft.destination.address !== draft.destination.label ? draft.destination.label + ' · ' + draft.destination.address : draft.destination.address)
        : '¿A dónde vamos?';
    var pickupText = draft.pickup.label && draft.pickup.address !== draft.pickup.label ? draft.pickup.label + ' · ' + draft.pickup.address : draft.pickup.address;
    var zoneNow = getPickupZone(draft.pickup);
    var demandNow = getRideDemand();

    var destSectionHTML = '';
    if (!draft.destination) {
        var recentDestHTML = '';
        if (_rideRecentDestinations.length > 0) {
            recentDestHTML = '<div class="ride-section-label" style="margin-top:15px">Recientes <span>Tus últimos destinos</span></div>' +
                '<div class="ride-recent-row">' + _rideRecentDestinations.map(function (d, i) {
                    return '<button type="button" class="ride-recent-chip" onclick="selectRideRecentDestination(' + i + ')">' + appIcon('clock') + ' ' + escapeRideText(d.label) + '</button>';
                }).join('') + '</div>';
        }
        destSectionHTML = '<div class="ride-search-box">' +
            '<span class="ride-search-icon">' + appIcon('search') + '</span>' +
            '<input type="text" id="ride-dest-search" placeholder="Buscar destino: calle, colonia o lugar..." autocomplete="off" enterkeyhint="search" oninput="onRideDestinationSearch(this.value)">' +
            '<button type="button" class="ride-search-clear" id="ride-dest-search-clear" onclick="clearRideDestinationSearch()" aria-label="Limpiar búsqueda">' + appIcon('x') + '</button>' +
            '</div>' +
            '<div id="ride-search-results" class="ride-search-results"></div>' +
            '<div class="ride-section-label" style="margin-top:15px">Destinos frecuentes <span>Toca uno, busca o elige en el mapa</span></div><div class="ride-place-grid">' + placesHTML + '</div>' + recentDestHTML;
    } else {
        destSectionHTML = '<div class="ride-section-label">Elige tu viaje <span>Tarifa ' + zoneNow.name + ' ×' + zoneNow.multiplier + ' · ' + demandNow.label + '</span></div>' +
            '<div class="ride-classes">' + classesHTML + '</div>' +
            breakdownHTML +
            '<div class="ride-field"><div class="ride-section-label">Método de pago</div><div class="ride-chip-row">' + paymentHTML + '</div></div>' +
            couponsHTML +
            '<div class="ride-field"><div class="ride-section-label">Propina para el conductor</div><div class="ride-chip-row">' + tipsHTML + '</div></div>' +
            '<button type="button" class="btn-primary ride-request-btn" onclick="requestRide()"' + (routeLoading ? ' disabled' : '') + '>' + (routeLoading ? appIcon('route') + ' Calculando ruta por calles…' : (calc ? appIcon(rideClassIconName(draft.classId)) + ' Solicitar ' + calc.className + ' · ' + formatCurrency(calc.total) : 'Solicitar viaje')) + '</button>';
    }

    viewContainer.innerHTML = '<div class="slide-in rides-view">' +
        '<div class="rides-hero"><div><h2 class="page-title">Kitu Viajes</h2><p class="rides-hero-sub">Tu carro a un toque, a donde necesites.</p></div><span class="rides-hero-icon">' + appIcon('carFront') + '</span></div>' +
        '<div class="ride-route-card">' +
        '<div class="ride-route-row" onclick="openRidePlacePicker(\'pickup\')">' +
        '<span class="ride-route-dot pickup"></span>' +
        '<div class="ride-route-info"><span class="ride-route-label">Origen</span><strong>' + pickupText + '</strong></div>' +
        '<span class="ride-route-change">Cambiar</span></div>' +
        '<div class="ride-route-row" onclick="openRidePlacePicker(\'destination\')">' +
        '<span class="ride-route-dot destination"></span>' +
        '<div class="ride-route-info"><span class="ride-route-label">Destino</span><strong>' + destText + '</strong></div>' +
        '<span class="ride-route-change">' + (draft.destination ? 'Cambiar' : 'Elegir') + '</span></div>' +
        '</div>' +
        '<div class="ride-map-wrap"><div class="ride-map" id="ride-map"></div>' +
        '<div class="ride-map-controls">' +
        '<button type="button" onclick="rideMapZoom(\'request\', 1)" aria-label="Acercar mapa">' + appIcon('plus') + '</button>' +
        '<button type="button" onclick="rideMapZoom(\'request\', -1)" aria-label="Alejar mapa">' + appIcon('minus') + '</button>' +
        '<button type="button" onclick="rideMapRecenter(\'request\')" aria-label="Centrar ruta">' + appIcon('locate') + '</button>' +
        '</div></div>' +
        '<div class="ride-map-hint">' + appIcon('map') + ' Toca el mapa para elegir el destino · <button type="button" class="btn-text" style="font-size:11.5px" onclick="useRideCurrentLocation()">usar mi ubicación</button>' +
        (draft.destination ? ' · <button type="button" class="btn-text" style="font-size:11.5px" onclick="clearRideDestination()">quitar destino</button>' : '') + '</div>' +
        routeInfoHTML +
        destSectionHTML +
        recentHTML +
        '</div>';

    setTimeout(function () { initRideRequestMap(getRideDraft()); }, 120);
}

function initRideRequestMap(draft) {
    cleanupRideRequestMap();
    var el = document.getElementById('ride-map');
    if (!el) return;
    if (typeof L === 'undefined') {
        el.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('map') + '</span><p>Mapa no disponible sin conexión</p></div>';
        return;
    }
    try {
        var map = L.map('ride-map', { zoomControl: false, fadeAnimation: false, zoomAnimation: false, markerZoomAnimation: false }).setView([draft.pickup.lat, draft.pickup.lng], 13, { animate: false });
        map.attributionControl.setPrefix(false);
        _rideRequestMap = map;
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
        var pickupIcon = L.divIcon({ html: '<div class="ride-pin pickup"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
        L.marker([draft.pickup.lat, draft.pickup.lng], { icon: pickupIcon, interactive: false }).addTo(map);
        if (draft.destination) {
            var route = getReadyRideDraftRoute(draft) || getCachedRideRoute(draft.pickup, draft.destination);
            var destIcon = L.divIcon({ html: '<div class="ride-pin destination"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
            L.marker([draft.destination.lat, draft.destination.lng], { icon: destIcon, interactive: false }).addTo(map);
            if (route && route.coords && route.coords.length > 1) {
                // Ruta real siguiendo las calles
                var drawn = drawStreetRoute(map, route.coords, { color: '#0a84ff', casingColor: '#04122b', weight: 5 });
                fitRideMapHome(map, drawn.line.getBounds(), 16);
            } else {
                // Mientras se calcula la ruta o si falla: guía punteada, no es la ruta final
                L.polyline([[draft.pickup.lat, draft.pickup.lng], [draft.destination.lat, draft.destination.lng]], { color: '#0a84ff', weight: 2.5, dashArray: '4, 9', opacity: 0.5, interactive: false }).addTo(map);
                fitRideMapHome(map, [[draft.pickup.lat, draft.pickup.lng], [draft.destination.lat, draft.destination.lng]], 15);
            }
        } else {
            setRideMapHomePoint(map, draft.pickup.lat, draft.pickup.lng, 14);
        }
        map.on('click', function () { window.openRidePlacePicker('destination'); });
    } catch (e) {
        el.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('map') + '</span><p>No se pudo cargar el mapa</p></div>';
    }
}

// ---- SEGUIMIENTO DEL VIAJE ----

function renderRideTracking(ride) {
    cleanupRideRequestMap();
    var statusInfo = RIDE_STATUS_LABELS[ride.status] || RIDE_STATUS_LABELS.searching;
    var driver = ride.driver;
    var stepIndex = { searching: 0, assigned: 1, arriving: 2, in_progress: 3, completed: 4, cancelled: -1 }[ride.status];
    if (stepIndex === undefined) stepIndex = 0;
    var stepLabels = ['Solicitado', 'Asignado', 'En camino', 'En viaje', 'Listo'];
    var stepsHTML = stepLabels.map(function (label, i) {
        var cls = i < stepIndex ? 'done' : (i === stepIndex ? 'active' : '');
        return '<div class="ride-step ' + cls + '"><span class="ride-step-dot">' + (i < stepIndex ? appIcon('check') : (i + 1)) + '</span><span>' + label + '</span></div>';
    }).join('');

    var live = getRideLiveState(ride);
    var etaHTML = '';
    var liveProgressHTML = '';
    if (live.showEta) {
        etaHTML = '<div class="ride-eta-badge"><strong id="ride-eta-value">' + live.remainingMin + ' min</strong><span>' + statusInfo.etaLabel + '</span></div>';
        var liveLabel = ride.status === 'in_progress' ? 'Avance del viaje' : 'Llegada del conductor';
        var livePct = Math.round(live.progress * 100);
        liveProgressHTML = '<div class="ride-live-progress" role="progressbar" aria-label="' + liveLabel + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + livePct + '">' +
            '<div class="ride-live-head"><span>' + liveLabel + '</span><span id="ride-live-pct">' + livePct + '%</span></div>' +
            '<div class="ride-live-track"><div class="ride-live-fill" id="ride-live-fill" style="width:' + livePct + '%"></div></div></div>';
    }

    var driverHTML = '';
    if (driver) {
        driverHTML = '<div class="driver-card">' +
            '<div class="driver-avatar initials-avatar" style="background:' + avatarGradient(driver.id || driver.name) + '">' + getInitials(driver.name) + '</div>' +
            '<div class="driver-info"><strong>' + driver.name + '</strong>' +
            '<div class="driver-meta"><span class="inline-meta">' + appIcon('starFill') + driver.rating + '</span> · ' + driver.trips + ' viajes</div>' +
            '<div class="driver-car">' + driver.car + ' · ' + driver.color + ' <span class="driver-plate">' + driver.plate + '</span></div></div>' +
            '<div class="driver-actions"><button type="button" class="driver-action-btn" onclick="showToast(\'Llamando a ' + driver.name + '...\', \'info\')" aria-label="Llamar">' + appIcon('phone') + '</button>' +
            '<button type="button" class="driver-action-btn" onclick="openRideMessageSheet(\'' + ride.id + '\')" aria-label="Enviar mensaje">' + appIcon('message') + '</button></div></div>';
    } else if (ride.status === 'searching') {
        driverHTML = '<div class="ride-searching"><div class="ride-radar">' + appIcon('car') + '</div><strong>Buscando el carro más cercano...</strong><p>Conectando con conductores cerca de ' + (ride.pickup.label || ride.pickup.address) + '</p></div>';
    }

    var fare = ride.fare || {};
    var actionsHTML = '';
    if (ride.status === 'searching') {
        actionsHTML = '<button type="button" class="btn-secondary full" onclick="confirmCancelRide(\'' + ride.id + '\')">Cancelar búsqueda</button>';
    } else if (ride.status === 'assigned' || ride.status === 'arriving') {
        var fee = roundRideMoney((getRidePricing().cancellationFee || 0) * (getRideClass(ride.serviceClass && ride.serviceClass.id).multiplier || 1));
        actionsHTML = '<div class="ride-cancel-note">Cancelación tardía: ' + formatCurrency(fee) + '</div><button type="button" class="btn-secondary full" onclick="confirmCancelRide(\'' + ride.id + '\')">Cancelar viaje</button>';
    } else if (ride.status === 'in_progress') {
        actionsHTML = '<button type="button" class="btn-secondary full" onclick="openRideSafety(\'' + ride.id + '\')">' + appIcon('lifeBuoy') + '<span>¿Necesitas ayuda con tu viaje?</span></button>';
    } else if (ride.status === 'completed') {
        actionsHTML = '<button type="button" class="btn-primary" onclick="navigate(\'ride-receipt\', {rideId:\'' + ride.id + '\'})">Ver recibo del viaje</button>';
    }

    var user = store.get('user') || {};
    var demoHTML = '';
    if ((user.isDemo || user.isAdmin) && ride.status !== 'completed' && ride.status !== 'cancelled') {
        demoHTML = '<button type="button" class="ride-demo-advance" onclick="advanceRideDemo(\'' + ride.id + '\')">' + appIcon('forward') + ' Simular siguiente etapa del viaje (demo)</button>';
    }

    var originText = ride.pickup.address || ride.pickup.label || 'Origen';
    var destText = ride.destination.address || ride.destination.label || 'Destino';
    var viaHTML = (ride.routeInfo && ride.routeInfo.mainRoads && ride.routeInfo.mainRoads.length)
        ? '<div class="ride-route-via">' + appIcon('route') + ' Por ' + ride.routeInfo.mainRoads.map(escapeRideText).join(' → ') + '</div>'
        : '';
    var routeHTML = '<div class="ride-route-mini"><div class="ride-route-mini-row"><span class="ride-route-dot pickup"></span><span>' + originText + '</span></div><div class="ride-route-mini-row"><span class="ride-route-dot destination"></span><span>' + destText + '</span></div>' + viaHTML + '</div>';
    var safetyMeta = (ride.routeInfo && ride.routeInfo.safety)
        ? '<br>' + appIcon('shieldCheck') + ' Ruta ' + escapeRideText(ride.routeInfo.safetyLabel || 'segura') + ' · ' + ride.routeInfo.safety + '/100'
        : '';
    var toolsHTML = '';
    if (['assigned', 'arriving', 'in_progress'].indexOf(ride.status) !== -1) {
        toolsHTML = '<div class="ride-tracking-tools">' +
            '<button type="button" class="ride-tool-btn" onclick="shareRideTrip(\'' + ride.id + '\')">' + appIcon('share') + '<span>Compartir viaje</span></button>' +
            '<button type="button" class="ride-tool-btn" onclick="openRideSafety(\'' + ride.id + '\')">' + appIcon('shieldCheck') + '<span>Seguridad</span></button>' +
            '</div>';
    }

    // Evita repetir la animación de entrada cuando la vista solo se actualiza en vivo
    var trackingRerender = !!viewContainer.querySelector('.ride-tracking-view');
    viewContainer.innerHTML = '<div class="' + (trackingRerender ? '' : 'slide-in ') + 'ride-tracking-view">' +
        '<button class="btn-back" onclick="navigate(\'home\')">' + appIcon('arrowLeft') + 'Inicio</button>' +
        '<div class="ride-status-card" style="border-color:' + hexToRgba(statusInfo.color, 0.28) + '">' +
        '<div class="ride-status-emoji" style="background:' + hexToRgba(statusInfo.color, 0.16) + ';color:' + statusInfo.color + '">' + appIcon(rideStatusIconName(ride.status)) + '</div>' +
        '<div><h2>' + statusInfo.title + '</h2><p>' + statusInfo.subtitle + '</p></div>' + etaHTML + '</div>' +
        liveProgressHTML +
        '<div class="ride-steps">' + stepsHTML + '</div>' +
        '<div class="ride-map-wrap ride-tracking-wrap"><div class="ride-tracking-map" id="ride-tracking-map"></div>' +
        '<div class="ride-map-controls">' +
        '<button type="button" onclick="rideMapZoom(\'tracking\', 1)" aria-label="Acercar mapa">' + appIcon('plus') + '</button>' +
        '<button type="button" onclick="rideMapZoom(\'tracking\', -1)" aria-label="Alejar mapa">' + appIcon('minus') + '</button>' +
        '<button type="button" onclick="rideMapRecenter(\'tracking\')" aria-label="Centrar viaje">' + appIcon('locate') + '</button>' +
        '</div></div>' +
        toolsHTML +
        driverHTML +
        routeHTML +
        '<div class="ride-fare-mini"><div><span>Total estimado</span><strong>' + formatCurrency(fare.total || 0) + '</strong></div>' +
        '<div class="ride-fare-meta">' + (ride.distanceKm || 0) + ' km · ' + (ride.durationMin || 0) + ' min' + safetyMeta + '<br>' + (ride.serviceClass ? appIcon(rideClassIconName(ride.serviceClass.id)) + ' ' + ride.serviceClass.name : '') + ' · ' + formatPaymentLabel(ride.paymentLabel) + '</div></div>' +
        actionsHTML + demoHTML +
        '</div>';

    startRideLiveUpdates(ride);
    setTimeout(function () { initRideTrackingMap(ride); }, 120);
    scheduleRideProgression(ride);
}

function initRideTrackingMap(ride) {
    cleanupRideTrackingMap();
    var el = document.getElementById('ride-tracking-map');
    if (!el) return;
    if (typeof L === 'undefined') {
        el.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('map') + '</span><p>Mapa no disponible sin conexión</p></div>';
        return;
    }
    try {
        var pickup = ride.pickup, dest = ride.destination;
        var map = L.map('ride-tracking-map', { zoomControl: false, fadeAnimation: false, zoomAnimation: false, markerZoomAnimation: false }).setView([pickup.lat, pickup.lng], 13, { animate: false });
        map.attributionControl.setPrefix(false);
        _rideTrackingMap = map;
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
        var pickupIcon = L.divIcon({ html: '<div class="ride-pin pickup"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
        var destIcon = L.divIcon({ html: '<div class="ride-pin destination"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
        L.marker([pickup.lat, pickup.lng], { icon: pickupIcon, interactive: false }).addTo(map);
        L.marker([dest.lat, dest.lng], { icon: destIcon, interactive: false }).addTo(map);

        var carIcon = L.divIcon({ html: '<div class="ride-car-pin">' + appIcon(rideClassIconName(ride.serviceClass && ride.serviceClass.id)) + '</div>', className: '', iconSize: [34, 34], iconAnchor: [17, 17] });
        var isCurrentMap = function () { return !!_rideTrackingMap && _rideTrackingMap === map; };

        // Ruta real del viaje (origen -> destino) siguiendo las calles
        var rideRoute = (ride.route && ride.route.length > 1) ? { coords: ride.route } : getCachedRideRoute(pickup, dest);
        var drawTripRoute = function (route, opacity) {
            if (!isCurrentMap() || !route || !route.coords || route.coords.length < 2) return null;
            return drawStreetRoute(map, route.coords, { color: '#0a84ff', casingColor: '#04122b', weight: 5, opacity: opacity != null ? opacity : 0.95 });
        };
        var drawFallbackLine = function (opts) {
            L.polyline([[pickup.lat, pickup.lng], [dest.lat, dest.lng]], { color: '#0a84ff', weight: 2.5, dashArray: '4, 9', opacity: 0.45, interactive: false }).addTo(map);
        };

        if (ride.status === 'searching') {
            if (rideRoute) {
                var sd = drawTripRoute(rideRoute, 0.85);
                if (sd) fitRideMapHome(map, sd.line.getBounds(), 16);
            } else {
                drawFallbackLine();
                fitRideMapHome(map, [[pickup.lat - 0.022, pickup.lng - 0.024], [pickup.lat + 0.024, pickup.lng + 0.024]], 15);
                fetchRideRoute(pickup, dest, { alternatives: true }).then(function (route) {
                    if (!isCurrentMap()) return;
                    var sr = drawTripRoute(route, 0.85);
                    if (sr) fitRideMapHome(map, sr.line.getBounds(), 16);
                }).catch(function () { });
            }
            // Carros cercanos, ajustados a la calle más próxima
            var offsets = [[0.012, 0.01], [-0.01, 0.014], [0.008, -0.015]];
            offsets.forEach(function (o) {
                var p = { lat: pickup.lat + o[0], lng: pickup.lng + o[1] };
                var marker = L.marker([p.lat, p.lng], { icon: carIcon, interactive: false, opacity: 0.92 }).addTo(map);
                fetchNearestRoad(p).then(function (snapped) {
                    if (!isCurrentMap()) return;
                    marker.setLatLng([snapped.lat, snapped.lng]);
                }).catch(function () { });
            });
            return;
        }

        if (ride.status === 'completed') {
            if (rideRoute) {
                var cd = drawTripRoute(rideRoute, 0.95);
                if (cd) fitRideMapHome(map, cd.line.getBounds(), 16);
                else fitRideMapHome(map, [[pickup.lat, pickup.lng], [dest.lat, dest.lng]], 15);
            } else {
                fitRideMapHome(map, [[pickup.lat, pickup.lng], [dest.lat, dest.lng]], 15);
            }
            L.marker([dest.lat, dest.lng], { icon: carIcon, interactive: false, zIndexOffset: 1000 }).addTo(map);
            return;
        }

        // En viaje: el auto recorre la ruta por calles desde el origen hasta el destino
        if (ride.status === 'in_progress') {
            var startTrip = function (route) {
                if (!isCurrentMap()) return;
                var startedAt = ride.statusTimeline && ride.statusTimeline.in_progress;
                var td = drawTripRoute(route, 0.95);
                if (td) fitRideMapHome(map, td.line.getBounds(), 16);
                animateRideAlongRoute(map, route.coords, carIcon, 22000, startedAt);
            };
            if (rideRoute) {
                startTrip(rideRoute);
            } else {
                drawFallbackLine();
                fitRideMapHome(map, [[pickup.lat, pickup.lng], [dest.lat, dest.lng]], 15);
                fetchRideRoute(pickup, dest, { alternatives: true }).then(startTrip).catch(function () {
                    if (!isCurrentMap()) return;
                    fitRideMapHome(map, [[pickup.lat, pickup.lng], [dest.lat, dest.lng]], 15);
                    animateRideAlongRoute(map, [[pickup.lat, pickup.lng], [dest.lat, dest.lng]], carIcon, 22000, ride.statusTimeline && ride.statusTimeline.in_progress);
                });
            }
            return;
        }

        // Conductor asignado o llegando: su auto sigue las calles hasta el punto de recogida
        var approachStart = getDriverApproachStart(ride);
        if (rideRoute) {
            drawTripRoute(rideRoute, 0.4);
        } else {
            fetchRideRoute(pickup, dest, { alternatives: true }).then(function (route) {
                drawTripRoute(route, 0.4);
            }).catch(function () { });
        }

        var approachStartedAt = ride.statusTimeline && ride.statusTimeline.assigned;
        var startApproach = function (coords) {
            if (!isCurrentMap() || !coords || coords.length < 2) return;
            var drawn = drawStreetRoute(map, coords, { color: '#34c759', casingColor: '#04170a', weight: 4, opacity: 0.95 });
            fitRideMapHome(map, drawn.line.getBounds(), 16);
            animateRideAlongRoute(map, coords, carIcon, 11500, approachStartedAt);
        };
        fetchRideRoute(approachStart, pickup, { alternatives: false }).then(function (approach) {
            startApproach(approach.coords);
        }).catch(function () {
            if (!isCurrentMap()) return;
            fitRideMapHome(map, [[approachStart.lat, approachStart.lng], [pickup.lat, pickup.lng]], 15);
            animateRideAlongRoute(map, [[approachStart.lat, approachStart.lng], [pickup.lat, pickup.lng]], carIcon, 11500, approachStartedAt);
        });
    } catch (e) {
        el.innerHTML = '<div class="map-fallback"><span class="map-fallback-icon">' + appIcon('map') + '</span><p>No se pudo cargar el mapa</p></div>';
    }
}

function scheduleRideProgression(ride) {
    clearRideProgress();
    if (!ride) return;
    var delays = { searching: 2200, assigned: 5000, arriving: 6500, in_progress: 22000 };
    var delay = delays[ride.status];
    if (!delay) return;
    var rideId = ride.id;
    _rideProgressTimer = setTimeout(function () {
        _rideProgressTimer = null;
        advanceRideStage(rideId);
    }, delay);
}

// Ajusta el ETA del conductor con el tiempo real de su ruta de aproximación (OSRM)
function refreshDriverApproachEta(rideId) {
    var ride = store.getRide(rideId);
    if (!ride || !ride.driver || !ride.driver.start || !ride.pickup) return;
    var start = ride.driver.start;
    var pickup = { lat: ride.pickup.lat, lng: ride.pickup.lng };
    var currentDriverId = ride.driver.id;
    fetchRideRoute(start, pickup, { alternatives: false }).then(function (route) {
        var cur = store.getRide(rideId);
        if (!cur || !cur.driver || cur.driver.id !== currentDriverId) return;
        if (cur.status !== 'assigned' && cur.status !== 'arriving') return;
        var eta = Math.max(1, Math.round(route.driveMin || route.durationMin || 2));
        if (cur.driver.etaMin === eta && cur.driver.approachKm === route.distanceKm) return;
        var updatedDriver = Object.assign({}, cur.driver, {
            etaMin: eta,
            approachKm: route.distanceKm,
            approachDriveMin: route.driveMin
        });
        store.updateRide(rideId, { driver: updatedDriver });
    }).catch(function () { });
}

function advanceRideStage(rideId) {
    var ride = store.getRide(rideId);
    if (!ride) return;
    var currentUser = store.get('user');
    if (!currentUser || ride.userId !== currentUser.id) { clearRideProgress(); return; }
    var nextMap = { searching: 'assigned', assigned: 'arriving', arriving: 'in_progress', in_progress: 'completed' };
    var next = nextMap[ride.status];
    if (!next) return;
    clearRideProgress();
    var updates = { status: next };
    if (next === 'assigned') {
        var driver = MOCK_DRIVERS[Math.floor(Math.random() * MOCK_DRIVERS.length)];
        updates.driver = {
            id: driver.id, name: driver.name, avatar: driver.avatar, rating: driver.rating,
            trips: driver.trips, car: driver.car, color: driver.color, plate: driver.plate,
            start: getDriverApproachStart(ride, driver),
            etaMin: (getRideClass(ride.serviceClass && ride.serviceClass.id).etaMin || 3) + Math.floor(Math.random() * 3) + 1
        };
        store.addNotification(driver.name + ' aceptó tu viaje y va en camino.', 'success');
    } else if (next === 'arriving') {
        store.addNotification('Tu conductor está llegando al punto de recogida.', 'info');
    } else if (next === 'in_progress') {
        store.addNotification('El viaje ha comenzado. ¡Buen camino!', 'info');
    } else if (next === 'completed') {
        updates.completedAt = new Date().toISOString();
    }
    var updatedRide = store.updateRide(rideId, updates);
    if (next === 'assigned') {
        refreshDriverApproachEta(rideId);
    }
    if (next === 'completed') {
        store.addNotification('Viaje completado. Total: ' + formatCurrency(ride.fare.total) + '.', 'success');
        showToast('¡Llegaste a tu destino!', 'success');
        if (store.get('currentView') === 'rides') {
            navigate('ride-receipt', { rideId: rideId });
        }
    } else if (store.get('currentView') !== 'rides' && updatedRide) {
        scheduleRideProgression(updatedRide);
    }
}

window.advanceRideDemo = function (rideId) {
    advanceRideStage(rideId);
};

window.confirmCancelRide = function (rideId) {
    var ride = store.getRide(rideId);
    if (!ride) return;
    var fee = ride.status === 'searching' ? 0 : roundRideMoney((getRidePricing().cancellationFee || 0) * (getRideClass(ride.serviceClass && ride.serviceClass.id).multiplier || 1));
    var message = fee > 0
        ? '¿Seguro que quieres cancelar? Se aplicará un cargo por cancelación de ' + formatCurrency(fee) + '.'
        : '¿Seguro que quieres cancelar? Aún no se ha asignado conductor, no se cobrará nada.';
    showConfirm('Cancelar viaje', message, 'Sí, cancelar', function () {
        clearRideProgress();
        store.cancelRide(rideId, fee);
        showToast(fee > 0 ? 'Viaje cancelado · cargo ' + formatCurrency(fee) : 'Viaje cancelado sin cargo.', 'warning');
        navigate('rides');
    });
};

// ---- RECIBO DEL VIAJE ----

function renderRideReceipt() {
    var ride = _viewParams.rideId ? store.getRide(_viewParams.rideId) : (store.getRideHistory()[0] || null);
    if (!ride) return navigate('rides');
    if (['searching', 'assigned', 'arriving', 'in_progress'].indexOf(ride.status) !== -1) return navigate('rides');

    var completed = ride.status === 'completed';
    var fare = ride.fare || {};
    var receiptId = 'KTV-' + (ride.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase();
    var dateStr = new Date(ride.createdAt).toLocaleString(getActiveSettings().locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    var driver = ride.driver || {};

    var fareRows = '';
    if (completed) {
        fareRows += '<div class="receipt-row"><span class="text-secondary">Tarifa base (' + (ride.serviceClass ? ride.serviceClass.name : 'Kitu') + ')</span><span>' + formatCurrency(fare.baseFare || 0) + '</span></div>';
        fareRows += '<div class="receipt-row"><span class="text-secondary">Distancia · ' + (ride.distanceKm || 0) + ' km</span><span>' + formatCurrency(fare.distanceCost || 0) + '</span></div>';
        fareRows += '<div class="receipt-row"><span class="text-secondary">Tiempo · ' + (ride.durationMin || 0) + ' min</span><span>' + formatCurrency(fare.timeCost || 0) + '</span></div>';
        if (fare.zoneSurcharge > 0) fareRows += '<div class="receipt-row"><span class="text-secondary">Recargo ' + (ride.zone ? ride.zone.name : 'zona') + ' (×' + (ride.zone ? ride.zone.multiplier : 1) + ')</span><span>+' + formatCurrency(fare.zoneSurcharge) + '</span></div>';
        if (fare.demandSurcharge > 0) fareRows += '<div class="receipt-row"><span class="text-secondary">' + (ride.demand ? ride.demand.label : 'Demanda') + ' (×' + (ride.demand ? ride.demand.multiplier : 1) + ')</span><span>+' + formatCurrency(fare.demandSurcharge) + '</span></div>';
        if (fare.airportFee > 0) fareRows += '<div class="receipt-row"><span class="text-secondary">Cargo por aeropuerto</span><span>+' + formatCurrency(fare.airportFee) + '</span></div>';
        if (fare.minFareAdjustment > 0) fareRows += '<div class="receipt-row"><span class="text-secondary">Ajuste tarifa mínima</span><span>+' + formatCurrency(fare.minFareAdjustment) + '</span></div>';
        fareRows += '<div class="receipt-row"><span class="text-secondary">Cargo por servicio</span><span>' + formatCurrency(fare.bookingFee || 0) + '</span></div>';
        if (fare.discount > 0) fareRows += '<div class="receipt-row discount"><span>' + appIcon('ticket') + ' Cupón ' + (fare.couponCode || '') + '</span><span>−' + formatCurrency(fare.discount) + '</span></div>';
        if (fare.tip > 0) fareRows += '<div class="receipt-row"><span class="text-secondary">Propina (' + (fare.tipPercent || 0) + '%)</span><span>' + formatCurrency(fare.tip) + '</span></div>';
        fareRows += '<div class="receipt-row total"><span>Total</span><span>' + formatCurrency(fare.total || 0) + '</span></div>';
    } else {
        fareRows += '<div class="receipt-row"><span class="text-secondary">Cargo por cancelación</span><span>' + formatCurrency(ride.cancellationFee || 0) + '</span></div>';
        fareRows += '<div class="receipt-row total"><span>Total</span><span>' + formatCurrency(ride.cancellationFee || 0) + '</span></div>';
    }

    var ratingHTML = '';
    if (completed) {
        if (ride.rating) {
            ratingHTML = '<div class="receipt-section ride-rating"><div class="ride-rated">' + appIcon('starFill') + ' Calificaste este viaje con ' + ride.rating + ' de 5 estrellas</div>' +
                (ride.review ? '<div class="ride-rated-comment">“' + escapeRideText(ride.review) + '”</div>' : '') + '</div>';
        } else {
            ratingHTML = '<div class="receipt-section ride-rating"><div class="ride-rate-box"><h3>¿Cómo estuvo tu viaje' + (driver.name ? ' con ' + driver.name : '') + '?</h3>' +
                '<div class="star-selector">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="star-btn" data-star="' + n + '" aria-label="' + n + ' estrellas">' + appIcon('star') + '</button>'; }).join('') + '</div>' +
                '<p id="ride-star-label" class="star-label" style="margin-bottom:10px">Toca una estrella</p>' +
                '<div class="input-group ride-rate-comment"><textarea id="ride-rate-comment" rows="2" maxlength="220" placeholder="Comentario opcional (ej. manejo seguro, carro limpio)"></textarea></div>' +
                '<button type="button" class="btn-primary" id="ride-rate-submit" disabled>Enviar calificación</button></div></div>';
        }
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'rides\')">' + appIcon('arrowLeft') + 'Viajes</button>' +
        '<div class="receipt-card">' +
        '<div class="receipt-header"><span class="ride-receipt-icon">' + appIcon('carFront') + '</span><h2>Kitu Viajes</h2><p class="text-secondary">' + (completed ? 'Recibo de viaje' : 'Comprobante de cancelación') + '</p><div class="receipt-id">' + receiptId + '</div></div>' +
        '<div class="receipt-section">' +
        '<div class="receipt-row"><span class="text-secondary">Fecha</span><span>' + dateStr + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Origen</span><span style="max-width:60%;text-align:right">' + (ride.pickup.address || ride.pickup.label) + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Destino</span><span style="max-width:60%;text-align:right">' + (ride.destination.address || ride.destination.label) + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Vehículo</span><span>' + (ride.serviceClass ? appIcon(rideClassIconName(ride.serviceClass.id)) + ' ' + ride.serviceClass.name : '—') + '</span></div>' +
        '<div class="receipt-row"><span class="text-secondary">Recorrido</span><span>' + (ride.distanceKm || 0) + ' km · ' + (ride.durationMin || 0) + ' min</span></div>' +
        ((completed && ride.routeInfo && ride.routeInfo.safety) ? '<div class="receipt-row"><span class="text-secondary">Ruta por calles</span><span style="max-width:62%;text-align:right">' + appIcon('shieldCheck') + ' ' + escapeRideText(ride.routeInfo.safetyLabel || 'Segura') + ' · ' + ride.routeInfo.safety + '/100' + ((ride.routeInfo.mainRoads && ride.routeInfo.mainRoads.length) ? '<br><small style="opacity:0.7">Por ' + ride.routeInfo.mainRoads.map(escapeRideText).join(' → ') + '</small>' : '') + '</span></div>' : '') +
        (driver.name ? '<div class="receipt-row"><span class="text-secondary">Conductor</span><span style="max-width:60%;text-align:right">' + driver.name + ' · ' + (driver.car || '') + ' · ' + (driver.plate || '') + '</span></div>' : '') +
        '</div>' +
        '<div class="receipt-section">' + fareRows + '</div>' +
        '<div class="receipt-section"><div class="receipt-row"><span class="text-secondary">Método de pago</span><span>' + formatPaymentLabel(ride.paymentLabel) + '</span></div>' +
        '<p class="text-secondary" style="font-size:11px;text-align:center;margin-top:10px">Kitu Viajes • Tarifa calculada según zona, distancia, tiempo y demanda</p></div>' +
        ratingHTML +
        '</div>' +
        '<div class="receipt-actions ride-receipt-actions"><button class="btn-primary" onclick="printReceipt()">' + appIcon('printer') + ' Imprimir</button><button class="btn-secondary" onclick="shareRideReceipt(\'' + ride.id + '\')">' + appIcon('share') + ' Compartir</button><button class="btn-secondary" onclick="navigate(\'rides\')">Listo</button>' +
        ((ride.pickup && ride.destination) ? '<button class="btn-secondary ride-rebook-btn" onclick="rebookRide(\'' + ride.id + '\')">' + appIcon('refresh') + ' Volver a pedir este viaje</button>' : '') +
        '</div></div>';

    var selectedStars = 0;
    var starLabels = ['', 'Muy malo', 'Malo', 'Regular', 'Bueno', '¡Excelente!'];
    document.querySelectorAll('.ride-rating .star-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            selectedStars = parseInt(btn.getAttribute('data-star'), 10);
            document.querySelectorAll('.ride-rating .star-btn').forEach(function (b, i) {
                b.innerHTML = i < selectedStars ? appIcon('starFill') : appIcon('star');
                b.classList.toggle('filled', i < selectedStars);
            });
            var lbl = document.getElementById('ride-star-label');
            if (lbl) lbl.textContent = starLabels[selectedStars];
            var sub = document.getElementById('ride-rate-submit');
            if (sub) sub.disabled = false;
        });
    });
    var submitBtn = document.getElementById('ride-rate-submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', function () {
            if (!selectedStars) return;
            var commentEl = document.getElementById('ride-rate-comment');
            store.rateRide(ride.id, selectedStars, commentEl ? commentEl.value.trim() : '');
            showToast('¡Gracias por calificar tu viaje!', 'success');
            renderRideReceipt();
        });
    }
}

// ---- PROFILE ----
function renderProfile() {
    var user = store.get('user');
    var completedJobs = store.getCompletedRequests();
    var isVerified = store.isUserVerified();

    var profsHTML = '';
    if (user?.role === 'provider') {
        var chips = (user.professions || []).map(function (pid) {
            var s = proProfession(pid);
            return s ? '<span class="chip active">' + appIcon(s.icon) + ' ' + s.title + '</span>' : '';
        }).join('');
        profsHTML = '<div class="section"><h3 class="section-title">Mis Profesiones</h3><div class="chips-row">' + chips + '</div></div><div class="section"><h3 class="section-title">Descripción</h3><p class="text-secondary">' + (user.description || 'Sin descripción') + '</p></div>';
    }

    var proProfile = store.getProProfile(user?.id);
    var proState = proVerificationState(user, proProfile);
    var verificationHTML = '';
    if (user?.role === 'provider') {
        if (proState === 'verified') {
            verificationHTML = '<button type="button" class="pro-verify-card verified" onclick="openProArea()">' +
                '<span class="pro-verify-icon">' + appIcon('shieldCheck') + '</span>' +
                '<span class="pro-verify-text"><strong>Cuenta Pro verificada</strong><span>' + (proProfile && proProfile.verifiedAt ? 'Verificado el ' + formatProDate(proProfile.verifiedAt) : 'Tu perfil es de confianza para los clientes.') + '</span></span>' +
                '<span class="menu-trailing">' + appIcon('chevronRight') + '</span></button>';
        } else if (proState === 'pending') {
            verificationHTML = '<button type="button" class="pro-verify-card pending" onclick="openProArea()">' +
                '<span class="pro-verify-icon">' + appIcon('clock') + '</span>' +
                '<span class="pro-verify-text"><strong>Verificación en revisión</strong><span>Revisamos tus documentos en 24 a 48 horas.</span></span>' +
                '<span class="menu-pill pending">En revisión</span></button>';
        } else {
            verificationHTML = '<button type="button" class="pro-verify-card incomplete" onclick="openProArea()">' +
                '<span class="pro-verify-icon">' + appIcon('shieldCheck') + '</span>' +
                '<span class="pro-verify-text"><strong>Verifica tu cuenta Pro</strong><span>Completa tus requisitos y documentos para ganar más clientes.</span></span>' +
                '<span class="pro-verify-cta">Comenzar</span></button>';
        }
    }

    var reviewsHTML = '';
    if (user?.role === 'provider') {
        var myRatings = store.getProviderRatings(user.id);
        if (myRatings.length > 0) {
            reviewsHTML = '<div class="section"><h3 class="section-title">Reseñas recibidas (' + myRatings.length + ')</h3>';
            myRatings.forEach(function (r) {
                reviewsHTML += '<div class="review-card">' + starsHTML(r.stars) + '<p>' + r.comment + '</p><span class="text-secondary" style="font-size:12px">' + timeAgo(r.createdAt) + '</span></div>';
            });
            reviewsHTML += '</div>';
        }
    }

    var ridesCount = store.getRideHistory ? store.getRideHistory().length : 0;
    var userName = user?.name || 'Usuario';
    var avatarStyle = avatarGradient(user?.id || user?.email || userName);
    var unreadCount = store.get('notifications').filter(function (n) { return !n.read; }).length;
    var roleBadge = user?.isAdmin
        ? '<span class="admin-badge">' + appIcon('shieldCheck') + ' Administrador · Modo demo</span>'
        : '<span class="role-badge">' + appIcon(user?.role === 'provider' ? 'wrench' : 'user') + ' ' + (user?.role === 'provider' ? 'Profesional' : 'Cliente') + '</span>';

    function menuItem(icon, label, action, tone) {
        return '<button type="button" class="menu-item" onclick="' + action + '">' +
            '<span class="menu-icon" style="color:' + tone + ';background:' + hexToRgba(tone, 0.15) + '">' + appIcon(icon) + '</span>' +
            '<span class="menu-label">' + label + '</span>' +
            '<span class="menu-trailing">' + appIcon('chevronRight') + '</span></button>';
    }

    var proMenuHTML = '';
    if (user?.role === 'provider') {
        var proMenuTrailing = proState === 'verified'
            ? '<span class="menu-pill success">' + appIcon('shieldCheck') + ' Verificado</span>'
            : (proState === 'pending' ? '<span class="menu-pill pending">' + appIcon('clock') + ' En revisión</span>' : '<span class="menu-trailing">' + appIcon('chevronRight') + '</span>');
        proMenuHTML = '<div class="menu-group-label">Kitu Pro</div><div class="ios-group">' +
            '<button type="button" class="menu-item" onclick="openProArea()">' +
            '<span class="menu-icon" style="color:#30d158;background:rgba(48,209,88,.15)">' + appIcon('shieldCheck') + '</span>' +
            '<span class="menu-label">Verificación y documentos</span>' + proMenuTrailing + '</button></div>';
    } else if (proProfile && proProfile.status === 'pending') {
        proMenuHTML = '<div class="menu-group-label">Kitu Pro</div><div class="ios-group">' +
            '<button type="button" class="menu-item" onclick="openProArea()">' +
            '<span class="menu-icon" style="color:#30d158;background:rgba(48,209,88,.15)">' + appIcon('bolt') + '</span>' +
            '<span class="menu-label">Solicitud Kitu Pro</span><span class="menu-pill pending">' + appIcon('clock') + ' En revisión</span></button></div>';
    } else if (!proProfile) {
        proMenuHTML = '<div class="menu-group-label">Kitu Pro</div><div class="ios-group">' +
            menuItem('bolt', 'Trabaja con nosotros', 'openProArea()', '#30d158') + '</div>';
    } else {
        proMenuHTML = '<div class="menu-group-label">Kitu Pro</div><div class="ios-group">' +
            menuItem('shieldCheck', 'Mi cuenta Pro', 'openProArea()', '#30d158') + '</div>';
    }

    var menuHTML = '<div class="profile-menu">' +
        '<div class="menu-group-label">Cuenta</div>' +
        '<div class="ios-group">' +
        menuItem('edit', 'Editar perfil', "navigate('edit-profile')", '#0a84ff') +
        menuItem('creditCard', 'Métodos de pago', "navigate('payment-methods')", '#30d158') +
        menuItem('pin', 'Libreta de direcciones', "navigate('address-book')", '#ff9f0a') +
        menuItem('starFill', 'Favoritos', "navigate('favorites')", '#ffd60a') +
        '</div>' +
        '<div class="menu-group-label">Beneficios</div>' +
        '<div class="ios-group">' +
        menuItem('wallet', user?.role === 'provider' ? 'Cartera y ganancias' : 'Pagos y cartera', "navigate('wallet')", '#5e5ce6') +
        menuItem('ticket', 'Cupones', "navigate('coupons')", '#ff375f') +
        menuItem('gift', 'Invita y gana', "navigate('referrals')", '#bf5af2') +
        '</div>' +
        proMenuHTML +
        '<div class="menu-group-label">Actividad</div>' +
        '<div class="ios-group">' +
        menuItem('carFront', 'Kitu Viajes', "navigate('rides')", '#64d2ff') +
        menuItem('history', 'Historial', "navigate('history')", '#8e8e93') +
        '<button type="button" class="menu-item" onclick="navigate(\'notifications\')">' +
        '<span class="menu-icon" style="color:#ff453a;background:rgba(255,69,58,.15)">' + appIcon('bell') + '</span>' +
        '<span class="menu-label">Notificaciones</span>' +
        (unreadCount > 0 ? '<span class="menu-count">' + unreadCount + '</span>' : '') +
        '<span class="menu-trailing">' + appIcon('chevronRight') + '</span></button>' +
        '</div>' +
        '<div class="ios-group">' +
        '<button type="button" class="menu-item danger" onclick="confirmLogout()">' +
        '<span class="menu-icon" style="color:#ff453a;background:rgba(255,69,58,.15)">' + appIcon('logout') + '</span>' +
        '<span class="menu-label">Cerrar sesión</span></button>' +
        '</div>' +
        '</div>';

    viewContainer.innerHTML = '<div class="fade-in profile-view">' +
        '<div class="profile-hero">' +
        '<div class="profile-avatar initials-avatar" style="background:' + avatarStyle + '">' + getInitials(userName) +
        (isVerified ? '<span class="avatar-verified">' + appIcon('shieldCheck') + '</span>' : '') + '</div>' +
        '<div class="profile-identity"><h2>' + userName + '</h2><p class="text-secondary">' + (user?.email || '') + '</p>' +
        '<div class="profile-badges">' + roleBadge + '</div></div>' +
        '</div>' +
        '<button type="button" class="profile-address-row" onclick="navigate(\'edit-profile\')">' +
        '<span class="profile-address-icon">' + appIcon('pin') + '</span>' +
        '<span class="profile-address-text"><span>Dirección</span><strong>' + (user?.address || 'Sin dirección') + '</strong></span>' +
        appIcon('chevronRight') + '</button>' +
        '<div class="stats-grid profile-stats">' +
        '<div class="stat-card"><div class="stat-value">' + completedJobs.length + '</div><div class="stat-label">Servicios</div></div>' +
        '<div class="stat-card"><div class="stat-value inline-meta">' + appIcon('starFill') + ' ' + (user?.rating || 5.0).toFixed(1) + '</div><div class="stat-label">Calificación</div></div>' +
        '<div class="stat-card"><div class="stat-value">' + ridesCount + '</div><div class="stat-label">Viajes</div></div>' +
        '</div>' +
        verificationHTML + profsHTML + reviewsHTML + menuHTML + '</div>';
}

window.requestVerification = function () {
    store.requestVerification();
    showToast('Solicitud de verificación enviada.', 'success');
    renderProfile();
};

// ---- EDIT PROFILE ----
function renderEditProfile() {
    var user = store.get('user');
    var proProfile = store.getProProfile(user?.id);
    var proState = proVerificationState(user, proProfile);
    var proHTML = '';
    if (user?.role === 'provider') {
        var verifyHint = proState === 'verified'
            ? '<span class="menu-pill success">' + appIcon('shieldCheck') + ' Verificado</span>'
            : (proState === 'pending' ? '<span class="menu-pill pending">' + appIcon('clock') + ' En revisión</span>' : '<span class="pro-verify-cta">Completar</span>');
        var verifyCard = '<button type="button" class="pro-verify-card ' + proState + '" onclick="navigate(\'pro\')">' +
            '<span class="pro-verify-icon">' + appIcon(proState === 'pending' ? 'clock' : 'shieldCheck') + '</span>' +
            '<span class="pro-verify-text"><strong>Verificación y documentos</strong><span>Revisa tus requisitos, vehículo y documentos Pro.</span></span>' +
            verifyHint + '</button>';
        proHTML = verifyCard +
            '<div class="pro-picker-field"><div class="pro-picker-label">Profesiones<span>Elige una o varias opciones</span></div>' +
            '<div class="pro-picker-wrap">' + proPickerHTML('edit-professions', user.professions || []) + '</div></div>' +
            '<div class="input-group"><label>Tarifa por hora (' + getActiveSettings().currencySymbol + ' ' + getActiveSettings().currency + ')</label><input type="number" id="edit-rate" value="' + (user.ratePerHour || '') + '" min="50"></div>' +
            '<div class="input-group"><label>Descripción profesional</label><textarea id="edit-desc" rows="3">' + proEscape(user.description || '') + '</textarea></div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Editar Perfil</h2><form id="edit-form"><div class="input-group"><label>Nombre completo</label><input type="text" id="edit-name" value="' + (user?.name || '') + '" required></div><div class="input-group"><label>Teléfono</label><input type="tel" id="edit-phone" value="' + (user?.phone || '') + '" placeholder="' + getActiveSettings().translations.phone_placeholder + '"></div><div class="input-group"><label>Dirección</label><input type="text" id="edit-address" value="' + (user?.address || '') + '"></div>' + proHTML + '<button type="submit" class="btn-primary">Guardar Cambios</button></form></div>';

    document.getElementById('edit-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var updates = { name: document.getElementById('edit-name').value, phone: document.getElementById('edit-phone').value, address: document.getElementById('edit-address').value };
        if (user?.role === 'provider') {
            updates.ratePerHour = parseInt(document.getElementById('edit-rate')?.value) || 0;
            updates.description = document.getElementById('edit-desc')?.value || '';
            var profs = [];
            document.querySelectorAll('input[name="edit-professions"]:checked').forEach(function (cb) { profs.push(cb.value); });
            updates.professions = profs;
        }
        store.updateProfile(updates);
        showToast('Perfil actualizado correctamente.', 'success');
        navigate('profile');
    });
}

// ---- HISTORY ----
function renderHistory() {
    var completed = store.getCompletedRequests();
    var listHTML = '';
    if (completed.length === 0) {
        listHTML = '<div class="empty-state compact"><span class="empty-icon">' + appIcon('clipboard') + '</span><p>No tienes servicios completados</p></div>';
    } else {
        completed.forEach(function (r) {
            listHTML += '<div class="request-card completed" onclick="navigate(\'request-detail\', {id:\'' + r.id + '\'})">';
            listHTML += '<div class="request-card-top"><span class="request-service">' + r.serviceTitle + '</span><span class="text-secondary">' + new Date(r.createdAt).toLocaleDateString(getActiveSettings().locale) + '</span></div>';
            listHTML += '<p class="request-desc-preview">' + r.description.substring(0, 80) + '</p>';
            listHTML += '<div class="request-card-bottom">' + (r.rating ? starsHTML(r.rating) : '<span class="text-secondary">Sin calificar</span>') + (r.price ? '<span style="font-weight:600">' + formatCurrency(r.price) + '</span>' : '') + '</div></div>';
        });
    }
    var rides = store.getRideHistory ? store.getRideHistory() : [];
    var ridesHTML = '';
    if (rides.length === 0) {
        ridesHTML = '<div class="empty-state compact"><span class="empty-icon">' + appIcon('carFront') + '</span><p>No tienes viajes todavía</p></div>';
    } else {
        ridesHTML = buildRideHistoryCards(rides);
    }
    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Historial</h2><div class="section"><h3 class="section-title">Servicios</h3>' + listHTML + '</div><div class="section"><h3 class="section-title">Viajes</h3>' + ridesHTML + '</div></div>';
}

// ---- WALLET (Ganancias) ----
function renderWallet() {
    var role = store.get('role');
    var isProvider = role === 'provider';
    var stats = store.getWalletStats();

    var paymentMethods = store.getPaymentMethods();
    var pmSummary = paymentMethods.length > 0
        ? paymentMethods.map(function (m) { return m.brand + ' •••• ' + (m.last4 || '····'); }).join(', ')
        : 'Sin métodos guardados';

    var txHTML = '';
    if (stats.transactions.length === 0) {
        txHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon(isProvider ? 'wallet' : 'receipt') + '</span><p>No hay transacciones completadas todavía</p></div>';
    } else {
        txHTML = '<div class="transactions-list">';
        stats.transactions.forEach(function (r) {
            var isPlus = isProvider;
            txHTML += '<div class="transaction-item"><div class="transaction-icon">' + appIcon(isPlus ? 'arrowDown' : 'arrowUp') + '</div><div class="transaction-info"><div style="font-weight:600">' + r.serviceTitle + '</div><span class="text-secondary" style="font-size:12px">' + new Date(r.createdAt).toLocaleDateString(getActiveSettings().locale) + '</span></div><div class="transaction-amount ' + (isPlus ? 'positive' : 'negative') + '">' + (isPlus ? '+' : '−') + formatCurrency(r.price || 0) + '</div></div>';
        });
        txHTML += '</div>';
    }

    var providerHTML = isProvider ? '<div class="wallet-cards"><div class="wallet-card main"><div class="wallet-card-label">Balance disponible</div><div class="wallet-balance">' + formatCurrency(stats.availableBalance) + '</div><div class="wallet-card-sub">' + stats.totalJobs + ' trabajos completados • ' + formatCurrency(stats.totalWithdrawn) + ' retirados</div></div><div class="wallet-cards-row"><div class="wallet-card small"><div class="wallet-card-label">En proceso</div><div class="wallet-value">' + formatCurrency(stats.pendingBalance) + '</div></div><div class="wallet-card small"><div class="wallet-card-label">Rating</div><div class="wallet-value inline-meta">' + appIcon('starFill') + ' ' + stats.avgRating.toFixed(1) + '</div></div></div><button class="btn-primary" onclick="openWithdrawSheet()" ' + (stats.availableBalance <= 0 ? 'disabled' : '') + '>' + appIcon('banknote') + ' Retirar ganancias</button></div>' : '';

    var withdrawalsHTML = '';
    var withdrawals = store.getWithdrawals();
    if (isProvider && withdrawals.length > 0) {
        withdrawalsHTML = '<div class="section"><h3 class="section-title">Retiros</h3><div class="transactions-list">';
        withdrawals.forEach(function (w) {
            var statusLabel = w.status === 'completed' ? '<span class="status-badge" style="background:#10b98118;color:#10b981">' + appIcon('checkCircle') + ' Completado</span>' : (w.status === 'processing' ? '<span class="status-badge" style="background:#f59e0b18;color:#f59e0b">' + appIcon('clock') + ' En proceso</span>' : '<span class="status-badge" style="background:#ef444418;color:#ef4444">' + appIcon('xCircle') + ' Rechazado</span>');
            withdrawalsHTML += '<div class="transaction-item"><div class="transaction-icon">' + appIcon('banknote') + '</div><div class="transaction-info"><div style="font-weight:600">' + formatCurrency(w.amount) + ' → ' + (w.method || 'Cuenta bancaria') + '</div><span class="text-secondary" style="font-size:12px">' + new Date(w.createdAt).toLocaleDateString(getActiveSettings().locale) + '</span></div>' + statusLabel + '</div>';
        });
        withdrawalsHTML += '</div></div>';
    }

    var clientHTML = !isProvider ? '<div class="wallet-cards"><div class="wallet-card main"><div class="wallet-card-label">Total gastado en servicios</div><div class="wallet-balance">' + formatCurrency(stats.totalEarned) + '</div><div class="wallet-card-sub">' + stats.totalJobs + ' servicios completados</div></div><div class="wallet-cards-row"><div class="wallet-card small"><div class="wallet-card-label">En proceso</div><div class="wallet-value">' + formatCurrency(stats.pendingBalance) + '</div></div><div class="wallet-card small"><div class="wallet-card-label">Métodos de pago</div><div class="wallet-value" style="font-size:13px">' + paymentMethods.length + '</div></div></div></div><button class="btn-secondary full" onclick="navigate(\'payment-methods\')">Gestionar métodos de pago</button>' : '';

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">' + (isProvider ? 'Cartera y Ganancias' : 'Pagos y Cartera') + '</h2>' + providerHTML + clientHTML + '<div class="section"><h3 class="section-title">Movimientos</h3>' + txHTML + '</div>' + withdrawalsHTML + '</div>';
}

window.openWithdrawSheet = function () {
    var stats = store.getWalletStats();
    var paymentMethods = store.getPaymentMethods();
    if (stats.availableBalance <= 0) { showToast('No tienes saldo disponible para retirar.', 'warning'); return; }

    var methodOptions = '<option value="Cuenta bancaria">Cuenta bancaria</option>';
    paymentMethods.forEach(function (m) {
        methodOptions += '<option value="' + m.brand + ' •••• ' + (m.last4 || '····') + '">' + m.brand + ' •••• ' + (m.last4 || '····') + '</option>';
    });
    methodOptions += '<option value="PayPal">PayPal</option>';

    var overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';
    overlay.innerHTML = '<div class="uber-bottom-sheet" onclick="event.stopPropagation()"><div class="sheet-handle"></div><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;"><h2 style="font-size:20px; font-weight:800; display:flex; align-items:center; gap:8px;">' + appIcon('banknote') + ' Retirar ganancias</h2><button class="btn-icon" id="close-wd-sheet" aria-label="Cerrar">' + appIcon('x') + '</button></div><div class="wallet-card main" style="margin-bottom:16px"><div class="wallet-card-label">Disponible para retirar</div><div class="wallet-balance">' + formatCurrency(stats.availableBalance) + '</div></div><div class="input-group"><label>Monto</label><input type="number" id="wd-amount" placeholder="0" min="1" max="' + stats.availableBalance + '" style="font-size:20px;font-weight:700;"></div><div class="input-group"><label>Método de retiro</label><select id="wd-method">' + methodOptions + '</select></div><button class="btn-primary" id="wd-confirm" style="padding:16px; border-radius:16px;">Solicitar retiro</button></div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#close-wd-sheet').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });

    overlay.querySelector('#wd-confirm').addEventListener('click', async function () {
        var amount = parseFloat(document.getElementById('wd-amount').value);
        var method = document.getElementById('wd-method').value;
        if (!amount || amount <= 0) { showToast('Ingresa un monto válido.', 'error'); return; }
        try {
            await store.requestWithdrawal(amount, method);
            overlay.remove();
            showToast('Retiro de ' + formatCurrency(amount) + ' solicitado.', 'success');
            renderWallet();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
};

// ---- PAYMENT METHODS ----
function renderPaymentMethods() {
    var methods = store.getPaymentMethods();

    var listHTML = '';
    if (methods.length === 0) {
        listHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('creditCard') + '</span><p>Aún no tienes métodos de pago</p></div>';
    } else {
        listHTML = '<div class="payments-list">';
        methods.forEach(function (m) {
            listHTML += '<div class="payment-card"><div class="payment-brand">' + appIcon(m.brand === 'Efectivo' ? 'banknote' : 'creditCard') + '</div><div class="payment-info"><div style="font-weight:600">' + m.brand + '</div><span class="text-secondary" style="font-size:12px">' + (m.last4 ? '•••• ' + m.last4 : m.details || '') + '</span></div><button class="btn-text danger" onclick="removePaymentMethod(\'' + m.id + '\')">Eliminar</button></div>';
        });
        listHTML += '</div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Métodos de Pago</h2>' + listHTML + '<div class="section"><button class="btn-primary" onclick="openAddPaymentSheet()">' + appIcon('plus') + ' Agregar método de pago</button></div></div>';
}

window.openAddPaymentSheet = function () {
    var overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';
    overlay.innerHTML = '<div class="uber-bottom-sheet" onclick="event.stopPropagation()"><div class="sheet-handle"></div><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;"><h2 style="font-size:20px; font-weight:800;">Agregar método de pago</h2><button class="btn-icon" id="close-pm-sheet" aria-label="Cerrar">' + appIcon('x') + '</button></div><form id="pm-form"><div class="input-group"><label>Tipo</label><div class="role-selector" style="display:flex; gap:8px;"><button type="button" class="role-option active" data-brand="Efectivo" style="padding:12px; font-size:13px;">' + appIcon('banknote') + ' Efectivo</button><button type="button" class="role-option" data-brand="Tarjeta" style="padding:12px; font-size:13px;">' + appIcon('creditCard') + ' Tarjeta</button></div></div><div id="pm-card-fields"><div class="input-group"><label>Número de tarjeta</label><input type="text" id="pm-number" placeholder="4242 4242 4242 4242" maxlength="19"></div><div class="input-group"><label>Titular</label><input type="text" id="pm-holder" placeholder="Nombre en la tarjeta"></div><div class="input-group" style="display:flex; gap:10px;"><div style="flex:1"><label>Vencimiento</label><input type="text" id="pm-expiry" placeholder="MM/AA" maxlength="5"></div><div style="flex:1"><label>CVV</label><input type="password" id="pm-cvv" placeholder="123" maxlength="4"></div></div></div><button type="submit" class="btn-primary">Guardar</button></form></div>';
    document.body.appendChild(overlay);

    var selectedBrand = 'Efectivo';
    overlay.querySelectorAll('.role-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
            overlay.querySelectorAll('.role-option').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            selectedBrand = btn.getAttribute('data-brand');
            document.getElementById('pm-card-fields').style.display = selectedBrand === 'Tarjeta' ? '' : 'none';
        });
    });

    document.getElementById('close-pm-sheet').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });

    document.getElementById('pm-form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (selectedBrand === 'Tarjeta') {
            var num = document.getElementById('pm-number').value.replace(/[^0-9]/g, '');
            if (num.length < 13) { showToast('Número de tarjeta inválido.', 'error'); return; }
            store.addPaymentMethod({
                brand: 'Tarjeta',
                last4: num.slice(-4),
                holder: document.getElementById('pm-holder').value,
                expiry: document.getElementById('pm-expiry').value,
                details: 'Vence ' + document.getElementById('pm-expiry').value
            });
        } else {
            store.addPaymentMethod({ brand: 'Efectivo', last4: '', details: 'Pago en efectivo al finalizar' });
        }
        overlay.remove();
        renderPaymentMethods();
    });
};

window.removePaymentMethod = function (id) {
    showConfirm('Eliminar método de pago', '¿Seguro que quieres eliminar este método?', 'Eliminar', function () {
        store.removePaymentMethod(id);
        showToast('Método de pago eliminado.', 'info');
        renderPaymentMethods();
    });
};

// ---- ADDRESS BOOK ----
function renderAddressBook() {
    var addresses = store.getAddressBook();

    var listHTML = '';
    if (addresses.length === 0) {
        listHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('pin') + '</span><p>Aún no has guardado direcciones</p></div>';
    } else {
        listHTML = '<div class="addresses-list">';
        addresses.forEach(function (a) {
            listHTML += '<div class="address-card"><div class="address-icon">' + appIcon('pin') + '</div><div class="address-info"><div style="font-weight:600">' + (a.label || 'Dirección') + '</div><span class="text-secondary" style="font-size:12px">' + a.address + '</span></div><div style="display:flex; flex-direction:column; gap:4px;"><button class="btn-text" onclick="navigate(\'edit-address\',{id:\'' + a.id + '\'})">Editar</button><button class="btn-text danger" onclick="removeAddress(\'' + a.id + '\')">Eliminar</button></div></div>';
        });
        listHTML += '</div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Libreta de Direcciones</h2>' + listHTML + '<div class="section"><button class="btn-primary" onclick="navigate(\'edit-address\')">' + appIcon('plus') + ' Agregar dirección</button></div></div>';
}

// ---- EDIT ADDRESS (add/edit) ----
function renderEditAddress() {
    var addr = null;
    if (_viewParams.id) {
        addr = store.getAddress(_viewParams.id);
        if (!addr) return navigate('address-book');
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'address-book\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">' + (addr ? 'Editar Dirección' : 'Nueva Dirección') + '</h2><form id="addr-form"><div class="input-group"><label>Etiqueta</label><input type="text" id="addr-label" placeholder="Casa, Trabajo, Oficina..." value="' + (addr?.label || '') + '"></div><div class="input-group"><label>Dirección</label><textarea id="addr-text" rows="2" placeholder="Calle, número, colonia, ciudad..." required>' + (addr?.address || '') + '</textarea></div><div class="input-group"><label>Notas (opcional)</label><input type="text" id="addr-notes" placeholder="Referencias, código de acceso..." value="' + (addr?.notes || '') + '"></div><button type="submit" class="btn-primary">Guardar Dirección</button></form></div>';

    document.getElementById('addr-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {
            label: document.getElementById('addr-label').value || 'Dirección',
            address: document.getElementById('addr-text').value,
            notes: document.getElementById('addr-notes').value || ''
        };
        if (addr) {
            store.updateAddress(addr.id, data);
            showToast('Dirección actualizada.', 'success');
        } else {
            store.addAddress(data);
            showToast('Dirección guardada.', 'success');
        }
        navigate('address-book');
    });
}

window.removeAddress = function (id) {
    showConfirm('Eliminar dirección', '¿Seguro que quieres eliminar esta dirección?', 'Eliminar', function () {
        store.removeAddress(id);
        showToast('Dirección eliminada.', 'info');
        renderAddressBook();
    });
};

// ---- FAVORITES ----
function renderFavorites() {
    var favIds = store.getFavorites();
    var favPros = MOCK_PROFESSIONALS.filter(function (p) { return favIds.includes(p.id); });

    var listHTML = '';
    if (favPros.length === 0) {
        listHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('star') + '</span><p>No tienes profesionales favoritos</p><p class="text-secondary" style="margin-top:4px;font-size:13px">Toca la estrella en un perfil para guardarlo aquí</p></div>';
    } else {
        listHTML = '<div class="providers-list">';
        favPros.forEach(function (p) {
            listHTML += '<div class="provider-card"><div class="provider-avatar initials-avatar" style="background:' + avatarGradient(p.id) + '">' + getInitials(p.name) + '</div><div class="provider-info"><h3>' + p.name + '</h3><div class="provider-meta"><span class="inline-meta">' + appIcon('starFill') + p.rating + '</span><span>•</span><span>' + p.totalJobs + ' trabajos</span><span>•</span><span class="inline-meta">' + appIcon('pin') + p.distance + ' km</span></div><div class="provider-rate">' + formatCurrency(p.ratePerHour) + '<small>/hr</small></div></div><div class="provider-actions"><button class="btn-icon fav-btn active" onclick="toggleFavorite(\'' + p.id + '\')" aria-label="Quitar de favoritos">' + appIcon('starFill') + '</button><button class="btn-primary small" onclick="navigate(\'provider-detail\', {id:\'' + p.id + '\'})">Ver</button></div></div>';
        });
        listHTML += '</div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Favoritos</h2>' + listHTML + '</div>';
}

window.toggleFavorite = function (proId) {
    var isFav = store.toggleFavorite(proId);
    showToast(isFav ? 'Agregado a favoritos' : 'Eliminado de favoritos', isFav ? 'success' : 'info');
    var current = store.get('currentView');
    if (current === 'favorites' || current === 'provider-detail' || current === 'select-provider') {
        renderView(current);
    }
};

// ---- COUPONS ----
function renderCoupons() {
    var coupons = store.getCoupons();

    var listHTML = '';
    if (coupons.length === 0) {
        listHTML = '<div class="empty-state"><span class="empty-icon">' + appIcon('ticket') + '</span><p>No tienes cupones todavía</p><p class="text-secondary" style="margin-top:4px;font-size:13px">Usa un código como KITU10, KITU25 o BIENVENIDO</p></div>';
    } else {
        listHTML = '<div class="coupons-list">';
        coupons.forEach(function (c) {
            var used = c.used ? '<span class="status-badge" style="background:#ef444418;color:#ef4444">Usado</span>' : '<span class="status-badge" style="background:#10b98118;color:#10b981">Activo</span>';
            listHTML += '<div class="coupon-card"><div class="coupon-left"><div class="coupon-value">' + (c.type === 'percent' ? c.discount + '%' : formatCurrency(c.discount)) + '</div><div class="coupon-desc">' + c.label + '</div></div><div class="coupon-right"><div class="coupon-code">' + c.code + '</div>' + used + '</div></div>';
        });
        listHTML += '</div>';
    }

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Cupones</h2>' + listHTML + '<div class="section"><button class="btn-primary" onclick="openAddCouponSheet()">' + appIcon('plus') + ' Agregar cupón</button></div></div>';
}

window.openAddCouponSheet = function () {
    var overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';
    overlay.innerHTML = '<div class="uber-bottom-sheet" onclick="event.stopPropagation()"><div class="sheet-handle"></div><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;"><h2 style="font-size:20px; font-weight:800; display:flex; align-items:center; gap:8px;">' + appIcon('ticket') + ' Agregar cupón</h2><button class="btn-icon" id="close-cpn-sheet" aria-label="Cerrar">' + appIcon('x') + '</button></div><div class="input-group"><label>Código de cupón</label><input type="text" id="cpn-code" placeholder="KITU10" style="text-transform:uppercase; font-size:18px; font-weight:700; letter-spacing:2px;"></div><p class="text-secondary" style="font-size:12px; margin-bottom:16px">Pruébalos: KITU10 (10%), KITU25 (25%), BIENVENIDO (50), AMIGO (15%)</p><button class="btn-primary" id="cpn-confirm" style="padding:16px; border-radius:16px;">Agregar cupón</button></div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#close-cpn-sheet').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });

    overlay.querySelector('#cpn-confirm').addEventListener('click', function () {
        var code = document.getElementById('cpn-code').value;
        try {
            store.redeemCoupon(code);
            overlay.remove();
            renderCoupons();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
};

// ---- REFERRALS ----
function renderReferrals() {
    var stats = store.getReferralStats();
    var code = stats.code;

    var shareText = '¡Te invito a Kitu! Úsalo para servicios profesionales a domicilio. Código: ' + code;

    viewContainer.innerHTML = '<div class="slide-in"><button class="btn-back" onclick="navigate(\'profile\')">' + appIcon('arrowLeft') + 'Volver</button><h2 class="page-title">Invita y Gana</h2>' +
        '<div class="referral-card"><div class="referral-icon">' + appIcon('gift') + '</div><p>Comparte tu código y cuando tu amigo haga su primer pedido, <b>ambos ganan 10% de descuento</b>.</p>' +
        '<div class="referral-code-box">' + code + '</div>' +
        '<div class="referral-actions"><button class="btn-primary" onclick="copyReferralCode()">' + appIcon('clipboard') + ' Copiar código</button>' +
        (navigator.share ? '<button class="btn-secondary" onclick="shareReferral()">' + appIcon('share') + ' Compartir</button>' : '') +
        '</div></div>' +
        '<div class="stats-grid" style="margin-top:16px"><div class="stat-card"><div class="stat-value">' + stats.total + '</div><div class="stat-label">Invitados</div></div><div class="stat-card"><div class="stat-value">' + stats.pending + '</div><div class="stat-label">Pendientes</div></div><div class="stat-card"><div class="stat-value">' + stats.rewarded + '</div><div class="stat-label">Recompensados</div></div></div>' +
        '<div class="section"><h3 class="section-title">Invitar por correo</h3><div class="input-group"><input type="email" id="ref-email" placeholder="correo@amigo.com"></div><button class="btn-secondary full" onclick="sendReferral()">Enviar invitación</button></div></div>';
}

window.copyReferralCode = function () {
    var code = store.getReferralCode();
    if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(function () {
            showToast('Código ' + code + ' copiado.', 'success');
        }).catch(function () {
            showToast('Código: ' + code, 'info');
        });
    } else {
        showToast('Código: ' + code, 'info');
    }
};

window.shareReferral = function () {
    var code = store.getReferralCode();
    var text = '¡Te invito a Kitu! Código de descuento: ' + code;
    if (navigator.share) {
        navigator.share({ title: 'Kitu', text: text }).catch(function () { });
    } else {
        showToast('Código: ' + code, 'info');
    }
};

window.sendReferral = function () {
    var email = document.getElementById('ref-email')?.value;
    if (!email || !email.includes('@')) { showToast('Ingresa un correo válido.', 'error'); return; }
    store.addReferral(email);
    document.getElementById('ref-email').value = '';
    renderReferrals();
};

// ============================================
// GLOBAL ACTIONS
// ============================================

async function toggleRole() {
    var current = store.get('role');
    var newRole = current === 'client' ? 'provider' : 'client';
    store.set('role', newRole);
    showToast('Cambiado a modo ' + (newRole === 'client' ? 'cliente' : 'profesional'), 'info');
    navigate('home');
}

async function toggleProfession(profId) {
    var user = store.get('user');
    var profs = (user?.professions || []).slice();
    var idx = profs.indexOf(profId);
    if (idx > -1) profs.splice(idx, 1); else profs.push(profId);
    try {
        await store.updateProfile({ professions: profs });
        var profile = user ? store.getProProfile(user.id) : null;
        if (idx === -1 && profile && profile.status === 'verified') {
            var added = proProfession(profId);
            if (added) showToast(added.title + ' agregada. Completa sus requisitos en Kitu Pro.', 'info');
        }
        renderView('home');
    } catch (err) {
        showToast('Error al actualizar profesión: ' + err.message, 'error');
    }
}

async function selectProvider(proId) {
    var pro = MOCK_PROFESSIONALS.find(function (p) { return p.id === proId; });
    var requests = store.get('requests');
    var lastRequest = requests[requests.length - 1];
    if (lastRequest && lastRequest.status === 'pending') {
        try {
            await store.updateRequest(lastRequest.id, {
                providerId: pro.id,
                providerName: pro.name,
                status: 'accepted',
                price: pro.ratePerHour
            });
            showToast(pro.name + ' aceptó tu solicitud. ¡Va en camino!', 'success');
            store.addNotification(pro.name + ' ha aceptado tu solicitud.', 'success');

            // Simulación estilo Uber: en modo Local o Supabase
            setTimeout(async function () {
                try {
                    await store.updateRequest(lastRequest.id, { status: 'in_progress' });
                    store.addNotification(pro.name + ' ha llegado y está trabajando.', 'info');
                    await store.addChatMessage(lastRequest.id, pro.id, 'Ya llegué. Voy a comenzar con el trabajo.');

                    var currentView = store.get('currentView');
                    if (currentView === 'requests' || currentView === 'request-detail') {
                        renderView(currentView);
                    }
                    renderShell();
                } catch (e) {
                    console.error('Error en simulación de progreso:', e);
                }
            }, 10000);
        } catch (err) {
            showToast('Error al seleccionar proveedor: ' + err.message, 'error');
        }
    }
    navigate('requests');
}

async function acceptRequest(reqId) {
    var user = store.get('user');
    try {
        await store.updateRequest(reqId, { providerId: user.id, providerName: user.name, status: 'accepted' });
        showToast('Solicitud aceptada.', 'success');
        store.addNotification('Has aceptado una nueva solicitud.', 'success');
        navigate('home');
    } catch (err) {
        showToast('Error al aceptar solicitud: ' + err.message, 'error');
    }
}

window.quoteRequest = function (reqId) {
    var req = store.getRequest(reqId);
    if (!req) return;
    var overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';
    overlay.innerHTML = '<div class="uber-bottom-sheet" onclick="event.stopPropagation()"><div class="sheet-handle"></div><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;"><h2 style="font-size:20px; font-weight:800; display:flex; align-items:center; gap:8px;">' + appIcon('banknote') + ' Enviar cotización</h2><button class="btn-icon" id="close-quote-sheet" aria-label="Cerrar">' + appIcon('x') + '</button></div><div class="detail-section" style="margin-bottom:12px"><p style="line-height:1.5">' + req.serviceTitle + '</p><p class="text-secondary" style="font-size:13px;margin-top:4px">' + req.description + '</p></div><div class="input-group"><label>Precio (' + getActiveSettings().currencySymbol + ')</label><input type="number" id="quote-price" placeholder="250" min="50" value="' + (req.quote || 250) + '"></div><div class="input-group"><label>Nota para el cliente (opcional)</label><textarea id="quote-note" rows="2" placeholder="Ej. Incluye materiales básicos">' + (req.quoteNote || '') + '</textarea></div><button class="btn-primary" id="quote-send">Enviar cotización</button></div>';
    document.body.appendChild(overlay);

    overlay.querySelector('#close-quote-sheet').addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.remove(); });

    overlay.querySelector('#quote-send').addEventListener('click', async function () {
        var price = parseFloat(document.getElementById('quote-price').value);
        if (!price || price < 1) { showToast('Ingresa un precio válido.', 'error'); return; }
        var note = document.getElementById('quote-note').value;
        var user = store.get('user');
        try {
            await store.updateRequest(reqId, {
                quote: price,
                quoteNote: note,
                quoteStatus: 'pending',
                providerId: user.id,
                providerName: user.name,
                price: price
            });
            overlay.remove();
            showToast('Cotización enviada. Esperando aprobación del cliente.', 'success');
            store.addNotification('Cotización enviada por ' + formatCurrency(price) + '.', 'info');
            navigate('home');
        } catch (err) {
            showToast('Error al enviar cotización: ' + err.message, 'error');
        }
    });
};

window.approveQuote = async function (reqId) {
    try {
        await store.updateRequest(reqId, { quoteStatus: 'approved', status: 'accepted' });
        showToast('Cotización aprobada. El profesional está en camino.', 'success');
        store.addNotification('Cotización aprobada. ¡En camino!', 'success');
        navigate('request-detail', { id: reqId });
    } catch (err) {
        showToast('Error al aprobar cotización: ' + err.message, 'error');
    }
};

window.declineQuote = async function (reqId) {
    try {
        await store.updateRequest(reqId, { quoteStatus: 'declined', providerId: null, providerName: null, quote: null, price: null });
        showToast('Cotización rechazada. Se seguirá buscando profesional.', 'info');
        store.addNotification('El cliente rechazó tu cotización.', 'info');
        navigate('request-detail', { id: reqId });
    } catch (err) {
        showToast('Error al rechazar cotización: ' + err.message, 'error');
    }
};

async function startWork(reqId) {
    try {
        await store.updateRequest(reqId, { status: 'in_progress' });
        showToast('Trabajo iniciado.', 'info');
        store.addNotification('Has iniciado el trabajo.', 'info');
        navigate('request-detail', { id: reqId });
    } catch (err) {
        showToast('Error al iniciar trabajo: ' + err.message, 'error');
    }
}

async function completeRequest(reqId) {
    var user = store.get('user');
    var req = store.getRequest(reqId);
    try {
        await store.updateRequest(reqId, { status: 'completed' });
        await store.updateProfile({
            totalJobs: (user.totalJobs || 0) + 1,
            earnings: (user.earnings || 0) + (req?.price || 250)
        });
        showToast('¡Trabajo completado!', 'success');
        store.addNotification('¡Trabajo completado!', 'success');
        navigate('requests');
    } catch (err) {
        showToast('Error al completar trabajo: ' + err.message, 'error');
    }
}

function confirmCancel(reqId) {
    showConfirm('Cancelar solicitud', '¿Estás seguro de que quieres cancelar esta solicitud? Esta acción no se puede deshacer.', 'Sí, cancelar', async function () {
        try {
            await store.updateRequest(reqId, { status: 'cancelled' });
            showToast('Solicitud cancelada.', 'warning');
            store.addNotification('Solicitud cancelada.', 'info');
            navigate('requests');
        } catch (err) {
            showToast('Error al cancelar solicitud: ' + err.message, 'error');
        }
    });
}

function confirmLogout() {
    showConfirm('Cerrar sesión', '¿Seguro que quieres cerrar sesión?', 'Cerrar sesión', async function () {
        try {
            await store.logout();
            proResetTransient();
            proUI.userId = null;
            navigate('login');
        } catch (err) {
            showToast('Error al cerrar sesión: ' + err.message, 'error');
        }
    });
}

async function sendMessage(requestId) {
    var input = document.getElementById('chat-input');
    var msg = input.value.trim();
    if (!msg) return;
    try {
        await store.addChatMessage(requestId, store.get('user')?.id, msg);
        input.value = '';
        renderChat();

        // En modo local o de prueba, simulamos respuesta rápida del pro si el remitente es el cliente
        if (CONFIG.DATABASE_MODE !== 'supabase') {
            setTimeout(async function () {
                var response = CHAT_RESPONSES[Math.floor(Math.random() * CHAT_RESPONSES.length)];
                await store.addChatMessage(requestId, 'provider', response);
                if (store.get('currentView') === 'chat') renderChat();
            }, 1200 + Math.random() * 2000);
        }
    } catch (err) {
        showToast('Error al enviar mensaje: ' + err.message, 'error');
    }
}

function readNotification(notifId) {
    store.markNotificationRead(notifId);
    renderNotifications();
    renderShell();
}

function markAllRead() {
    store.markAllNotificationsRead();
    showToast('Todas las notificaciones leídas.', 'info');
    renderNotifications();
    renderShell();
}

async function doLogout() {
    try {
        await store.logout();
        proResetTransient();
        proUI.userId = null;
        navigate('login');
    } catch (e) { }
}

// ============================================
// REMINDERS DE CITAS PROGRAMADAS (1h antes)
// ============================================

function checkScheduledReminders() {
    try {
        var pending = store.getPendingReminders();
        pending.forEach(function (r) {
            var when = new Date(r.scheduledAt).toLocaleString(getActiveSettings().locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
            store.addNotification('⏰ Tu cita de ' + r.serviceTitle + ' es en menos de 1 hora (' + when + ').', 'info');
            store.markReminded(r.id);
            if (store.get('currentView') === 'notifications') renderNotifications();
        });
    } catch (e) { }
}
setInterval(checkScheduledReminders, 60000);

// ============================================
// UTILITY
// ============================================

function timeAgo(dateString) {
    var diff = Date.now() - new Date(dateString).getTime();
    var mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Ahora';
    if (mins < 60) return mins + 'm';
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'h';
    return Math.floor(hrs / 24) + 'd';
}

// ============================================
// INIT
// ============================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', splashThenInit);
} else {
    splashThenInit();
}

// Reanudar la simulación de un viaje activo si se recargó la página
setTimeout(function () {
    try {
        var activeRide = store.getActiveRide ? store.getActiveRide() : null;
        if (activeRide && !_rideProgressTimer) scheduleRideProgression(activeRide);
    } catch (e) { }
}, 1400);

// ============================================
// ESTADO DE CONEXIÓN (online / offline)
// ============================================

function updateOnlineStatus(announce) {
    var banner = document.getElementById('offline-banner');
    var online = navigator.onLine !== false;
    if (banner) banner.hidden = online;
    if (announce) {
        showToast(online ? 'Conexión restablecida' : 'Sin conexión · Estás usando Kitu en modo offline', online ? 'success' : 'warning');
    }
}

window.addEventListener('online', function () { updateOnlineStatus(true); });
window.addEventListener('offline', function () { updateOnlineStatus(true); });
updateOnlineStatus(false);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').then(function (reg) {
            try { reg.update(); } catch (e) { }
        }).catch(function () { });
    });
}

