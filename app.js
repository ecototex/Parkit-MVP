// Data Models
const mockSlots = [
    {
        id: 's1',
        name: 'Lulu Mall Parking',
        distance: 0.2, // km
        price: 40,
        availableSeats: 12,
        status: 'high',
        features: ['Car Wash', '24/7 Access']
    },
    {
        id: 's2',
        name: 'Edappally Metro Station',
        distance: 0.5,
        price: 30,
        availableSeats: 2,
        status: 'low',
        features: ['Car Shelter']
    },
    {
        id: 's3',
        name: 'MG Road Open Lot',
        distance: 0.8,
        price: 20,
        availableSeats: 45,
        status: 'high',
        features: ['24/7 Access']
    },
    {
        id: 's4',
        name: 'Vytila Hub VIP Parking',
        distance: 1.2,
        price: 80,
        availableSeats: 5,
        status: 'medium',
        features: ['Car Wash', 'Car Shelter', '24/7 Access']
    }
];

// App State
let currentState = {
    selectedSlot: null,
    duration: 1, // hours
    vehicleNumber: '',
    globalTimerInterval: null,
    globalTimeLeft: 60,
    bookingDetails: null
};

document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    startGlobalTimer(); // Starts on App Login / Load
});

// Routing & Flow Management
function openScreen(screenId) {
    const screen = document.getElementById(screenId);
    if (screen) screen.classList.add('open');
}

function closeScreen(screenId) {
    const screen = document.getElementById(screenId);
    if (screen) screen.classList.remove('open');
}

function resetToEntry() {
    closeScreen('nearbySlotsScreen');
    closeScreen('listSlotScreen');
    closeScreen('bookingScreen');
    closeScreen('paymentScreen');
    closeScreen('confirmationScreen');
    currentState.selectedSlot = null;
}

// Global Timer Logic
function startGlobalTimer() {
    const timerElem = document.getElementById('globalTimer');
    timerElem.classList.add('slide-down');

    currentState.globalTimeLeft = 60;
    updateGlobalTimerDisplay();

    currentState.globalTimerInterval = setInterval(() => {
        currentState.globalTimeLeft--;
        updateGlobalTimerDisplay();

        if (currentState.globalTimeLeft <= 0) {
            clearInterval(currentState.globalTimerInterval);
            handleGlobalTimeout();
        }
    }, 1000);
}

function updateGlobalTimerDisplay() {
    const display = document.getElementById('mainCountdown');
    const m = Math.floor(currentState.globalTimeLeft / 60).toString().padStart(2, '0');
    const s = (currentState.globalTimeLeft % 60).toString().padStart(2, '0');
    display.innerText = `${m}:${s}`;

    if (currentState.globalTimeLeft <= 15) {
        display.style.color = 'var(--warning-color)';
    } else {
        display.style.color = 'var(--white)';
    }
}

function handleGlobalTimeout() {
    const timerElem = document.getElementById('globalTimer');
    timerElem.classList.remove('slide-down');

    // Check if user is not already in payment or confirmation
    const payment = document.getElementById('paymentScreen').classList.contains('open');
    const confirm = document.getElementById('confirmationScreen').classList.contains('open');

    if (!payment && !confirm) {
        document.getElementById('timerModal').classList.add('open');
    }
}

function closeTimerModal() {
    document.getElementById('timerModal').classList.remove('open');
    startGlobalTimer(); // reset and continue prompting
}

// Gateway Actions
function goToNearbySlots() {
    openScreen('nearbySlotsScreen');
    locateUser();
    renderSlots();
}

function goToListSlot() {
    openScreen('listSlotScreen');
}

// Logic: Core Functions
function locateUser() {
    const locDisplay = document.getElementById('userLocationDisplay');
    locDisplay.innerHTML = `
        <span class="material-symbols-rounded">my_location</span>
        <span class="location-text">Fetching location...</span>
    `;
    setTimeout(() => {
        locDisplay.innerHTML = `
            <span class="material-symbols-rounded">my_location</span>
            <span class="location-text">Current Location: Kochi, KL</span>
        `;
    }, 1200);
}

function renderSlots() {
    const container = document.getElementById('slotsContainer');
    container.innerHTML = '';

    const sortedSlots = [...mockSlots].sort((a, b) => a.distance - b.distance);

    sortedSlots.forEach((slot, index) => {
        const isBestChoice = index === 0;

        const card = document.createElement('div');
        card.className = `slot-card glass-card ${isBestChoice ? 'best-choice' : ''}`;
        card.onclick = () => openBookingFlow(slot);

        let availabilityColor = '';
        let availabilityText = '';
        if (slot.status === 'high') { availabilityColor = 'high'; availabilityText = `${slot.availableSeats} spots left`; }
        else if (slot.status === 'medium') { availabilityColor = 'medium'; availabilityText = `Filling fast`; }
        else { availabilityColor = 'low'; availabilityText = `Almost full`; }

        card.innerHTML = `
            ${isBestChoice ? `<div class="best-choice-badge"><span class="material-symbols-rounded text-sm">bolt</span> BEST CHOICE</div>` : ''}
            <div class="slot-header">
                <div>
                    <h3>${slot.name}</h3>
                    <div class="slot-distance">
                        <span class="material-symbols-rounded">near_me</span>
                        ${slot.distance} km away
                    </div>
                </div>
                <div class="slot-price">
                    <div class="amount">₹${slot.price}</div>
                    <div class="duration">/ hr</div>
                </div>
            </div>
            
            ${slot.features ? `
            <div class="services-tags mt-2">
                ${slot.features.map(f => `<span class="tag">${f}</span>`).join('')}
            </div>` : ''}

            <div class="slot-footer">
                <div class="availability ${availabilityColor}">
                    ${availabilityText}
                </div>
                <button class="btn-sm-primary shadow-glow hover-scale">Book</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function setupEventListeners() {
    document.querySelectorAll('.duration-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentState.duration = parseInt(e.target.dataset.hours);
            updatePrice();
        });
    });

    document.getElementById('vehicleNumber').addEventListener('input', (e) => {
        currentState.vehicleNumber = e.target.value;
    });

    // File upload mock logic
    const fileInput = document.getElementById('listImage');
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const wrapper = e.target.closest('.file-upload-wrapper');
            if (wrapper && e.target.files.length > 0) {
                const span = wrapper.querySelector('span:nth-of-type(2)');
                if (span) span.innerText = e.target.files[0].name;
            }
        });
    }
}

function openBookingFlow(slot) {
    currentState.selectedSlot = slot;
    currentState.duration = 1;

    document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.duration-btn[data-hours="1"]').classList.add('active');
    document.getElementById('vehicleNumber').value = '';

    document.getElementById('bookSlotName').innerText = slot.name;
    document.getElementById('bookSlotDistance').innerText = slot.distance;
    document.getElementById('bookSlotPrice').innerText = slot.price;

    // Inject features
    const featuresContainer = document.getElementById('bookSlotFeatures');
    featuresContainer.innerHTML = '';
    if (slot.features && slot.features.length) {
        slot.features.forEach(feat => {
            const s = document.createElement('span');
            s.className = 'tag';
            s.innerText = feat;
            featuresContainer.appendChild(s);
        });
    }

    updatePrice();
    openScreen('bookingScreen');
}

function updatePrice() {
    if (!currentState.selectedSlot) return;
    const total = currentState.selectedSlot.price * currentState.duration;
    document.getElementById('totalPrice').innerText = `₹${total}`;
}

function startPayment() {
    if (!document.getElementById('vehicleNumber').value) {
        showToast('Please enter your vehicle number');
        return;
    }

    // Stop global prompts
    document.getElementById('globalTimer').classList.remove('slide-down');
    clearInterval(currentState.globalTimerInterval);

    openScreen('paymentScreen');

    setTimeout(() => {
        closeScreen('paymentScreen');
        completeBooking();
    }, 2000);
}

function completeBooking() {
    const date = new Date();
    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    currentState.bookingDetails = {
        name: currentState.selectedSlot.name,
        time: timeString,
        duration: currentState.duration,
        price: currentState.selectedSlot.price * currentState.duration,
        location: 'Kochi', // App requirement
        features: currentState.selectedSlot.features ? currentState.selectedSlot.features.join(', ') : 'None'
    };

    const d = currentState.bookingDetails;
    document.getElementById('confirmSlotName').innerText = d.name;
    document.getElementById('confirmBookingTime').innerText = d.time;
    document.getElementById('confirmDuration').innerText = `${d.duration} Hour${d.duration > 1 ? 's' : ''}`;
    document.getElementById('confirmLocation').innerText = d.location;
    document.getElementById('confirmFeatures').innerText = d.features;

    closeScreen('bookingScreen');
    openScreen('confirmationScreen');
}

function sendWhatsApp() {
    const d = currentState.bookingDetails;
    if (!d) return;

    // Requirement: "Slots booked successfully. Slot: {{name}}, Time: {{time}}, Duration: {{duration}}, Location: {{loc}}, Services: {{feat}}."
    const message = `Slots booked successfully. Slot: ${d.name}, Time: ${d.time}, Duration: ${d.duration} Hour(s), Location: ${d.location}, Services: ${d.features}.`;

    showToast('Redirecting to WhatsApp...');
    setTimeout(() => {
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    }, 500);
}

function submitListSlot() {
    const loc = document.getElementById('listLocation').value;
    const name = document.getElementById('listName').value;
    const price = document.getElementById('listPrice').value;

    if (!name || !price || !loc) {
        showToast('Please fill all mandatory fields.');
        return;
    }

    // Capture features
    const selectedFeatures = [];
    if (document.getElementById('featCarWash').checked) selectedFeatures.push('Car Wash');
    if (document.getElementById('feat247').checked) selectedFeatures.push('24/7 Access');
    if (document.getElementById('featShelter').checked) selectedFeatures.push('Car Shelter');

    showToast('Slot listed successfully!');

    mockSlots.unshift({
        id: 's_new_' + Date.now(),
        name: name,
        distance: 0.1,
        price: parseInt(price),
        availableSeats: document.getElementById('listCapacity').value || 1,
        status: 'high',
        features: selectedFeatures.length ? selectedFeatures : ['Standard']
    });

    setTimeout(() => {
        // Reset form
        document.querySelectorAll('#listSlotScreen input[type="text"], #listSlotScreen input[type="number"]').forEach(i => i.value = '');
        document.querySelectorAll('#listSlotScreen input[type="checkbox"]').forEach(i => i.checked = false);
        const fileSpan = document.querySelector('.file-upload-wrapper span:nth-of-type(2)');
        if (fileSpan) fileSpan.innerText = 'Click to choose file';

        resetToEntry();
    }, 1000);
}

function showToast(message) {
    // Only append if it doesn't exist
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.innerText = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}
