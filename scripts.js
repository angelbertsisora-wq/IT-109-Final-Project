document.addEventListener("DOMContentLoaded", () => {
    // JS acquires elements of the HTML that are needs modification and control using DOM.
    const form = document.querySelector(".converter-form");
    const amountInput = document.getElementById("amount");
    const fromCurrency = document.getElementById("fromCurrency");
    const toCurrency = document.getElementById("toCurrency");
    const resultCard = document.getElementById("resultCard");
    const resultAmount = document.getElementById("resultAmount");
    const resultText = document.getElementById("resultText");
    const loading = document.querySelector(".loading");
    const convertBtn = document.querySelector(".convert-btn");

    // Hide result, loading, and rate info sections initially
    resultCard.style.display = "none"; 
    loading.style.display = "none";
    
    // Also hide rate info initially
    const rateInfo = document.getElementById("rateInfo");
    if (rateInfo) {
        rateInfo.style.display = "none";
    }

    // Request management to prevent flickering/glitching on rapid clicks
    let isRequestInProgress = false;
    let abortController = null;
    let lastRequestTime = 0;
    const MIN_REQUEST_INTERVAL = 300; // Minimum 300ms between requests

    // Get field containers for error handling
    const amountField = amountInput.closest('.field');
    const fromField = fromCurrency.closest('.field');
    const toField = toCurrency.closest('.field');

    // Function to remove error class from a field
    function removeError(field) {
        if (field) {
            field.classList.remove('error');
            // Reset animation
            field.style.animation = '';
        }
    }

    // Function to add error class to a field
    function addError(field) {
        if (field) {
            // Remove any existing shake animation
            field.classList.remove('error');
            // Force reflow to restart animation
            void field.offsetWidth;
            // Add error class to trigger shake animation
            field.classList.add('error');
            // Remove animation class after it completes
            setTimeout(() => {
                field.style.animation = 'none';
            }, 250);
        }
    }

    // Remove error when user makes a selection (for native selects, though Select2 will handle this)
    fromCurrency.addEventListener('change', () => {
        if (fromCurrency.value) {
            removeError(fromField);
        }
    });

    toCurrency.addEventListener('change', () => {
        if (toCurrency.value) {
            removeError(toField);
        }
    });

    amountInput.addEventListener('input', () => {
        if (amountInput.value && parseFloat(amountInput.value) > 0) {
            removeError(amountField);
        }
    });

    // A form submit event listener (lines 16-98)
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const currentTime = Date.now();
        
        // Prevent rapid successive clicks (debounce)
        if (currentTime - lastRequestTime < MIN_REQUEST_INTERVAL) {
            return;
        }

        // Prevent multiple simultaneous requests
        if (isRequestInProgress) {
            return;
        }

        // Cancel any previous in-flight request
        if (abortController) {
            abortController.abort();
            abortController = null;
        }

        // Remove all previous errors
        removeError(amountField);
        removeError(fromField);
        removeError(toField);

        // Gets the form inputs
        const amount = parseFloat(amountInput.value);
        const from = fromCurrency.value;
        const to = toCurrency.value;

        // Manual validation - check if the form inputs are valid (input error handling)
        let hasErrors = false;

        if (!amount || amount <= 0 || isNaN(amount)) {
            addError(amountField);
            hasErrors = true;
        }

        if (!from) {
            addError(fromField);
            hasErrors = true;
        }

        if (!to) {
            addError(toField);
            hasErrors = true;
        }

        if (hasErrors) {
            return;
        }

        if (from === to) {
            alert("Please select different currencies for conversion.");
            return;
        }

        // Check internet connectivity
        if (!navigator.onLine) {
            // You can add a custom error display here if needed
            alert("No internet connection. Please check your internet connection and try again.");
            return;
        }

        // Update last request time
        lastRequestTime = currentTime;

        // Set request in progress flag and disable button IMMEDIATELY
        isRequestInProgress = true;
        convertBtn.disabled = true;

        // Create new AbortController for this request
        abortController = new AbortController();

        // Use requestAnimationFrame to batch DOM updates and prevent flickering
        requestAnimationFrame(() => {
            // Only update DOM if request is still in progress (not cancelled)
            if (!isRequestInProgress || abortController?.signal.aborted) {
                return;
            }

            // Hide previous results first (before showing loading)
            resultCard.style.display = "none";
            resultCard.classList.remove("show");
            if (rateInfo) {
                rateInfo.style.display = "none";
            }
            
            // Then show loading
            loading.style.display = "block";
        });

        // Try to fetch exchange rates using Open Exchange Rate API,
        // if successful, display the result, otherwise show an error message using the catch block.
        try {
            // Fetch exchange rates using Open Exchange Rate API
            const url = `https://open.er-api.com/v6/latest/${from}`; //Creates the API endpoint URL
            const response = await fetch(url, {
                signal: abortController.signal
            }); //???fetches the exchange rates from the API (HTTP request), await is used to wait for the response before moving on to the next line.
            
            // If the server response is not okay, throw an error.
            if (!response.ok) {
                throw new Error("Currency conversion service is temporarily unavailable. Please try again later. If the problem persists, please contact support.");
            }
            
            // Parse the response as JSON
            const data = await response.json();
            console.log("API Data:", data); // Logs the API data to the console for debugging purposes.

            if (data.result !== "success") {
                throw new Error("Currency conversion service is temporarily unavailable. Please try again later. If the problem persists, please contact support.");
            }

            // Get the exchange rate for the target currency
            const rate = data.rates[to];
            if (!rate) {
                throw new Error(`Currency rate for ${to} is not found. Please contact support.`);
            }

            // Check if request was aborted before updating DOM
            if (abortController?.signal.aborted) {
                return;
            }

            // Calculate the converted amount using the exchange rate and converts it to 2 decimal places.
            const convertedAmount = (amount * rate).toFixed(2); //Calculates the converted amount using the exchange rate.

            // Update all DOM in a single batch to prevent flickering
            requestAnimationFrame(() => {
                // Double-check request wasn't aborted during animation frame
                if (abortController?.signal.aborted || !isRequestInProgress) {
                    return;
                }

                // Hide loading spinner
                loading.style.display = "none";
                
                // Show result card
                resultCard.style.display = "block";
                // Force reflow to ensure animation triggers
                void resultCard.offsetWidth;
                resultCard.classList.add("show");
                resultAmount.textContent = `${convertedAmount} ${to}`;
                resultText.textContent = `${amount} ${from} = ${convertedAmount} ${to}`;
                
                // Display exchange rate (1 source currency = X target currency)
                const exchangeRateElement = document.getElementById("exchangeRate");
                const exchangeRateText = `1 ${from} = ${rate.toFixed(4)} ${to}`;
                exchangeRateElement.textContent = exchangeRateText;
                
                // Show rate update date in user's local timezone
                const rateInfo = document.getElementById("rateInfo");
                const rateDate = document.getElementById("rateDate");
                const updateTime = new Date(data.time_last_update_unix * 1000);
                
                // Get user's timezone and country info
                const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
                const localTime = updateTime.toLocaleString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                    timeZoneName: "short"
                });
                
                // Extract timezone abbreviation and get country name
                const timezoneParts = localTime.split(' ');
                const timezoneAbbr = timezoneParts[timezoneParts.length - 1]; // Get the last part (timezone abbreviation)
                const timeWithoutTz = timezoneParts.slice(0, -1).join(' '); // Remove timezone abbreviation
                
                // Get country name from timezone
                const countryName = getCountryFromTimezone(userTimezone);
                
                // Display time with timezone abbreviation and country
                rateDate.textContent = `${timeWithoutTz} ${timezoneAbbr} (${countryName})`;
                rateInfo.style.display = "block";

                // Reset request state on success
                isRequestInProgress = false;
                convertBtn.disabled = false;
                abortController = null;
            });

        } catch (error) {
            // Don't show error if request was aborted (user clicked again)
            if (error.name === 'AbortError') {
                // Still reset state for aborted requests
                isRequestInProgress = false;
                convertBtn.disabled = false;
                abortController = null;
                return;
            }

            // Reset request state on error
            isRequestInProgress = false;
            convertBtn.disabled = false;
            abortController = null;

            // Update DOM in animation frame to prevent flickering
            requestAnimationFrame(() => {
                loading.style.display = "none";
                if (rateInfo) {
                    rateInfo.style.display = "none";
                }
                // Check if it's a network error
                if (error.name === 'TypeError' && error.message.includes('fetch')) {
                    alert("No internet connection. Please check your internet connection and try again.");
                } else {
                    alert("Error: " + error.message);
                }
            });
        }
    });

    // Initialize Select2 for currency dropdowns (enhanced currency selection interface)
    $('#fromCurrency').select2({
        placeholder: "Search or select currency",
        allowClear: true,
        width: '100%',
        minimumInputLength: 0,
        language: {
            noResults: function() {
                return "No currencies found";
            },
            searching: function() {
                return "Searching...";
            }
        }
    }).on('change', function() {
        // Remove error when user makes a selection via Select2
        const selectElement = this;
        const field = selectElement.closest('.field');
        if (selectElement.value) {
            removeError(field);
        }
    });

    $('#toCurrency').select2({
        placeholder: "Search or select currency",
        allowClear: true,
        width: '100%',
        minimumInputLength: 0,
        language: {
            noResults: function() {
                return "No currencies found";
            },
            searching: function() {
                return "Searching...";
            }
        }
    }).on('change', function() {
        // Remove error when user makes a selection via Select2
        const selectElement = this;
        const field = selectElement.closest('.field');
        if (selectElement.value) {
            removeError(field);
        }
    });

    // Navigation functionality
    const navLinks = document.querySelectorAll('.nav-links li a');
    const sections = document.querySelectorAll('section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            // Update active nav link
            navLinks.forEach(nl => nl.classList.remove('active'));
            link.classList.add('active');
            
            // Smooth scroll to target section
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        });
    });

    // Add smooth animations for team cards
    const teamCards = document.querySelectorAll('.team-card');
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
        
    //animation logic
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1'; //fade in
                    entry.target.style.transform = 'translateY(0)'; //slide up
                }, index * 100); //staggered delay
            }
        });
    }, observerOptions);
        
    //hides team cards initially
    teamCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        cardObserver.observe(card);
    });

    // Update year automatically (copyright notice)
    const yearElement = document.getElementById("year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // Function to get country name from timezone
    function getCountryFromTimezone(timezone) {
        const timezoneToCountry = {
            // Americas
            'America/New_York': 'United States',
            'America/Chicago': 'United States',
            'America/Denver': 'United States',
            'America/Los_Angeles': 'United States',
            'America/Phoenix': 'United States',
            'America/Anchorage': 'United States',
            'America/Honolulu': 'United States',
            'America/Toronto': 'Canada',
            'America/Vancouver': 'Canada',
            'America/Mexico_City': 'Mexico',
            'America/Sao_Paulo': 'Brazil',
            'America/Argentina/Buenos_Aires': 'Argentina',
            'America/Santiago': 'Chile',
            
            // Europe
            'Europe/London': 'United Kingdom',
            'Europe/Paris': 'France',
            'Europe/Berlin': 'Germany',
            'Europe/Rome': 'Italy',
            'Europe/Madrid': 'Spain',
            'Europe/Amsterdam': 'Netherlands',
            'Europe/Brussels': 'Belgium',
            'Europe/Vienna': 'Austria',
            'Europe/Zurich': 'Switzerland',
            'Europe/Stockholm': 'Sweden',
            'Europe/Oslo': 'Norway',
            'Europe/Copenhagen': 'Denmark',
            'Europe/Helsinki': 'Finland',
            'Europe/Warsaw': 'Poland',
            'Europe/Prague': 'Czech Republic',
            'Europe/Budapest': 'Hungary',
            'Europe/Bucharest': 'Romania',
            'Europe/Sofia': 'Bulgaria',
            'Europe/Athens': 'Greece',
            'Europe/Istanbul': 'Turkey',
            'Europe/Moscow': 'Russia',
            
            // Asia
            'Asia/Tokyo': 'Japan',
            'Asia/Seoul': 'South Korea',
            'Asia/Shanghai': 'China',
            'Asia/Hong_Kong': 'Hong Kong',
            'Asia/Singapore': 'Singapore',
            'Asia/Bangkok': 'Thailand',
            'Asia/Jakarta': 'Indonesia',
            'Asia/Kuala_Lumpur': 'Malaysia',
            'Asia/Manila': 'Philippines',
            'Asia/Ho_Chi_Minh': 'Vietnam',
            'Asia/Dhaka': 'Bangladesh',
            'Asia/Kolkata': 'India',
            'Asia/Karachi': 'Pakistan',
            'Asia/Dubai': 'United Arab Emirates',
            'Asia/Riyadh': 'Saudi Arabia',
            'Asia/Tehran': 'Iran',
            'Asia/Jerusalem': 'Israel',
            
            // Africa
            'Africa/Cairo': 'Egypt',
            'Africa/Johannesburg': 'South Africa',
            'Africa/Lagos': 'Nigeria',
            'Africa/Nairobi': 'Kenya',
            'Africa/Casablanca': 'Morocco',
            'Africa/Tunis': 'Tunisia',
            'Africa/Algiers': 'Algeria',
            
            // Oceania
            'Australia/Sydney': 'Australia',
            'Australia/Melbourne': 'Australia',
            'Australia/Perth': 'Australia',
            'Australia/Adelaide': 'Australia',
            'Australia/Darwin': 'Australia',
            'Pacific/Auckland': 'New Zealand',
            'Pacific/Fiji': 'Fiji',
            'Pacific/Honolulu': 'Hawaii',
            
            // Default fallback
            'UTC': 'UTC'
        };
        
        return timezoneToCountry[timezone] || timezone.split('/')[0] || 'Unknown';
    }
});