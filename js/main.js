const map = L.map('map').setView([46.603354, 1.888334], 6);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

const iconAgence = L.icon({
    iconUrl: 'images/logo_NGE_cmjn.svg',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
});

const iconWater = L.icon({
    iconUrl: 'images/logo_cycle.svg',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
});

const iconRevema = L.icon({
    iconUrl: 'images/logo_revema.svg',
    iconSize: [80, 80],
    iconAnchor: [40, 40],
    popupAnchor: [0, -40]
});

const iconFerroviaire = L.icon({
    iconUrl: 'images/logo_ferroviaire.svg',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
});

const markersAgence = L.markerClusterGroup();
const markersWater = L.markerClusterGroup();
const markersRevema = L.markerClusterGroup();
const markersFerroviaire = L.markerClusterGroup();

// Cluster global pour regrouper tous les types ensemble
const globalCluster = L.markerClusterGroup();

// Groupes de marqueurs sans cluster
const markersAgenceNoCluster = L.layerGroup();
const markersWaterNoCluster = L.layerGroup();
const markersRevemaNoCluster = L.layerGroup();
const markersFerroviaireNoCluster = L.layerGroup();

// Variables pour suivre l'état de chaque couche
let layerStates = {
    agence: { active: true, clustered: true },
    water: { active: true, clustered: true },
    revema: { active: true, clustered: true },
    ferroviaire: { active: true, clustered: true }
};

// Variables pour stocker les données
let agenceData = null;
let waterData = null;
let revemaData = null;
let ferroviaireData = null;

// Variables pour les filtres de type d'ouvrage
let activeWaterFilters = {
    'RCU - Réseaux de chaleur urbains': true,
    'Canalisations': true,
    'Réservoir': true,
    'STEP - Station d\'\u00e9puration': true,
    'SDEP - Station de traitement d\'eau potable': true
};

// Fonction pour mettre à jour l'affichage des couches
function updateLayerDisplay() {
    // Retirer toutes les couches
    map.removeLayer(globalCluster);
    map.removeLayer(markersAgenceNoCluster);
    map.removeLayer(markersWaterNoCluster);
    map.removeLayer(markersRevemaNoCluster);
    map.removeLayer(markersFerroviaireNoCluster);
    
    // Vider le cluster global
    globalCluster.clearLayers();
    
    // Ajouter les couches actives au cluster global ou individuellement
    if (layerStates.agence.active) {
        if (layerStates.agence.clustered) {
            // Ajouter au cluster global
            markersAgenceNoCluster.eachLayer(layer => globalCluster.addLayer(layer));
        } else {
            // Ajouter individuellement
            map.addLayer(markersAgenceNoCluster);
        }
    }
    
    if (layerStates.water.active) {
        if (layerStates.water.clustered) {
            // Ajouter au cluster global
            markersWaterNoCluster.eachLayer(layer => globalCluster.addLayer(layer));
        } else {
            // Ajouter individuellement
            map.addLayer(markersWaterNoCluster);
        }
    }
    
    if (layerStates.revema.active) {
        if (layerStates.revema.clustered) {
            // Ajouter au cluster global
            markersRevemaNoCluster.eachLayer(layer => globalCluster.addLayer(layer));
        } else {
            // Ajouter individuellement
            map.addLayer(markersRevemaNoCluster);
        }
    }
    
    if (layerStates.ferroviaire.active) {
        if (layerStates.ferroviaire.clustered) {
            // Ajouter au cluster global
            markersFerroviaireNoCluster.eachLayer(layer => globalCluster.addLayer(layer));
        } else {
            // Ajouter individuellement
            map.addLayer(markersFerroviaireNoCluster);
        }
    }
    
    // Ajouter le cluster global s'il contient des marqueurs
    if (globalCluster.getLayers().length > 0) {
        map.addLayer(globalCluster);
    }
}
// Fonction pour créer les marqueurs agences
function createAgenceMarkers(data) {
    markersAgenceNoCluster.clearLayers();
    
    L.geoJSON(data, {
        pointToLayer: (feature, latlng) => {
            return L.marker(latlng, { icon: iconAgence });
        },
        onEachFeature: (feature, layer) => {
            if (feature.properties) {
                const props = feature.properties;
                const popupContent = `
                    <div class="popup-title">
                        ${props.Ville || 'Agence'}
                    </div>
                `;
                layer.bindPopup(popupContent);
            }
            markersAgenceNoCluster.addLayer(layer);
        }
    });
}

fetch('données/agence_V1.geojson')
    .then(response => response.json())
    .then(data => {
        agenceData = data;
        createAgenceMarkers(data);
        updateLayerDisplay();
    });

// Fonction pour créer les marqueurs cycle de l'eau
function createWaterMarkers(data) {
    markersWaterNoCluster.clearLayers();
    
    L.geoJSON(data, {
        filter: (feature) => {
            const typeOuvrage = feature.properties.Type_ouvrage;
            return activeWaterFilters[typeOuvrage] || false;
        },
        pointToLayer: (feature, latlng) => {
            return L.marker(latlng, { icon: iconWater });
        },
        onEachFeature: (feature, layer) => {
            if (feature.properties && feature.properties.Type_ouvrage) {
                const props = feature.properties;
                const popupContent = `
                    <div class="popup-title">
                        ${props.communes_nom || 'Ouvrage'}
                    </div>
                    <div class="popup-info">
                        <span class="popup-label">Projet:</span>
                        <span>${props.nom_projet || 'Non renseigné'}</span>
                    </div>
                    <div class="popup-info">
                        <span class="popup-label">Type:</span>
                        <span>${props.Type_ouvrage}</span>
                    </div>
                `;
                layer.bindPopup(popupContent);
            }
            markersWaterNoCluster.addLayer(layer);
        }
    });
}

fetch('données/cycle_eau_V1.geojson')
    .then(response => response.json())
    .then(data => {
        waterData = data;
        createWaterMarkers(data);
        updateLayerDisplay();
    });

// Gestion des boutons à bascule pour le clustering
document.getElementById('toggle-agences').addEventListener('change', function() {
    layerStates.agence.clustered = this.checked;
    updateLayerDisplay();
});

document.getElementById('toggle-water').addEventListener('change', function() {
    layerStates.water.clustered = this.checked;
    updateLayerDisplay();
});

document.getElementById('toggle-revema').addEventListener('change', function() {
    layerStates.revema.clustered = this.checked;
    updateLayerDisplay();
});

document.getElementById('toggle-ferroviaire').addEventListener('change', function() {
    layerStates.ferroviaire.clustered = this.checked;
    updateLayerDisplay();
});

// Gestion des filtres avec animations
document.getElementById('logoAgences').addEventListener('click', function() {
    const isActive = this.getAttribute('data-active') === 'true';
    const img = this.querySelector('img');
    
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
        this.style.transform = 'scale(1)';
    }, 150);
    
    if (isActive) {
        layerStates.agence.active = false;
        img.src = 'images/logo_NGE_gris.svg';
        this.setAttribute('data-active', 'false');
        this.style.opacity = '0.6';
    } else {
        layerStates.agence.active = true;
        img.src = 'images/logo_NGE_cmjn.svg';
        this.setAttribute('data-active', 'true');
        this.style.opacity = '1';
    }
    updateLayerDisplay();
});

document.getElementById('logoWater').addEventListener('click', function() {
    const isActive = this.getAttribute('data-active') === 'true';
    const img = this.querySelector('img');
    
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
        this.style.transform = 'scale(1)';
    }, 150);
    
    if (isActive) {
        layerStates.water.active = false;
        img.src = 'images/logo_cycle_gris.svg';
        this.setAttribute('data-active', 'false');
        this.style.opacity = '0.6';
    } else {
        layerStates.water.active = true;
        img.src = 'images/logo_cycle.svg';
        this.setAttribute('data-active', 'true');
        this.style.opacity = '1';
    }
    updateLayerDisplay();
});
// Fonction pour créer les marqueurs Revema
function createRevemaMarkers(data) {
    markersRevemaNoCluster.clearLayers();
    
    L.geoJSON(data, {
        pointToLayer: (feature, latlng) => {
            return L.marker(latlng, { icon: iconRevema });
        },
        onEachFeature: (feature, layer) => {
            if (feature.properties) {
                const props = feature.properties;
                const popupContent = `
                    <div class="popup-title">
                        ${props.communes_nom || 'Site Revema'}
                    </div>
                    <div class="popup-info">
                        <span class="popup-label">Projet:</span>
                        <span>${props.nom_projet || 'Non renseigné'}</span>
                    </div>
                    <div class="popup-info">
                        <span class="popup-label">Type:</span>
                        <span>${props.Type_ouvrage || 'Non renseigné'}</span>
                    </div>
                `;
                layer.bindPopup(popupContent);
            }
            markersRevemaNoCluster.addLayer(layer);
        }
    });
}

fetch('données/revema_V1.geojson')
    .then(response => response.json())
    .then(data => {
        revemaData = data;
        createRevemaMarkers(data);
        updateLayerDisplay();
    });

// Fonction pour créer les marqueurs Ferroviaire
function createFerroviaireMarkers(data) {
    markersFerroviaireNoCluster.clearLayers();
    
    L.geoJSON(data, {
        pointToLayer: (feature, latlng) => {
            return L.marker(latlng, { icon: iconFerroviaire });
        },
        onEachFeature: (feature, layer) => {
            if (feature.properties) {
                const props = feature.properties;
                const popupContent = `
                    <div class="popup-title">
                        ${props.communes_nom || props.Ville || 'Site Ferroviaire'}
                    </div>
                    <div class="popup-info">
                        <span class="popup-label">Projet:</span>
                        <span>${props.nom_projet || props.Nom || 'Non renseigné'}</span>
                    </div>
                `;
                layer.bindPopup(popupContent);
            }
            markersFerroviaireNoCluster.addLayer(layer);
        }
    });
}

fetch('données/ferroviaire_V1.geojson')
    .then(response => response.json())
    .then(data => {
        ferroviaireData = data;
        createFerroviaireMarkers(data);
        updateLayerDisplay();
    });

document.getElementById('logoRevema').addEventListener('click', function() {
    const isActive = this.getAttribute('data-active') === 'true';
    const img = this.querySelector('img');
    
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
        this.style.transform = 'scale(1)';
    }, 150);
    
    if (isActive) {
        layerStates.revema.active = false;
        img.src = 'images/logo_revema_gris.svg';
        this.setAttribute('data-active', 'false');
        this.style.opacity = '0.6';
    } else {
        layerStates.revema.active = true;
        img.src = 'images/logo_revema.svg';
        this.setAttribute('data-active', 'true');
        this.style.opacity = '1';
    }
    updateLayerDisplay();
});

document.getElementById('logoFerroviaire').addEventListener('click', function() {
    const isActive = this.getAttribute('data-active') === 'true';
    const img = this.querySelector('img');
    
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
        this.style.transform = 'scale(1)';
    }, 150);
    
    if (isActive) {
        layerStates.ferroviaire.active = false;
        img.src = 'images/logo_ferroviaire_gris.svg';
        this.setAttribute('data-active', 'false');
        this.style.opacity = '0.6';
    } else {
        layerStates.ferroviaire.active = true;
        img.src = 'images/logo_ferroviaire.svg';
        this.setAttribute('data-active', 'true');
        this.style.opacity = '1';
    }
    updateLayerDisplay();
});

// Mini carte avec système de basculement
let currentMinimapPosition = 'reunion'; // 'reunion' ou 'france'

const positions = {
    reunion: {
        coords: [-21.1151, 55.5364],
        zoom: 9,
        mainMapCoords: [-21.1151, 55.5364],
        mainMapZoom: 9
    },
    france: {
        coords: [46.603354, 1.888334],
        zoom: 5,
        mainMapCoords: [46.603354, 1.888334],
        mainMapZoom: 6
    }
};

const minimapReunion = L.map('minimap-container', {
    zoomControl: false,
    attributionControl: false,
    dragging: false,
    touchZoom: false,
    doubleClickZoom: false,
    scrollWheelZoom: false,
    boxZoom: false,
    keyboard: false
}).setView(positions.reunion.coords, positions.reunion.zoom);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(minimapReunion);

// Fonction pour basculer entre les positions
function switchMinimapPosition() {
    const currentPos = positions[currentMinimapPosition];
    
    // FlyTo sur la carte principale
    map.flyTo(currentPos.mainMapCoords, currentPos.mainMapZoom);
    
    // Nettoyer les layers avant de basculer
    minimapReunion.removeLayer(minimapClusters);
    
    // Basculer vers l'autre position
    currentMinimapPosition = currentMinimapPosition === 'reunion' ? 'france' : 'reunion';
    const newPos = positions[currentMinimapPosition];
    
    // Mettre à jour la minimap
    minimapReunion.setView(newPos.coords, newPos.zoom);
    
    // Recharger les marqueurs pour la nouvelle position
    loadMinimapMarkers();
}

// Ajouter l'événement de clic
minimapReunion.on('click', switchMinimapPosition);

// Ajouter l'événement de clic sur l'overlay HTML
document.getElementById('minimap-overlay').addEventListener('click', switchMinimapPosition);

// Groupe de marqueurs pour la minimap
let minimapMarkers = L.layerGroup().addTo(minimapReunion);
let minimapClusters = L.markerClusterGroup({
    maxClusterRadius: 50,
    zoomToBoundsOnClick: false,
    showCoverageOnHover: false
});

// Fonction pour charger les marqueurs selon la position actuelle
const loadMinimapMarkers = () => {
    minimapMarkers.clearLayers();
    minimapClusters.clearLayers();
    
    const isReunion = currentMinimapPosition === 'reunion';
    
    // Marqueurs Agences (seulement les agences dans la minimap)
    fetch('données/agence_V1.geojson')
        .then(response => response.json())
        .then(data => {
            L.geoJSON(data, {
                filter: (feature) => {
                    const coords = feature.geometry.coordinates;
                    if (isReunion) {
                        return coords[0] >= 55.2 && coords[0] <= 55.8 && coords[1] >= -21.4 && coords[1] <= -20.8;
                    } else {
                        return coords[0] >= -5 && coords[0] <= 10 && coords[1] >= 41 && coords[1] <= 52;
                    }
                },
                pointToLayer: (feature, latlng) => {
                    return L.marker(latlng, { 
                        icon: iconAgence,
                        interactive: false
                    });
                },
                onEachFeature: (feature, layer) => {
                    if (isReunion) {
                        minimapMarkers.addLayer(layer);
                    } else {
                        layer.options.interactive = false;
                        minimapClusters.addLayer(layer);
                    }
                }
            });
            
            if (!isReunion) {
                minimapReunion.addLayer(minimapClusters);
            }
        });
};

// Charger les marqueurs initiaux (Réunion avec tous les marqueurs)
loadMinimapMarkers();

// Gestion des sous-filtres pour le cycle de l'eau
document.getElementById('filter-rcu').addEventListener('change', function() {
    activeWaterFilters['RCU - Réseaux de chaleur urbains'] = this.checked;
    updateWaterMarkers();
});

document.getElementById('filter-canalisations').addEventListener('change', function() {
    activeWaterFilters['Canalisations'] = this.checked;
    updateWaterMarkers();
});

document.getElementById('filter-reservoir').addEventListener('change', function() {
    activeWaterFilters['Réservoir'] = this.checked;
    updateWaterMarkers();
});

document.getElementById('filter-step').addEventListener('change', function() {
    activeWaterFilters['STEP - Station d\'\u00e9puration'] = this.checked;
    updateWaterMarkers();
});

document.getElementById('filter-sdep').addEventListener('change', function() {
    activeWaterFilters['SDEP - Station de traitement d\'eau potable'] = this.checked;
    updateWaterMarkers();
});

// Fonction pour mettre à jour les marqueurs cycle de l'eau
function updateWaterMarkers() {
    if (waterData) {
        createWaterMarkers(waterData);
        updateLayerDisplay();
    }
}

// Gestion de l'expansion/réduction des sous-filtres
document.getElementById('water-expand-arrow').addEventListener('click', function(e) {
    e.stopPropagation(); // Empêche le clic de se propager au filtre parent
    
    const subFilters = document.getElementById('water-sub-filters');
    const arrow = this;
    
    if (subFilters.classList.contains('collapsed')) {
        // Ouvrir
        subFilters.classList.remove('collapsed');
        arrow.classList.remove('collapsed');
        arrow.querySelector('span').innerHTML = '▼';
    } else {
        // Fermer
        subFilters.classList.add('collapsed');
        arrow.classList.add('collapsed');
        arrow.querySelector('span').innerHTML = '▶';
    }
});