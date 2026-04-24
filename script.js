document.addEventListener('DOMContentLoaded', () => {
    // 0. Reveal App (Splash Timeout)
    setTimeout(() => {
        const splash = document.getElementById('splashScreen');
        splash.classList.add('splash-hidden');
    }, 2500);

    // 1. Initialize Map
    const map = L.map('map', {
        zoomControl: false,
        fadeAnimation: true,
        markerZoomAnimation: true
    }).setView([40.28256, 69.62216], 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; Carto'
    }).addTo(map);

    // Fleet Data
    const fleet = [
        { id: 'bus33', pos: [40.28256, 69.62216], num: '33', ac: 'ON', type: 'bus' },
        { id: 'shuttle1', pos: [40.28556, 69.62516], num: '1', ac: 'ON', type: 'van-shuttle' },
        { id: 'bus19', pos: [40.27956, 69.61516], num: '19', ac: 'OFF', type: 'bus-simple' }
    ];

    const markers = {};

    fleet.forEach(bus => {
        const busIcon = L.divIcon({
            className: 'bus-marker',
            html: `<div class="marker-body"><i class="fa-solid fa-${bus.type}"></i><span>${bus.num}</span></div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 20]
        });

        const marker = L.marker(bus.pos, { icon: busIcon }).addTo(map);
        
        // Popup with AC Status
        marker.bindPopup(`
            <div class="bus-popup">
                <div class="popup-title">Автобус №${bus.num}</div>
                <div class="popup-ac ${bus.ac === 'ON' ? 'active' : ''}">
                    <i class="fa-solid fa-${bus.ac === 'ON' ? 'snowflake' : 'wind'}"></i>
                    Кондиционер: ${bus.ac === 'ON' ? 'ВКЛ' : 'ВЫКЛ'}
                </div>
                <div class="popup-stat">Скорость: ${Math.floor(Math.random() * 40) + 10} км/ч</div>
            </div>
        `);
        
        markers[bus.id] = marker;
    });

    // Simulate Movement
    setInterval(() => {
        fleet.forEach(bus => {
            bus.pos[0] += (Math.random() - 0.5) * 0.001;
            bus.pos[1] += (Math.random() - 0.5) * 0.001;
            markers[bus.id].setLatLng(bus.pos);
        });
    }, 3000);

    // 2. Element Selections
    const sheet = document.getElementById('bottomSheet');
    const handle = document.querySelector('.drag-handle-container');
    const toInput = document.getElementById('toInput');
    const cards = document.querySelectorAll('.bus-card');
    const chips = document.querySelectorAll('.chip');
    const navItems = document.querySelectorAll('.nav-item');
    
    // Side Panel Elements
    const sidePanel = document.getElementById('sidePanel');
    const panelTitle = document.getElementById('panelTitle');
    const backBtn = document.getElementById('closePanel');
    const sections = {
        history: document.getElementById('sectionHistory'),
        fav: document.getElementById('sectionFav'),
        profile: document.getElementById('sectionProfile'),
        driver: document.getElementById('sectionDriver')
    };

    // Driver Details Elements
    const driverName = document.getElementById('detDriverName');
    const carModel = document.getElementById('detCarModel');
    const carNum = document.getElementById('detCarNum');

    // 3. UI Helper Functions
    const setActiveNav = (targetId) => {
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.id === targetId) item.classList.add('active');
        });
    };

    const showSection = (key) => {
        Object.values(sections).forEach(s => s.classList.remove('active'));
        sections[key].classList.add('active');
    };

    const openPanel = (sectionKey, title, navId) => {
        sidePanel.classList.add('active');
        panelTitle.textContent = title;
        showSection(sectionKey);
        setActiveNav(navId);
        sheet.classList.remove('expanded');
    };

    const closePanel = () => {
        sidePanel.classList.remove('active');
        setActiveNav('navMap');
    };

    // 4. Listeners & Smart Actions
    let notificationsEnabled = true;

    document.getElementById('notifyToggle').addEventListener('change', (e) => {
        notificationsEnabled = e.target.checked;
        if (!notificationsEnabled) {
            alert('Уведомления отключены / Огоҳиҳо хомӯш карда шудаанд');
        }
    });

    document.getElementById('setArrivalAlarm').addEventListener('click', function() {
        if (!notificationsEnabled) {
            alert('Сначала включите уведомления в профиле!');
            return;
        }
        const btn = this;
        btn.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> Уведомление включено (3 мин)';
        btn.classList.add('pulsing-active');
        
        setTimeout(() => {
            alert('Умное уведомление: Ваш автобус 33 будет через 3 минуты. Выходите!');
            btn.innerHTML = '<i class="fa-solid fa-bell-concierge"></i> Уведомить за 3 минуты';
            btn.classList.remove('pulsing-active');
        }, 3000); 
    });

    // Theme Logic
    const themeButtons = document.querySelectorAll('#themePicker .segment');
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            themeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.theme === 'light') {
                document.body.classList.add('light-mode');
            } else {
                document.body.classList.remove('light-mode');
            }
        });
    });

    // Translation Logic (Senior Level)
    const translations = {
        ru: {
            map: 'Карта', history: 'История', favs: 'Избранное', profile: 'Профиль',
            from: 'Откуда поедете', to: 'Куда поедете', city: 'Худжанд',
            search: 'Поиск', notify: 'Уведомить за 3 минуты', brand: 'CITY BUS'
        },
        tj: {
            map: 'Харита', history: 'Таърих', favs: 'Дӯстдошта', profile: 'Профил',
            from: 'Аз куҷо меравед', to: 'Ба куҷо меравед', city: 'Хуҷанд',
            search: 'Ҷустуҷӯ', notify: 'Дар 3 дақиқа огоҳ кунед', brand: 'АВТОБУСИ ШАҲРӢ'
        }
    };

    const applyTranslation = (lang) => {
        const t = translations[lang];
        document.getElementById('navMap').querySelector('span').textContent = t.map;
        document.getElementById('navHistory').querySelector('span').textContent = t.history;
        document.getElementById('navFav').querySelector('span').textContent = t.favs;
        document.getElementById('navProfile').querySelector('span').textContent = t.profile;
        document.getElementById('fromInput').placeholder = t.from;
        document.getElementById('toInput').placeholder = t.to;
        document.getElementById('setArrivalAlarm').innerHTML = `<i class="fa-solid fa-bell-concierge"></i> ${t.notify}`;
        document.querySelector('.brand-text').innerHTML = `${t.brand} <span class="city-tag">KHUJAND</span>`;
        panelTitle.textContent = t.profile;
    };

    // Ergonomic Map Zoom
    document.getElementById('zoomIn').addEventListener('click', () => map.zoomIn());
    document.getElementById('zoomOut').addEventListener('click', () => map.zoomOut());

    document.getElementById('navHistory').addEventListener('click', () => openPanel('history', 'История', 'navHistory'));
    document.getElementById('navFav').addEventListener('click', () => openPanel('fav', 'Избранное', 'navFav'));
    document.getElementById('navProfile').addEventListener('click', () => openPanel('profile', 'Профиль', 'navProfile'));
    document.getElementById('navMap').addEventListener('click', closePanel);
    backBtn.addEventListener('click', closePanel);

    const langButtons = document.querySelectorAll('#langPicker .segment');
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyTranslation(btn.dataset.lang);
        });
    });

    const updateOccupancy = () => {
        // Mock occupancy logic
    };

    // History Item Click (Open Driver)
    document.querySelectorAll('.order-item').forEach(item => {
        item.addEventListener('click', () => {
            driverName.textContent = item.dataset.driver;
            carModel.textContent = item.dataset.model;
            carNum.textContent = item.dataset.car;
            
            panelTitle.textContent = 'О деталях поездки';
            showSection('driver');
        });
    });

    // Back to History from Driver
    document.getElementById('backToHistory').addEventListener('click', () => {
        panelTitle.textContent = 'История';
        showSection('history');
    });

    // Bottom Sheet Handlers
    handle.addEventListener('click', () => {
        sheet.classList.toggle('expanded');
    });

    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            toInput.value = chip.textContent;
            sheet.classList.add('expanded');
            chip.style.transform = 'scale(0.95)';
            setTimeout(() => chip.style.transform = '', 100);
        });
    });

    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });

    // 5. Drag Logic
    let startY;
    handle.addEventListener('touchstart', (e) => {
        startY = e.touches[0].clientY;
        sheet.style.transition = 'none';
    });

    handle.addEventListener('touchmove', (e) => {
        const deltaY = e.touches[0].clientY - startY;
        if (deltaY < 0 && !sheet.classList.contains('expanded')) {
            const dragY = Math.min(Math.abs(deltaY) / 10, 50);
            sheet.style.transform = `translateX(-50%) translateY(${65 - dragY}vh)`;
        }
    });

    handle.addEventListener('touchend', (e) => {
        startY = 0;
        sheet.style.transition = 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)';
        sheet.style.transform = ''; 
    });
});
