// App Data and State Management
const allTracks = [
  {
    id: 0,
    title: "Kuntry Boy",
    artist: "Anno Domini Beats",
    album: "Country Hip-Hop Vol. 1",
    url: "https://res.cloudinary.com/dgmxacq04/video/upload/v1781541379/Kuntry_Boy_-_Anno_Domini_Beats_f4tyd7.mp3",
    cover: "assets/kuntry_boy.png",
    duration: "3:18",
    color: "#165c32" // Spotify green hue glow
  },
  {
    id: 1,
    title: "Gone Away",
    artist: "Blue Beat Review",
    album: "Alternative Sessions",
    url: "https://res.cloudinary.com/dgmxacq04/video/upload/v1781541380/Gone_Away_-_Blue_Beat_Review_xzgbic.mp3",
    cover: "assets/gone_away.png",
    duration: "3:13",
    color: "#183060" // Dark blue glow
  },
  {
    id: 2,
    title: "Wildfire",
    artist: "Jessie Villa",
    album: "Wildfire Acoustic EP",
    url: "https://res.cloudinary.com/dgmxacq04/video/upload/v1781541390/Wildfire_-_Jessie_Villa_tufnk4.mp3",
    cover: "assets/wildfire.png",
    duration: "3:10",
    color: "#85350e" // Dark orange/red glow
  }
];

let playlistTracks = [...allTracks]; // The currently loaded list (either all or filtered by likes/search)
let activePlaylistContext = 'all'; // 'all' or 'liked'
let currentTrackIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false; // loops list or active track
let volumeValue = 70;
let isMuted = false;

// Audio Instance
const audio = new Audio();
audio.volume = volumeValue / 100;

// Liked Songs State
let likedTrackIds = JSON.parse(localStorage.getItem('likedTracks')) || [0, 2]; // Default likes for demonstration

// DOM Elements Selection
const elGreeting = document.getElementById('greeting-text');
const elTracksTbody = document.getElementById('tracks-tbody');
const elQuickGrid = document.getElementById('quick-grid');
const elFeaturedGrid = document.getElementById('featured-grid');

// Player bar elements
const elPlayerTitle = document.getElementById('player-title');
const elPlayerArtist = document.getElementById('player-artist');
const elPlayerArt = document.getElementById('player-art');
const elPlayerLikeBtn = document.getElementById('player-like-btn');
const elMiniVisualizer = document.getElementById('mini-visualizer');

// Player control buttons
const elBtnPlayPause = document.getElementById('btn-play-pause');
const elBtnPrev = document.getElementById('btn-prev');
const elBtnNext = document.getElementById('btn-next');
const elBtnShuffle = document.getElementById('btn-shuffle');
const elBtnRepeat = document.getElementById('btn-repeat');

// Timeline Elements
const elTimeCurrent = document.getElementById('time-current');
const elTimeDuration = document.getElementById('time-duration');
const elProgressSlider = document.getElementById('progress-slider');
const elProgressFill = document.getElementById('progress-fill');
const elProgressThumb = document.getElementById('progress-thumb');

// Volume Elements
const elVolumeSlider = document.getElementById('volume-slider');
const elVolumeFill = document.getElementById('volume-fill');
const elVolumeThumb = document.getElementById('volume-thumb');
const elBtnVolumeMute = document.getElementById('btn-volume-mute');
const elVolumeHighIcon = document.querySelector('.volume-high');
const elVolumeMuteIcon = document.querySelector('.volume-mute');

// Interactive view components
const elAmbientGlow = document.getElementById('ambient-glow');
const elSearchInput = document.getElementById('search-input');
const elClearSearch = document.getElementById('clear-search');
const elHeroBanner = document.getElementById('hero-banner');
const elPlaylistTitle = document.getElementById('playlist-title-display');
const elPlaylistDesc = document.getElementById('playlist-description-display');
const elHeroCountText = document.getElementById('hero-count-text');
const elHeroDurationText = document.getElementById('hero-duration-text');
const elLikedCountText = document.getElementById('liked-count-text');

// Navigation
const elNavHome = document.getElementById('nav-home');
const elNavSearch = document.getElementById('nav-search-btn');
const elNavLibrary = document.getElementById('nav-library');
const elPlaylistLiked = document.getElementById('playlist-liked');
const elCreatePlaylistBtn = document.getElementById('create-playlist-btn');
const elPlaylistsList = document.getElementById('playlists-list');

// Fullscreen Visualizer Overlay
const elVisualizerOverlay = document.getElementById('visualizer-overlay');
const elVisArt = document.getElementById('vis-art');
const elVisTitle = document.getElementById('vis-title');
const elVisArtist = document.getElementById('vis-artist');
const elBtnVisToggle = document.getElementById('btn-visualizer-toggle');
const elBtnCloseVis = document.getElementById('close-visualizer');

// Init
window.addEventListener('DOMContentLoaded', () => {
  setGreeting();
  loadTrack(currentTrackIndex);
  renderAllViews();
  updateLikesCounters();
  setupSliders();
});

// Dynamic Greeting based on Local Time
function setGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    elGreeting.textContent = "Good Morning";
  } else if (hour < 18) {
    elGreeting.textContent = "Good Afternoon";
  } else {
    elGreeting.textContent = "Good Evening";
  }
}

// Setup custom dual sliders behavior (overlayed inputs)
function setupSliders() {
  // Volume Slider Setup
  elVolumeSlider.value = volumeValue;
  updateVolumeUI(volumeValue);
  
  elVolumeSlider.addEventListener('input', (e) => {
    volumeValue = parseInt(e.target.value);
    audio.volume = volumeValue / 100;
    if (volumeValue > 0) {
      isMuted = false;
    }
    updateVolumeUI(volumeValue);
  });

  // Progress Seek Slider Setup
  elProgressSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (audio.duration) {
      const seekTime = (val / 100) * audio.duration;
      audio.currentTime = seekTime;
    }
    updateProgressBarUI(val);
  });
}

function updateVolumeUI(percentage) {
  elVolumeFill.style.width = percentage + '%';
  elVolumeThumb.style.left = percentage + '%';
  
  if (percentage === 0 || isMuted) {
    elVolumeHighIcon.style.display = 'none';
    elVolumeMuteIcon.style.display = 'block';
  } else {
    elVolumeHighIcon.style.display = 'block';
    elVolumeMuteIcon.style.display = 'none';
  }
}

function updateProgressBarUI(percentage) {
  elProgressFill.style.width = percentage + '%';
  elProgressThumb.style.left = percentage + '%';
}

// Track Loading Logic
function loadTrack(index) {
  if (playlistTracks.length === 0) return;
  
  currentTrackIndex = index;
  const track = playlistTracks[currentTrackIndex];
  
  audio.src = track.url;
  audio.load();
  
  // Update UI Elements
  elPlayerTitle.textContent = track.title;
  elPlayerArtist.textContent = track.artist;
  elPlayerArt.src = track.cover;
  
  // Fullscreen Visualizer
  elVisArt.src = track.cover;
  elVisTitle.textContent = track.title;
  elVisArtist.textContent = track.artist;
  
  // Heart Toggle on bottom bar
  const isLiked = likedTrackIds.includes(track.id);
  if (isLiked) {
    elPlayerLikeBtn.classList.add('liked');
  } else {
    elPlayerLikeBtn.classList.remove('liked');
  }

  // Set ambient color matching track
  updateAmbientGlow(track.color);
  
  // Update table row highlighting
  updateActiveSongHighlight();
}

function updateAmbientGlow(color) {
  elAmbientGlow.style.background = `radial-gradient(circle at 10% 10%, ${color} 0%, rgba(9, 9, 11, 0) 70%)`;
}

// Play / Pause controls
function togglePlay() {
  if (playlistTracks.length === 0) return;
  
  if (isPlaying) {
    pauseTrack();
  } else {
    playTrack();
  }
}

function playTrack() {
  audio.play()
    .then(() => {
      isPlaying = true;
      elBtnPlayPause.querySelector('.play-icon').style.display = 'none';
      elBtnPlayPause.querySelector('.pause-icon').style.display = 'block';
      elBtnPlayPause.title = "Pause";
      
      // Update quick list or table play states
      elMiniVisualizer.classList.add('playing');
      elVisualizerOverlay.classList.add('playing');
      updatePlayIcons(true);
    })
    .catch(err => {
      console.warn("Autoplay/Play blocked or failed:", err);
    });
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  elBtnPlayPause.querySelector('.play-icon').style.display = 'block';
  elBtnPlayPause.querySelector('.pause-icon').style.display = 'none';
  elBtnPlayPause.title = "Play";
  
  elMiniVisualizer.classList.remove('playing');
  elVisualizerOverlay.classList.remove('playing');
  updatePlayIcons(false);
}

// Change dynamic play icons in tables
function updatePlayIcons(isNowPlaying) {
  document.querySelectorAll('.song-row').forEach((row, i) => {
    const playBtn = row.querySelector('.song-play-row-btn');
    if (!playBtn) return;
    
    const index = parseInt(row.dataset.index);
    if (index === currentTrackIndex && isNowPlaying) {
      playBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
    } else {
      playBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    }
  });
}

// Play previous track
function prevTrack() {
  let index = currentTrackIndex - 1;
  if (index < 0) {
    index = playlistTracks.length - 1;
  }
  loadTrack(index);
  if (isPlaying) playTrack();
}

// Play next track
function nextTrack() {
  if (isShuffle) {
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * playlistTracks.length);
    } while (randomIndex === currentTrackIndex && playlistTracks.length > 1);
    
    loadTrack(randomIndex);
  } else {
    let index = currentTrackIndex + 1;
    if (index >= playlistTracks.length) {
      index = 0;
    }
    loadTrack(index);
  }
  if (isPlaying) playTrack();
}

// Render components
function renderAllViews() {
  renderTracksTable();
  renderQuickGrid();
  renderFeaturedGrid();
  updateHeroSection();
}

// Hero banner meta data updater
function updateHeroSection() {
  if (activePlaylistContext === 'liked') {
    elPlaylistTitle.textContent = "Liked Songs";
    elPlaylistDesc.textContent = "Your absolute favorites. Always saved and curated by you.";
    
    // Count tracks
    const count = playlistTracks.length;
    elHeroCountText.textContent = `${count} ${count === 1 ? 'song' : 'songs'},`;
    
    // Calculate total duration (approximate helper)
    let totalSec = count * 192; // Avg ~3m12s
    let min = Math.floor(totalSec / 60);
    elHeroDurationText.textContent = `about ${min} min`;
  } else {
    elPlaylistTitle.textContent = "All Songs";
    elPlaylistDesc.textContent = "Browse all standard tracks in your collection.";
    
    const count = allTracks.length;
    elHeroCountText.textContent = `${count} ${count === 1 ? 'song' : 'songs'},`;
    elHeroDurationText.textContent = `about 9 min`;
  }
}

// Render tracks list in tables
function renderTracksTable() {
  elTracksTbody.innerHTML = '';
  
  if (playlistTracks.length === 0) {
    elTracksTbody.innerHTML = `
      <tr>
        <td colspan="6" class="no-songs-message">
          <p>No tracks matching criteria or liked yet.</p>
        </td>
      </tr>
    `;
    return;
  }

  playlistTracks.forEach((track, index) => {
    const isLiked = likedTrackIds.includes(track.id);
    const dateAdded = "Jun 15, 2026";
    const isActive = index === currentTrackIndex;
    
    const tr = document.createElement('tr');
    tr.className = `song-row ${isActive ? 'active-song-row' : ''}`;
    tr.dataset.index = index;
    tr.dataset.id = track.id;
    
    tr.innerHTML = `
      <td class="col-num song-number-cell">
        <span class="song-number-text">${index + 1}</span>
        <button class="song-play-row-btn" title="Play">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </td>
      <td class="col-title">
        <div class="song-meta-cell">
          <img src="${track.cover}" class="song-art-micro" alt="art">
          <div class="song-title-artist-flex">
            <span class="song-title-name">${track.title}</span>
            <span class="song-artist-name">${track.artist}</span>
          </div>
        </div>
      </td>
      <td class="col-album">${track.album}</td>
      <td class="col-date">${dateAdded}</td>
      <td class="col-heart">
        <button class="row-heart-btn ${isLiked ? 'liked' : ''}" title="${isLiked ? 'Remove from Library' : 'Save to Liked Songs'}">
          <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </td>
      <td class="col-duration">
        <span class="row-duration-text">${track.duration}</span>
      </td>
    `;
    
    // Play on row double click
    tr.addEventListener('dblclick', () => {
      loadTrack(index);
      playTrack();
    });
    
    // Play row play button click
    tr.querySelector('.song-play-row-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (isActive) {
        togglePlay();
      } else {
        loadTrack(index);
        playTrack();
      }
    });

    // Heart click
    tr.querySelector('.row-heart-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLikeTrack(track.id);
    });

    elTracksTbody.appendChild(tr);
  });

  updatePlayIcons(isPlaying);
}

// Highlight currently playing song row
function updateActiveSongHighlight() {
  document.querySelectorAll('.song-row').forEach((row, idx) => {
    if (idx === currentTrackIndex) {
      row.classList.add('active-song-row');
    } else {
      row.classList.remove('active-song-row');
    }
  });
}

// Render Quick Grid Items
function renderQuickGrid() {
  elQuickGrid.innerHTML = '';
  // Show all standard 3 tracks as quick cards
  allTracks.forEach((track) => {
    const div = document.createElement('div');
    div.className = 'quick-card';
    div.innerHTML = `
      <img src="${track.cover}" class="quick-card-art" alt="cover">
      <span class="quick-card-title">${track.title}</span>
      <button class="quick-play-btn" title="Play">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
      </button>
    `;
    
    // Click play logic
    div.addEventListener('click', () => {
      // Find corresponding playlist index
      const playlistIdx = playlistTracks.findIndex(t => t.id === track.id);
      if (playlistIdx !== -1) {
        loadTrack(playlistIdx);
        playTrack();
      } else {
        // Fallback: switch playlist context
        playlistTracks = [...allTracks];
        activePlaylistContext = 'all';
        renderAllViews();
        const newIdx = playlistTracks.findIndex(t => t.id === track.id);
        loadTrack(newIdx);
        playTrack();
      }
    });

    elQuickGrid.appendChild(div);
  });
}

// Render Featured Cards Items
function renderFeaturedGrid() {
  elFeaturedGrid.innerHTML = '';
  
  allTracks.forEach((track) => {
    const div = document.createElement('div');
    div.className = 'album-card';
    div.innerHTML = `
      <div class="album-art-wrapper">
        <img src="${track.cover}" class="album-card-art" alt="cover">
        <button class="card-play-btn" title="Play">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </button>
      </div>
      <span class="album-card-title">${track.title}</span>
      <span class="album-card-desc">Featuring ${track.artist}. Original Cloudinary stream.</span>
    `;

    div.addEventListener('click', () => {
      const playlistIdx = playlistTracks.findIndex(t => t.id === track.id);
      if (playlistIdx !== -1) {
        loadTrack(playlistIdx);
        playTrack();
      } else {
        playlistTracks = [...allTracks];
        activePlaylistContext = 'all';
        renderAllViews();
        const newIdx = playlistTracks.findIndex(t => t.id === track.id);
        loadTrack(newIdx);
        playTrack();
      }
    });

    elFeaturedGrid.appendChild(div);
  });
}

// Like/Heart Action Handler
function toggleLikeTrack(trackId) {
  const index = likedTrackIds.indexOf(trackId);
  if (index === -1) {
    likedTrackIds.push(trackId);
  } else {
    likedTrackIds.splice(index, 1);
  }
  
  localStorage.setItem('likedTracks', JSON.stringify(likedTrackIds));
  
  updateLikesCounters();
  
  // Re-sync active context if viewing liked list
  if (activePlaylistContext === 'liked') {
    playlistTracks = allTracks.filter(t => likedTrackIds.includes(t.id));
    // Check if the current track index is still valid
    if (currentTrackIndex >= playlistTracks.length) {
      currentTrackIndex = Math.max(0, playlistTracks.length - 1);
    }
    renderTracksTable();
    updateHeroSection();
  } else {
    renderTracksTable();
  }

  // Sync bottom player bar like button
  const currentTrack = playlistTracks[currentTrackIndex];
  if (currentTrack && currentTrack.id === trackId) {
    if (likedTrackIds.includes(trackId)) {
      elPlayerLikeBtn.classList.add('liked');
    } else {
      elPlayerLikeBtn.classList.remove('liked');
    }
  }
}

// Update Heart Indicators
function updateLikesCounters() {
  const count = likedTrackIds.length;
  elLikedCountText.textContent = `${count} ${count === 1 ? 'song' : 'songs'}`;
}

// Main View Navigation Handler
function switchPlaylistContext(context) {
  activePlaylistContext = context;
  
  if (context === 'liked') {
    playlistTracks = allTracks.filter(t => likedTrackIds.includes(t.id));
    elPlaylistLiked.classList.add('active-playlist');
    elNavHome.classList.remove('active');
  } else {
    playlistTracks = [...allTracks];
    elPlaylistLiked.classList.remove('active-playlist');
    elNavHome.classList.add('active');
  }

  currentTrackIndex = 0;
  loadTrack(currentTrackIndex);
  renderTracksTable();
  updateHeroSection();
}

// Event Listeners for Views Switches
elNavHome.addEventListener('click', (e) => {
  e.preventDefault();
  switchPlaylistContext('all');
});

elPlaylistLiked.addEventListener('click', (e) => {
  e.preventDefault();
  switchPlaylistContext('liked');
});

elNavLibrary.addEventListener('click', (e) => {
  e.preventDefault();
  switchPlaylistContext('liked');
});

// Search input handling
elSearchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  
  if (query.length > 0) {
    elClearSearch.style.display = 'flex';
    
    // Filter tracks
    playlistTracks = allTracks.filter(t => 
      t.title.toLowerCase().includes(query) || 
      t.artist.toLowerCase().includes(query) || 
      t.album.toLowerCase().includes(query)
    );
  } else {
    elClearSearch.style.display = 'none';
    if (activePlaylistContext === 'liked') {
      playlistTracks = allTracks.filter(t => likedTrackIds.includes(t.id));
    } else {
      playlistTracks = [...allTracks];
    }
  }

  currentTrackIndex = 0;
  renderTracksTable();
  updateHeroSection();
});

elClearSearch.addEventListener('click', () => {
  elSearchInput.value = '';
  elClearSearch.style.display = 'none';
  
  if (activePlaylistContext === 'liked') {
    playlistTracks = allTracks.filter(t => likedTrackIds.includes(t.id));
  } else {
    playlistTracks = [...allTracks];
  }
  
  currentTrackIndex = 0;
  renderTracksTable();
  updateHeroSection();
});

// Audio Playback Events
audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    const curTime = audio.currentTime;
    const durTime = audio.duration;
    
    // Time Strings Update
    elTimeCurrent.textContent = formatTime(curTime);
    elTimeDuration.textContent = formatTime(durTime);
    
    // Slider percentage
    const progressPerc = (curTime / durTime) * 100;
    elProgressSlider.value = progressPerc;
    updateProgressBarUI(progressPerc);
  }
});

audio.addEventListener('loadedmetadata', () => {
  elTimeDuration.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (isRepeat) {
    audio.currentTime = 0;
    playTrack();
  } else {
    nextTrack();
  }
});

// Audio controls buttons binding
elBtnPlayPause.addEventListener('click', togglePlay);
elBtnPrev.addEventListener('click', prevTrack);
elBtnNext.addEventListener('click', nextTrack);

elBtnShuffle.addEventListener('click', () => {
  isShuffle = !isShuffle;
  elBtnShuffle.classList.toggle('active', isShuffle);
});

elBtnRepeat.addEventListener('click', () => {
  isRepeat = !isRepeat;
  elBtnRepeat.classList.toggle('active', isRepeat);
});

elPlayerLikeBtn.addEventListener('click', () => {
  if (playlistTracks.length > 0) {
    const track = playlistTracks[currentTrackIndex];
    toggleLikeTrack(track.id);
  }
});

// Play button inside hero
document.getElementById('hero-play-btn').addEventListener('click', () => {
  if (playlistTracks.length > 0) {
    loadTrack(0);
    playTrack();
  }
});

// Volume controls action
elBtnVolumeMute.addEventListener('click', () => {
  isMuted = !isMuted;
  if (isMuted) {
    audio.volume = 0;
    updateVolumeUI(0);
  } else {
    audio.volume = volumeValue / 100;
    updateVolumeUI(volumeValue);
  }
});

// Fullscreen Visualizer Overlay Toggle
elBtnVisToggle.addEventListener('click', () => {
  elVisualizerOverlay.style.display = 'flex';
  elVisualizerOverlay.style.opacity = '1';
});

elBtnCloseVis.addEventListener('click', () => {
  elVisualizerOverlay.style.opacity = '0';
  setTimeout(() => {
    elVisualizerOverlay.style.display = 'none';
  }, 500);
});

// Helpers
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Custom Interactive visualizer simulation heights
setInterval(() => {
  if (isPlaying) {
    const bars = document.querySelectorAll('.visualizer-bars .bar');
    bars.forEach(bar => {
      // Simulate frequency updates randomly for dynamic audio sensation
      const randomHeight = Math.floor(Math.random() * 85) + 15;
      bar.style.height = `${randomHeight}%`;
    });
  }
}, 120);

// Add dynamic playlist creation mock functionality
elCreatePlaylistBtn.addEventListener('click', () => {
  const name = prompt("Enter playlist name:");
  if (name && name.trim()) {
    const div = document.createElement('div');
    div.className = 'playlist-item';
    div.innerHTML = `
      <div class="playlist-heart-icon" style="background: linear-gradient(135deg, #10b981, #047857);">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="sidebar-heart"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
      </div>
      <div class="playlist-info">
        <span class="playlist-name">${name}</span>
        <span class="playlist-count">0 songs</span>
      </div>
    `;
    elPlaylistsList.appendChild(div);
  }
});
