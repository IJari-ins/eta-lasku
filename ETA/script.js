// Globaalit muuttujat elementeille, haetaan kerran kun sivu latautuu
let elements = {};

// Apufunktio virheiden käsittelyyn
function handleValidation(inputElement, isValid) {
    if (isValid) {
        inputElement.classList.remove('invalid');
        return true;
    } else {
        inputElement.classList.add('invalid');
        return false;
    }
}

// Apufunktio kaikkien virheiden poistamiseen
function clearAllErrors() {
    document.querySelectorAll('input.invalid').forEach(el => el.classList.remove('invalid'));
}

// Suoritetaan, kun sivu on latautunut kokonaan
document.addEventListener('DOMContentLoaded', (event) => {
    // Kerätään kaikki tarvittavat elementit yhteen objektiin
    const ids = ['distance', 'speed', 'departure-time', 'consumption', 'ete-result', 'eta-result', 'fuel-result', 'fuel-nm-result', 'trip-duration-hours', 'fuel-used', 'trip-distance-nm', 'consumption-rate-result', 'consumption-nm-result'];
    ids.forEach(id => elements[id] = document.getElementById(id));

    const themeToggleButton = document.getElementById('theme-toggle-button');
    const body = document.body;

    // Funktio teeman vaihtamiseksi
    const toggleTheme = () => {
        body.classList.toggle('dark-mode');
        // Tallenna nykyinen tila localStorageen
        const isDarkMode = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    };

    // Aseta teema sivun latautuessa tallennetun arvon perusteella
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
    }

    // Lisää tapahtumankuuntelija painikkeelle
    themeToggleButton.addEventListener('click', toggleTheme);

    // Ladataan tallennettu nopeus localStorage:sta ja asetetaan se kenttään
    const savedSpeed = localStorage.getItem('savedSpeed');
    if (savedSpeed) {
        elements.speed.value = savedSpeed;
    }
    // Ladataan tallennettu kulutus localStorage:sta ja asetetaan se kenttään
    const savedConsumption = localStorage.getItem('savedConsumption');
    if (savedConsumption) {
        elements.consumption.value = savedConsumption;
    }
});

function calculateETA() {
    clearAllErrors();

    // Aseta "Lasketaan..." -tila ja nollaa valinnaiset kentät
    elements['ete-result'].textContent = 'Lasketaan...';
    elements['eta-result'].textContent = 'Lasketaan...';
    elements['fuel-result'].textContent = '--';
    elements['fuel-nm-result'].textContent = '--';

    // Suorita laskenta pienen viiveen jälkeen
    setTimeout(() => {
        // Hae ja muunna syötteiden arvot numeroiksi
        const distance = parseFloat(elements.distance.value);
        const speed = parseFloat(elements.speed.value);
        const consumption = parseFloat(elements.consumption.value);

        // Suorita validointi
        let isValid = true;
        isValid = handleValidation(elements.distance, !isNaN(distance) && distance > 0) && isValid;
        isValid = handleValidation(elements.speed, !isNaN(speed) && speed > 0) && isValid;

        if (!isValid) {
            elements['ete-result'].textContent = 'Tarkista arvot';
            elements['eta-result'].textContent = 'Tarkista arvot';
            return;
        }

        // Tallenna onnistunut nopeusarvo localStorage:een
        localStorage.setItem('savedSpeed', speed);

        const timeInHours = distance / speed;
        const hours = Math.floor(timeInHours);
        const minutes = Math.round((timeInHours - hours) * 60);

        let eteString = '';
        if (hours > 0) {
            eteString += `${hours} tunti${hours > 1 ? 'a' : ''} `;
        }
        eteString += `${minutes} minuutti${minutes !== 1 ? 'a' : ''}`;
        elements['ete-result'].textContent = eteString;

        let startTime;
        const departureTimeValue = elements['departure-time'].value;

        if (departureTimeValue) {
            const [h, m] = departureTimeValue.split(':');
            startTime = new Date();
            startTime.setHours(h, m, 0, 0);
        } else {
            startTime = new Date();
        }

        const arrivalTime = new Date(startTime.getTime() + timeInHours * 60 * 60 * 1000);
        const etaHours = arrivalTime.getHours().toString().padStart(2, '0');
        const etaMinutes = arrivalTime.getMinutes().toString().padStart(2, '0');
        elements['eta-result'].textContent = `${etaHours}:${etaMinutes}`;

        if (!isNaN(consumption) && consumption > 0) {
            const totalFuel = timeInHours * consumption;
            elements['fuel-result'].textContent = `${totalFuel.toFixed(1)} litraa`;
            localStorage.setItem('savedConsumption', consumption);

            const fuelPerNm = consumption / speed; // (L/h) / (NM/h) = L/NM
            elements['fuel-nm-result'].textContent = `${fuelPerNm.toFixed(2)} L/NM`;
        }
    }, 500); // 500 millisekunnin viive
}

function calculateConsumptionRate() {
    clearAllErrors();

    // Aseta "Lasketaan..." -tila
    elements['consumption-rate-result'].textContent = 'Lasketaan...';
    elements['consumption-nm-result'].textContent = 'Lasketaan...';

    setTimeout(() => {
        // Nollaa tulokset ennen uutta laskentaa
        elements['consumption-rate-result'].textContent = '-- L/h';
        elements['consumption-nm-result'].textContent = '-- L/NM';

        // Hae ja muunna syötteiden arvot numeroiksi
        const durationHours = parseFloat(elements['trip-duration-hours'].value);
        const fuelUsed = parseFloat(elements['fuel-used'].value);
        const distanceNm = parseFloat(elements['trip-distance-nm'].value);

        // Tarkista, että vähintään yksi laskenta on mahdollinen
        const canCalcLh = !isNaN(durationHours) && durationHours > 0 && !isNaN(fuelUsed) && fuelUsed > 0;
        const canCalcLnm = !isNaN(distanceNm) && distanceNm > 0 && !isNaN(fuelUsed) && fuelUsed > 0;

        if (!canCalcLh && !canCalcLnm) {
            // Jos kumpikaan laskenta ei ole mahdollinen, näytä virhe ja korosta kentät
            elements['consumption-rate-result'].textContent = 'Tarkista arvot';
            elements['consumption-nm-result'].textContent = 'Tarkista arvot';
            handleValidation(elements['fuel-used'], !isNaN(fuelUsed) && fuelUsed > 0);
            // Korosta joko kesto tai matka riippuen siitä, kumpi on todennäköisemmin syötetty
            handleValidation(elements['trip-duration-hours'], !isNaN(durationHours) && durationHours > 0);
            handleValidation(elements['trip-distance-nm'], !isNaN(distanceNm) && distanceNm > 0);
            return;
        }

        if (canCalcLh) {
            const consumptionRate = fuelUsed / durationHours;
            elements['consumption-rate-result'].textContent = `${consumptionRate.toFixed(2)} L/h`;
        }

        if (canCalcLnm) {
            const consumptionPerNm = fuelUsed / distanceNm;
            elements['consumption-nm-result'].textContent = `${consumptionPerNm.toFixed(2)} L/NM`;
        }
    }, 500); // 500 millisekunnin viive
}