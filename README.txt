Currency Converter Application
==============================

DESCRIPTION:
------------
A modern, professional currency converter web application featuring a dark fintech-inspired design. Convert between 165+ world currencies using real-time exchange rates from the Open Exchange Rate API.

FEATURES:
---------
- Real-time currency conversion with live exchange rates
- Support for 165+ major world currencies
- Professional dark fintech UI theme
- Custom form validation with inline error messages
- Smooth, subtle animations and transitions
- Responsive design for all screen sizes
- Request management to prevent UI flickering
- Exchange rate information with timestamps
- Searchable currency dropdowns with Select2

TECHNICAL STACK:
----------------
- HTML5 (semantic markup)
- CSS3 (dark fintech theme, animations, responsive design)
- JavaScript (ES6+, async/await, request cancellation)
- jQuery 3.6.0
- Select2 4.1.0 (enhanced dropdowns)
- Inter font family (Google Fonts)
- Open Exchange Rate API

API:
----
- API: Open Exchange Rate API
- Endpoint: https://open.er-api.com/v6/latest/{currency_code}
- Documentation: https://openexchangerates.org/documentation
- Rate updates: Daily

DESIGN:
-------
- Theme: Dark fintech aesthetic
- Background: Dark slate gradient (#020617 to #0F172A)
- Card: Dark steel (#1E293B)
- Primary accent: Electric blue (#2563EB)
- Success color: Emerald green (#10B981)
- Typography: Inter font family
- Animations: Subtle, professional transitions

FILE STRUCTURE:
--------------
- index.html - Main application file
- styles.css - Styling and animations
- scripts.js - Application logic and API integration
- README.txt - This file

SETUP & USAGE:
--------------
1. Open index.html in a modern web browser
2. Enter the amount to convert
3. Select source currency (From)
4. Select target currency (To)
5. Click "Convert" button
6. View converted amount and exchange rate details

REQUIREMENTS:
-------------
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (required for API calls)
- No additional installation needed

BROWSER COMPATIBILITY:
---------------------
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Other modern browsers with ES6+ support

NOTES:
------
- The application uses request cancellation to prevent UI flickering when clicking rapidly
- Form validation prevents submission with invalid or empty fields
- Exchange rates are updated daily from the API
- All currency conversions are calculated in real-time
