// Application Musicale Deezer
class MusicApp {
    constructor() {
        this.currentTrack = null;
        this.currentTrackIndex = 0;
        this.playlist = [];
        this.favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        this.isPlaying = false;
        this.audio = new Audio();
        this.volume = 0.5;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadFeaturedContent();
        this.updateFavoritesDisplay();
        this.updatePlaylistDisplay();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.switchSection(e.currentTarget.dataset.section);
            });
        });

        // Recherche
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.performSearch();
        });

        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        // Onglets de recherche
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSearchTab(e.currentTarget.dataset.tab);
            });
        });

        // Contrôles du lecteur
        document.getElementById('playPauseBtn').addEventListener('click', () => {
            this.togglePlayPause();
        });

        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousTrack();
        });

        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextTrack();
        });

        // Barre de progression
        const progressBar = document.querySelector('.progress-bar');
        progressBar.addEventListener('click', (e) => {
            const rect = progressBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percentage = clickX / rect.width;
            this.seekTo(percentage);
        });

        // Contrôle du volume
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            this.setVolume(e.target.value / 100);
        });

        // Événements audio
        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audio.addEventListener('ended', () => {
            this.nextTrack();
        });

        this.audio.addEventListener('loadstart', () => {
            this.showLoading();
        });

        this.audio.addEventListener('canplay', () => {
            this.hideLoading();
        });
    }

    async loadFeaturedContent() {
        try {
            // Charger des albums populaires
            const albumsResponse = await fetchWithCORS(`${AppConfig.deezerApiUrl}/chart/0/albums?limit=6`);
            const albumsData = await albumsResponse.json();
            this.displayFeaturedAlbums(albumsData.data || []);

            // Charger des artistes populaires
            const artistsResponse = await fetchWithCORS(`${AppConfig.deezerApiUrl}/chart/0/artists?limit=6`);
            const artistsData = await artistsResponse.json();
            this.displayFeaturedArtists(artistsData.data || []);

        } catch (error) {
            console.error('Erreur lors du chargement du contenu:', error);
            this.showError(AppConfig.errorMessages.loadError);
            // Afficher du contenu de démonstration en cas d'erreur
            this.displayDemoContent();
        }
    }

    displayFeaturedAlbums(albums) {
        const container = document.getElementById('featuredAlbums');
        container.innerHTML = '';

        if (albums.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun album disponible</p>';
            return;
        }

        albums.forEach(album => {
            const albumCard = document.createElement('div');
            albumCard.className = 'album-card';
            albumCard.innerHTML = `
                <img src="${album.cover_medium || 'https://via.placeholder.com/200x200/667eea/ffffff?text=Album'}" alt="${album.title}">
                <h4>${album.title}</h4>
                <p>${album.artist.name}</p>
            `;
            albumCard.addEventListener('click', () => {
                this.viewAlbum(album.id);
            });
            container.appendChild(albumCard);
        });
    }

    displayFeaturedArtists(artists) {
        const container = document.getElementById('featuredArtists');
        container.innerHTML = '';

        if (artists.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun artiste disponible</p>';
            return;
        }

        artists.forEach(artist => {
            const artistCard = document.createElement('div');
            artistCard.className = 'artist-card';
            artistCard.innerHTML = `
                <img src="${artist.picture_medium || 'https://via.placeholder.com/200x200/764ba2/ffffff?text=Artiste'}" alt="${artist.name}">
                <h4>${artist.name}</h4>
                <p>${artist.nb_fan ? artist.nb_fan.toLocaleString() : '0'} fans</p>
            `;
            artistCard.addEventListener('click', () => {
                this.viewArtist(artist.id);
            });
            container.appendChild(artistCard);
        });
    }

    async performSearch() {
        const query = document.getElementById('searchInput').value.trim();
        if (!query) return;

        this.switchSection('search');
        this.showLoading();

        try {
            const [tracksResponse, artistsResponse, albumsResponse] = await Promise.all([
                fetchWithCORS(`${AppConfig.deezerApiUrl}/search?q=${encodeURIComponent(query)}&limit=20`),
                fetchWithCORS(`${AppConfig.deezerApiUrl}/search/artist?q=${encodeURIComponent(query)}&limit=10`),
                fetchWithCORS(`${AppConfig.deezerApiUrl}/search/album?q=${encodeURIComponent(query)}&limit=10`)
            ]);

            const tracksData = await tracksResponse.json();
            const artistsData = await artistsResponse.json();
            const albumsData = await albumsResponse.json();

            // Vérifier si les données existent
            const tracks = tracksData.data || [];
            const artists = artistsData.data || [];
            const albums = albumsData.data || [];

            this.displaySearchResults(tracks, artists, albums);

        } catch (error) {
            console.error('Erreur de recherche:', error);
            console.error('Détails de l\'erreur:', {
                message: error.message,
                stack: error.stack,
                query: query
            });
            this.showError(AppConfig.errorMessages.searchError);
            this.displaySearchResults([], [], []);
        } finally {
            this.hideLoading();
        }
    }

    displaySearchResults(tracks, artists, albums) {
        // Debug: Afficher les données reçues dans la console
        console.log('Données de recherche reçues:', {
            tracks: tracks?.length || 0,
            artists: artists?.length || 0,
            albums: albums?.length || 0
        });
        
        this.displayTracks(tracks, 'tracks');
        this.displayArtists(artists, 'artists');
        this.displayAlbums(albums, 'albums');
    }

    displayTracks(tracks, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (!tracks || tracks.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucune chanson trouvée</p>';
            return;
        }

        const trackList = document.createElement('div');
        trackList.className = 'track-list';

        tracks.forEach((track, index) => {
            if (!track || !track.id) return; // Ignorer les pistes invalides
            
            const trackItem = document.createElement('div');
            trackItem.className = 'track-item';
            trackItem.innerHTML = `
                <div class="track-number">${index + 1}</div>
                <div class="track-image">
                    <img src="${track.album ? track.album.cover_small : 'https://via.placeholder.com/50x50/667eea/ffffff?text=♪'}" alt="${track.title || 'Chanson inconnue'}">
                </div>
                <div class="track-info">
                    <div class="track-title">${track.title || 'Chanson inconnue'}</div>
                    <div class="track-artist">${track.artist ? track.artist.name : 'Artiste inconnu'}</div>
                </div>
                <div class="track-duration">${this.formatDuration(track.duration || 0)}</div>
                <div class="track-actions">
                    <button class="action-btn" onclick="musicApp.playTrack(${JSON.stringify(track).replace(/"/g, '&quot;')})">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="action-btn" onclick="musicApp.addToPlaylist(${JSON.stringify(track).replace(/"/g, '&quot;')})">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="action-btn" onclick="musicApp.toggleFavorite(${JSON.stringify(track).replace(/"/g, '&quot;')})">
                        <i class="fas fa-heart ${this.isFavorite(track.id) ? 'favorited' : ''}"></i>
                    </button>
                </div>
            `;
            trackList.appendChild(trackItem);
        });

        container.appendChild(trackList);
    }

    displayArtists(artists, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (!artists || artists.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun artiste trouvé</p>';
            return;
        }

        const artistsGrid = document.createElement('div');
        artistsGrid.className = 'artists-grid';

        artists.forEach(artist => {
            if (!artist || !artist.id) return; // Ignorer les artistes invalides
            
            const artistCard = document.createElement('div');
            artistCard.className = 'artist-card';
            artistCard.innerHTML = `
                <img src="${artist.picture_medium || 'https://via.placeholder.com/200x200/764ba2/ffffff?text=Artiste'}" alt="${artist.name || 'Artiste inconnu'}">
                <h4>${artist.name || 'Artiste inconnu'}</h4>
                <p>${artist.nb_fan ? artist.nb_fan.toLocaleString() : '0'} fans</p>
            `;
            artistCard.addEventListener('click', () => {
                this.viewArtist(artist.id);
            });
            artistsGrid.appendChild(artistCard);
        });

        container.appendChild(artistsGrid);
    }

    displayAlbums(albums, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (!albums || albums.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun album trouvé</p>';
            return;
        }

        const albumsGrid = document.createElement('div');
        albumsGrid.className = 'albums-grid';

        albums.forEach(album => {
            if (!album || !album.id) return; // Ignorer les albums invalides
            
            const albumCard = document.createElement('div');
            albumCard.className = 'album-card';
            albumCard.innerHTML = `
                <img src="${album.cover_medium || 'https://via.placeholder.com/200x200/667eea/ffffff?text=Album'}" alt="${album.title || 'Album inconnu'}">
                <h4>${album.title || 'Album inconnu'}</h4>
                <p>${album.artist ? album.artist.name : 'Artiste inconnu'}</p>
            `;
            albumCard.addEventListener('click', () => {
                this.viewAlbum(album.id);
            });
            albumsGrid.appendChild(albumCard);
        });

        container.appendChild(albumsGrid);
    }

    async viewArtist(artistId) {
        try {
            const response = await fetchWithCORS(`${AppConfig.deezerApiUrl}/artist/${artistId}/top?limit=20`);
            const data = await response.json();
            
            this.playlist = data.data || [];
            this.currentTrackIndex = 0;
            this.updatePlaylistDisplay();
            this.switchSection('playlist');
            
        } catch (error) {
            console.error('Erreur lors du chargement de l\'artiste:', error);
            this.showError('Impossible de charger les chansons de l\'artiste');
        }
    }

    async viewAlbum(albumId) {
        try {
            const response = await fetchWithCORS(`${AppConfig.deezerApiUrl}/album/${albumId}/tracks`);
            const data = await response.json();
            
            this.playlist = data.data || [];
            this.currentTrackIndex = 0;
            this.updatePlaylistDisplay();
            this.switchSection('playlist');
            
        } catch (error) {
            console.error('Erreur lors du chargement de l\'album:', error);
            this.showError('Impossible de charger les chansons de l\'album');
        }
    }

    playTrack(track) {
        this.currentTrack = track;
        this.audio.src = track.preview;
        this.audio.volume = this.volume;
        
        this.updatePlayerInfo();
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
        }).catch(error => {
            console.error('Erreur de lecture:', error);
            this.showError('Impossible de lire cette chanson');
        });
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
        } else {
            this.audio.play().then(() => {
                this.isPlaying = true;
            }).catch(error => {
                console.error('Erreur de lecture:', error);
                this.showError('Impossible de lire la chanson');
            });
        }
        this.updatePlayButton();
    }

    previousTrack() {
        if (this.playlist.length === 0) return;
        
        this.currentTrackIndex = (this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length;
        this.playTrack(this.playlist[this.currentTrackIndex]);
    }

    nextTrack() {
        if (this.playlist.length === 0) return;
        
        this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
        this.playTrack(this.playlist[this.currentTrackIndex]);
    }

    addToPlaylist(track) {
        if (!this.playlist.find(t => t.id === track.id)) {
            this.playlist.push(track);
            this.updatePlaylistDisplay();
            this.showNotification('Chanson ajoutée à la playlist');
        }
    }

    toggleFavorite(track) {
        const index = this.favorites.findIndex(t => t.id === track.id);
        
        if (index > -1) {
            this.favorites.splice(index, 1);
            this.showNotification('Retiré des favoris');
        } else {
            this.favorites.push(track);
            this.showNotification('Ajouté aux favoris');
        }
        
        localStorage.setItem('favorites', JSON.stringify(this.favorites));
        this.updateFavoritesDisplay();
    }

    isFavorite(trackId) {
        return this.favorites.some(t => t.id === trackId);
    }

    updatePlayerInfo() {
        if (!this.currentTrack) return;
        
        document.getElementById('trackImage').src = this.currentTrack.album.cover_small;
        document.getElementById('trackTitle').textContent = this.currentTrack.title;
        document.getElementById('trackArtist').textContent = this.currentTrack.artist.name;
    }

    updatePlayButton() {
        const playBtn = document.getElementById('playPauseBtn');
        const icon = playBtn.querySelector('i');
        
        if (this.isPlaying) {
            icon.className = 'fas fa-pause';
        } else {
            icon.className = 'fas fa-play';
        }
    }

    updateProgress() {
        if (this.audio.duration) {
            const progress = (this.audio.currentTime / this.audio.duration) * 100;
            document.getElementById('progress').style.width = `${progress}%`;
            
            document.getElementById('currentTime').textContent = this.formatTime(this.audio.currentTime);
            document.getElementById('duration').textContent = this.formatTime(this.audio.duration);
        }
    }

    seekTo(percentage) {
        if (this.audio.duration) {
            this.audio.currentTime = this.audio.duration * percentage;
        }
    }

    setVolume(volume) {
        this.volume = volume;
        this.audio.volume = volume;
    }

    updatePlaylistDisplay() {
        const container = document.getElementById('playlistContent');
        
        if (this.playlist.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucune chanson dans votre playlist</p>';
            return;
        }

        this.displayTracks(this.playlist, 'playlistContent');
    }

    updateFavoritesDisplay() {
        const container = document.getElementById('favoritesContent');
        
        if (this.favorites.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun favori pour le moment</p>';
            return;
        }

        this.displayTracks(this.favorites, 'favoritesContent');
    }

    switchSection(sectionName) {
        // Mettre à jour la navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Afficher la section
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionName).classList.add('active');
    }

    switchSearchTab(tabName) {
        // Mettre à jour les onglets
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Afficher le contenu
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    formatDuration(seconds) {
        return this.formatTime(seconds);
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    showLoading() {
        // Créer un indicateur de chargement visuel
        const loading = document.createElement('div');
        loading.id = 'loadingIndicator';
        loading.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 2rem;
            border-radius: 10px;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
        `;
        loading.innerHTML = `
            <div class="spinner"></div>
            <span>Chargement...</span>
        `;
        document.body.appendChild(loading);
    }

    hideLoading() {
        const loading = document.getElementById('loadingIndicator');
        if (loading) {
            loading.remove();
        }
    }

    showError(message) {
        // Créer une notification d'erreur temporaire
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff6b6b;
            color: white;
            padding: 1rem 2rem;
            border-radius: 5px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
        `;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    showNotification(message) {
        // Créer une notification temporaire
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #667eea;
            color: white;
            padding: 1rem 2rem;
            border-radius: 5px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    displayDemoContent() {
        // Contenu de démonstration en cas d'erreur API
        const demoAlbums = [
            {
                id: 1,
                title: "Album de démonstration",
                artist: { name: "Artiste Demo" },
                cover_medium: "https://via.placeholder.com/200x200/667eea/ffffff?text=Demo"
            }
        ];
        
        const demoArtists = [
            {
                id: 1,
                name: "Artiste de démonstration",
                nb_fan: 1000,
                picture_medium: "https://via.placeholder.com/200x200/764ba2/ffffff?text=Demo"
            }
        ];
        
        this.displayFeaturedAlbums(demoAlbums);
        this.displayFeaturedArtists(demoArtists);
    }
}

// Initialiser l'application
const musicApp = new MusicApp();

// Ajouter des styles pour les animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .favorited {
        color: #ff6b6b !important;
    }
`;
document.head.appendChild(style);
