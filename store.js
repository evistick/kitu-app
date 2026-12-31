// ============================================
// STORE.JS - Estado Global + Persistencia (Supabase & Local)
// ============================================
import { CONFIG, getActiveSettings } from './config.js';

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
        
        if (CONFIG.DATABASE_MODE === 'supabase') {
            this.initSupabase();
        }
    }

    async initSupabase() {
        try {
            // Importar dinámicamente el SDK de Supabase desde un CDN compatible con ES Modules
            const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
            this.supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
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
        if (CONFIG.DATABASE_MODE !== 'supabase' || !this._state.user || this._state.user.isDemo) return;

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
        if (CONFIG.DATABASE_MODE === 'supabase') {
            const { data, error } = await this.supabase.auth.signUp({
                email: userData.email,
                password: userData.password,
                options: {
                    data: {
                        name: userData.name,
                        phone: userData.phone,
                        role: userData.role,
                        address: userData.address,
                        country_code: CONFIG.ACTIVE_REGION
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase' && !this._state.user?.isDemo) {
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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

        if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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
            if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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
        if (CONFIG.DATABASE_MODE === 'supabase' && !user.isDemo) {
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
        if (CONFIG.DATABASE_MODE !== 'supabase' || !this.supabase) return null;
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
        if (CONFIG.DATABASE_MODE === 'supabase') {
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

export const store = new Store();
store.CONFIG = CONFIG;
store.getActiveSettings = getActiveSettings;
if (typeof window !== 'undefined') {
    window.store = store;
}

// Helper de formato seguro (evita dependencia circular con app.js)
function formatCurrencySafe(amount) {
    try {
        const settings = getActiveSettings();
        if (settings && typeof settings.translations.currency_format === 'function') {
            return settings.translations.currency_format(amount);
        }
    } catch (e) { }
    return '$' + (Number(amount) || 0);
}
