const allLinks = document.querySelectorAll("nav a");
const allSections = document.querySelectorAll(".view");

allLinks.forEach((item) => {
  item.addEventListener("click", (e) => {
    e.preventDefault();

    //Remove active from all links

    allLinks.forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");

    allSections.forEach((section) => section.classList.remove("active"));

    const currentSection = item.getAttribute("data-view");

    const section = document.getElementById(`${currentSection}-view`);
    if (section) {
      section.classList.add("active");
    }
  });
});

/* ============ Dashborad Page ============ */

let selectedCountry = null;
let selectedCity = null;
const selectedBox = document.getElementById("selected-destination");
const citySelect = document.getElementById("global-city");

document.addEventListener("DOMContentLoaded", () => {
  const selected = document.getElementById("selectedCountry");
  const dropdown = document.getElementById("countryDropdown");
  const list = document.getElementById("countryList");
  const searchInput = document.getElementById("countrySearch");
  const citySelect = document.getElementById("global-city");
  const selectedBox = document.getElementById("selected-destination");

  const selectedFlag = document.getElementById("selected-country-flag");
  const selectedCountryName = document.getElementById("selected-country-name");
  const selectedCityName = document.getElementById("selected-city-name");

  let allCountries = [];

  selected.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dropdown.style.display === "block";
    dropdown.style.display = isOpen ? "none" : "block";
    if (!isOpen) searchInput.focus();
  });

  dropdown.addEventListener("click", (e) => e.stopPropagation());


  fetch("https://date.nager.at/api/v3/AvailableCountries")
    .then((res) => res.json())
    .then((data) => {
      allCountries = data;
      renderCountries(data);
    });

  function renderCountries(countries) {
    list.innerHTML = "";

    countries.forEach((country) => {
      const item = document.createElement("div");
      item.className = "country-item";

      item.innerHTML = `
        <img src="https://flagcdn.com/w40/${country.countryCode.toLowerCase()}.png">
        <span class="name">${country.name}</span>
        <span class="code">${country.countryCode}</span>
      `;

      item.onclick = () => {
        selectedCountry = country;

        selectedBox.classList.remove("hidden");

        selectedFlag.src = `https://flagcdn.com/w80/${country.countryCode.toLowerCase()}.png`;
        selectedFlag.alt = country.name;
        selectedCountryName.textContent = country.name;

        selectedCity = null;


        selected.innerHTML = `
          <div style="display:flex;align-items:center;">
            <img src="https://flagcdn.com/w40/${country.countryCode.toLowerCase()}.png" style="width:20px;margin-right:10px;">
            <span>${country.name}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:12px;color:#94a3b8;">${country.countryCode}</span>
            <span class="arrow">▾</span>
          </div>
        `;

        dropdown.style.display = "none";
        searchInput.value = "";
        renderCountries(allCountries);

        localStorage.setItem("countryName", country.name);
        localStorage.setItem("countryCode", country.countryCode);

        fetchCountryCities(country.countryCode);

        fetch(`https://restcountries.com/v3.1/alpha/${country.countryCode}`)
          .then(res => res.json())
          .then(data => {
            const continent = data[0].region;
            localStorage.setItem("countryContinent", continent);
    });

      };


      list.appendChild(item);
    });
  }

  searchInput.addEventListener("input", (e) => {
    const value = e.target.value.toLowerCase();
    const filtered = allCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(value) ||
        c.countryCode.toLowerCase().includes(value),
    );
    renderCountries(filtered);
  });

  document.addEventListener("click", () => {
    dropdown.style.display = "none";
  });

  function fetchCountryCities(countryCode) {
    citySelect.innerHTML = `<option>Loading cities...</option>`;

    fetch(
      `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?countryIds=${countryCode}&types=CITY&limit=10`,
      {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": "1de30a00c8mshc0f197b098e0cbfp15d6cdjsn058a63b967c9",
          "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          "Accept": "application/json"
        }
      }
    )
      .then(res => res.json())
      .then(data => {
        citySelect.innerHTML = "";

        if (!data.data || data.data.length === 0) {
          citySelect.innerHTML = `<option>No cities found</option>`;
          return;
        }

        data.data.forEach(city => {
          const option = document.createElement("option");
          option.value = city.name;
          option.textContent = city.name;
          citySelect.appendChild(option);
        });
      })
      .catch(err => {
        citySelect.innerHTML = `<option>Error loading cities</option>`;
      });
  }

citySelect.addEventListener("change", () => {
  selectedCity = citySelect.value;

  selectedCityName.textContent = `• ${selectedCity}`;

  localStorage.setItem("cityName", selectedCity);
});


});



// ================================== Handle Country Information ==================================


const countryTimeZones = {
  EG: "Africa/Cairo",
  US: "America/New_York",
  FR: "Europe/Paris",
  DE: "Europe/Berlin",
  SA: "Asia/Riyadh",
  AE: "Asia/Dubai",
  GB: "Europe/London",
};


const exploreButtons = document.getElementById('global-search-btn');
const emptyCountries = document.getElementById("country-info-placeholder");
const countryInfo = document.getElementById("dashboard-country-info");
const clearCountry = document.getElementById('clear-selection-btn');
let timeInterval = null;

function startClock(timeZone) {
  if (timeInterval) clearInterval(timeInterval);

  timeInterval = setInterval(() => {
    const time = new Date().toLocaleTimeString("en-US", {
      timeZone: timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const timeEl = document.getElementById("country-local-time");
    if (timeEl) timeEl.textContent = time;
  }, 1000);
}



clearCountry.addEventListener('click',()=>{
  countryInfo.classList.add("hidden");
  emptyCountries.classList.remove("hidden");
  selectedBox.classList.add("hidden");
})

let generalCode ;
let CountryName;

exploreButtons.addEventListener("click", () => {
  emptyCountries.classList.add("hidden");    
  countryInfo.classList.remove("hidden");  

  const code = selectedCountry.countryCode.toLowerCase();
  generalCode = code;
  const codeTime = selectedCountry.countryCode.toUpperCase();
  const name = selectedCountry.name;
  CountryName = name;
  const timeZone = countryTimeZones[codeTime] || "UTC";

  countryInfo.innerHTML = `
  
                <div class="dashboard-country-header">
                  <img
                    src="https://flagcdn.com/w160/${code}.png"
                    alt="${name}"
                    class="dashboard-country-flag"
                  />
                  <div class="dashboard-country-title">
                    <h3>${name}</h3>
                    <p class="official-name">Arab Republic of Egypt</p>
                    <span class="region"
                      ><i class="fa-solid fa-location-dot"></i> Africa •
                      Northern Africa</span
                    >
                  </div>
                </div>

                <div class="dashboard-local-time">
                  <div class="local-time-display">
                    <i class="fa-solid fa-clock"></i>
                    <span class="local-time-value" id="country-local-time"></span>
                    <span class="local-time-zone">${timeZone}</span>
                  </div>
                </div>

                <div class="dashboard-country-grid">
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-building-columns"></i>
                    <span class="label">Capital</span>
                    <span class="value">${selectedCity ? selectedCity : "—"}</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-users"></i>
                    <span class="label">Population</span>
                    <span class="value">102,334,403</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-ruler-combined"></i>
                    <span class="label">Area</span>
                    <span class="value">1,002,450 km²</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-globe"></i>
                    <span class="label">Continent</span>
                    <span class="value">${localStorage.getItem("countryContinent") || "—"}</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-phone"></i>
                    <span class="label">Calling Code</span>
                    <span class="value">+20</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-car"></i>
                    <span class="label">Driving Side</span>
                    <span class="value">Right</span>
                  </div>
                  <div class="dashboard-country-detail">
                    <i class="fa-solid fa-calendar-week"></i>
                    <span class="label">Week Starts</span>
                    <span class="value">Saturday</span>
                  </div>
                </div>

                <div class="dashboard-country-extras">
                  <div class="dashboard-country-extra">
                    <h4><i class="fa-solid fa-coins"></i> Currency</h4>
                    <div class="extra-tags">
                      <span class="extra-tag">Egyptian Pound (EGP £)</span>
                    </div>
                  </div>
                  <div class="dashboard-country-extra">
                    <h4><i class="fa-solid fa-language"></i> Languages</h4>
                    <div class="extra-tags">
                      <span class="extra-tag">Arabic</span>
                    </div>
                  </div>
                  <div class="dashboard-country-extra">
                    <h4>
                      <i class="fa-solid fa-map-location-dot"></i> Neighbors
                    </h4>
                    <div class="extra-tags">
                      <span class="extra-tag border-tag">LBY</span>
                      <span class="extra-tag border-tag">SDN</span>
                      <span class="extra-tag border-tag">ISR</span>
                      <span class="extra-tag border-tag">PSE</span>
                    </div>
                  </div>
                </div>

                <div class="dashboard-country-actions">
                  <a
                    href="https://www.google.com/maps/place/Egypt"
                    target="_blank"
                    class="btn-map-link"
                  >
                    <i class="fa-solid fa-map"></i> View on Google Maps
                  </a>
                </div>
  
  `;

  startClock(timeZone);
  renderHolidays(valueOfYear, selectedCountry.countryCode);
  renderEvents(selectedCity, selectedCountry.countryCode);
});


// ================================== Handle HOLIDAYS VIEW ==================================


const selectedYear = document.getElementById("global-year");
let valueOfYear = selectedYear.value; 

selectedYear.addEventListener("change", function () {
  valueOfYear = selectedYear.value;
});



async function getPublicHolidays(year, countryCode) {
  return fetch(
    `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
  )
  .then(function (response) {
    return response.json();
  });
}

const holiDayes = document.getElementById('holidays-content');

async function renderHolidays(year, countryCode) {
  const holidays = await getPublicHolidays(year, countryCode);

  const holiDayes = document.getElementById("holidays-content");
  holiDayes.innerHTML = ""; 

  holidays.forEach((holiday) => {
    const date = new Date(holiday.date);

    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });
    const weekDay = date.toLocaleString("en-US", { weekday: "long" });

    holiDayes.innerHTML += `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>

        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekDay}
          </span>
          <span class="holiday-type-badge">
            ${holiday.type || "Public"}
          </span>
        </div>
      </div>
    `;
  });
}


// ================================== Handle Events Section ==================================

async function renderEvents(city, countryCode) {
  const container = document.getElementById("events-content");
  container.innerHTML = "";

  const apiKey = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";
  const res = await fetch(`https://corsproxy.io/?https://app.ticketmaster.com/discovery/v2/events.json?apikey=${apiKey}&city=${city}&countryCode=${countryCode}&size=10`);
  const data = await res.json();
  if (!data._embedded || !data._embedded.events) {
    container.classList.remove('hidden')
    return
  }

  const events = data._embedded.events;

  events.forEach(event => {
    const name = event.name;
    const date = event.dates.start.dateTime ? new Date(event.dates.start.dateTime).toLocaleString() : "TBA";
    const venue = event._embedded.venues[0].name;
    const category = event.classifications ? event.classifications[0].segment.name : "Other";
    const image = event.images ? event.images[0].url : "https://via.placeholder.com/400x200";

    container.classList.add('hidden')

    container.innerHTML += `
      <div class="event-card">
        <div class="event-card-image">
          <img src="${image}" alt="${name}" />
          <span class="event-card-category">${category}</span>
          <button class="event-card-save"><i class="fa-regular fa-heart"></i></button>
        </div>
        <div class="event-card-body">
          <h3>${name}</h3>
          <div class="event-card-info">
            <div><i class="fa-regular fa-calendar"></i> ${date}</div>
            <div><i class="fa-solid fa-location-dot"></i> ${venue}</div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
            <a href="#" class="btn-buy-ticket"><i class="fa-solid fa-ticket"></i> Buy Tickets</a>
          </div>
        </div>
      </div>
    `;
  });
}

