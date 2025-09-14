// Configuration de l'application musicale
const AppConfig = {
    // Proxies CORS alternatifs (en cas d'indisponibilité)
    corsProxies: [
        'https://cors-anywhere.herokuapp.com/',
        'https://api.allorigins.win/raw?url=',
        'https://corsproxy.io/?',
        'https://thingproxy.freeboard.io/fetch/'
    ],
    
    // URL de base de l'API Deezer
    deezerApiUrl: 'https://api.deezer.com',
    
    // Configuration des requêtes
    requestConfig: {
        timeout: 10000, // 10 secondes
        retries: 3
    },
    
    // Messages d'erreur
    errorMessages: {
        networkError: 'Erreur de connexion. Vérifiez votre connexion Internet.',
        apiError: 'Erreur de l\'API Deezer. Veuillez réessayer.',
        corsError: 'Erreur CORS. L\'application ne peut pas accéder à l\'API.',
        searchError: 'Erreur lors de la recherche. Veuillez réessayer.',
        loadError: 'Impossible de charger le contenu.'
    }
};

// Fonction utilitaire pour gérer les requêtes avec proxy CORS
async function fetchWithCORS(url, options = {}) {
    let lastError = null;
    
    for (let i = 0; i < AppConfig.corsProxies.length; i++) {
        try {
            const proxyUrl = AppConfig.corsProxies[i];
            const fullUrl = proxyUrl + encodeURIComponent(url);
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), AppConfig.requestConfig.timeout);
            
            const response = await fetch(fullUrl, {
                ...options,
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (response.ok) {
                return response;
            }
            
        } catch (error) {
            lastError = error;
            console.warn(`Proxy ${i + 1} échoué:`, error.message);
            continue;
        }
    }
    
    throw new Error(`Tous les proxies ont échoué. Dernière erreur: ${lastError?.message || 'Inconnue'}`);
}

// Fonction pour tester la connectivité
async function testConnectivity() {
    try {
        const response = await fetchWithCORS(AppConfig.deezerApiUrl + '/chart/0/albums?limit=1');
        return response.ok;
    } catch (error) {
        console.error('Test de connectivité échoué:', error);
        return false;
    }
}

// Export pour utilisation dans l'application principale
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AppConfig, fetchWithCORS, testConnectivity };
}
