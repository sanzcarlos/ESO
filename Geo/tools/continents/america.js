"use strict";

/* Configuración de América para build-continent.js.
   Lugares de la hoja "Geographical features of America". Coordenadas [lon, lat]; tol = radio aceptado en km.
   Los ríos, cordilleras y mares se definen como líneas (varios puntos); lo puntual, con un solo punto. */

module.exports = {
  prefix: "america",
  title: "América",
  center: [-90, 15],
  view: [[-170, -12], [-58, 84]],
  width: 4400,
  places: [
    // Océanos y mares
    { name: "Arctic Ocean", cat: "W", tol: 450, pts: [[-150, 76], [-135, 79]] },
    { name: "Atlantic Ocean", cat: "W", tol: 800, pts: [[-45, 30], [-40, 10], [-30, -10]] },
    { name: "Pacific Ocean", cat: "W", tol: 900, pts: [[-130, 20], [-125, 0], [-110, -25]] },
    { name: "Bering Sea", cat: "W", tol: 250, pts: [[-172, 59], [-170, 62]] },
    { name: "Beaufort Sea", cat: "W", tol: 220, pts: [[-148, 72], [-132, 71.5]] },
    { name: "Labrador Sea", cat: "W", tol: 250, pts: [[-55, 60], [-52, 56.5]] },
    { name: "Caribbean Sea", cat: "W", tol: 300, pts: [[-84, 15], [-75, 14], [-66, 14.5]] },

    // Lagos y ríos
    { name: "Colorado River", cat: "R", tol: 90, pts: [[-105.8, 40.4], [-108.6, 39], [-109.5, 38.6], [-110.4, 37.2], [-111.6, 36.9], [-112.6, 36.1], [-114.1, 36.1], [-114.7, 36], [-114.6, 34.7], [-114.7, 33.4], [-114.7, 32.6]] },
    { name: "Río de la Plata", cat: "R", tol: 100, water: true, pts: [[-58.3, -34.4], [-57.3, -34.7], [-56.2, -35]] },
    { name: "Amazon River", cat: "R", tol: 110, pts: [[-73.5, -4.4], [-71.5, -4], [-69.9, -4.2], [-67, -3.1], [-64, -3.4], [-61, -3.5], [-59, -3.1], [-57, -2.5], [-55, -2.1], [-52.7, -1.6]] },
    { name: "Orinoco River", cat: "R", tol: 100, pts: [[-67.6, 5.6], [-67.4, 6.2], [-67, 7], [-66.2, 7.6], [-65, 7.9], [-63.55, 8.13], [-62.4, 8.5], [-61.6, 8.6]] },
    { name: "Mississippi River", cat: "R", tol: 90, pts: [[-95.2, 47.2], [-93.2, 45], [-90.65, 42.5], [-90.58, 41.5], [-91.4, 39.9], [-90.2, 38.6], [-89.15, 37], [-90.07, 35.1], [-90.9, 32.3], [-91.2, 30.45], [-90.1, 29.95], [-89.6, 29.3]] },
    { name: "Mackenzie River", cat: "R", tol: 90, pts: [[-117.6, 61.35], [-121.3, 61.9], [-126.8, 65.3], [-128.6, 66.25], [-133.7, 67.45], [-134.5, 68.3], [-135.5, 69.2]] },
    { name: "Lake Titicaca", cat: "R", tol: 90, pts: [[-69.6, -15.6], [-69.3, -16]] },
    { name: "Lake Superior", cat: "R", tol: 110, pts: [[-89, 48.1], [-87.5, 47.7], [-85.5, 47.1]] },
    { name: "Lake Michigan", cat: "R", tol: 70, pts: [[-87.4, 42.3], [-87, 44]] },
    { name: "Lake Huron", cat: "R", tol: 80, pts: [[-82.4, 44], [-82, 45]] },
    { name: "Lake Erie", cat: "R", tol: 60, pts: [[-82.8, 41.8], [-80.5, 42.3]] },
    { name: "Lake Ontario", cat: "R", tol: 60, pts: [[-79, 43.6], [-76.8, 43.8]] },

    // Relieve
    { name: "Great Plains", cat: "M", tol: 250, region: /^GREAT PLAINS/, pts: [[-104, 48], [-101, 42], [-100, 37]] },
    { name: "Rocky Mountains", cat: "M", tol: 150, region: /^ROCKY MOUNTAINS/, pts: [[-118, 54.5], [-115.5, 51], [-113.5, 48], [-110.5, 44.5], [-107, 40], [-105.8, 37]] },
    { name: "Sierra Madre Oriental", cat: "M", tol: 120, region: /SIERRA MADRE ORIENTAL/, pts: [[-101, 26.5], [-99.7, 24], [-98.8, 21.5]] },
    { name: "Sierra Madre Occidental", cat: "M", tol: 120, region: /SIERRA MADRE OCCIDENTAL/, pts: [[-108.5, 29.5], [-107.5, 26.5], [-105.5, 24], [-104.5, 22]] },
    { name: "Andes Mountain Range", cat: "M", tol: 70, region: /^ANDES$/, pts: [[-72, 8], [-75, 4], [-78, -1], [-77, -9], [-72, -14], [-68, -20], [-69.8, -29], [-70.9, -32.2], [-71.1, -34], [-71.5, -38], [-72, -47], [-72.8, -51.5]] },
    { name: "Appalachian Mountains", cat: "M", tol: 120, region: /APPALACHIAN/, pts: [[-83.5, 35.5], [-80.5, 37.3], [-77.5, 40], [-74.5, 41.8], [-72.5, 43.5]] },
    { name: "Brazilian Plateau", cat: "M", tol: 200, region: /BRAZILIAN HIGHLANDS/, pts: [[-47, -14], [-46, -18], [-47, -22]] },
    { name: "Patagonia", cat: "M", tol: 250, region: /^PATAGONIA$/, pts: [[-68, -41], [-69, -45], [-70, -49]] },
    { name: "Pampa", cat: "M", tol: 250, region: /^PAMPAS$/, pts: [[-62.5, -34], [-63.5, -36]] },
    { name: "Mount McKinley", cat: "M", tol: 70, peak: "Denali", pts: [[-151, 63.07]] },
    { name: "Aconcagua", cat: "M", tol: 70, peak: "Aconcagua", pts: [[-70, -32.65]] },

    // Costas
    { name: "Gulf of Mexico", cat: "C", tol: 300, water: true, pts: [[-93, 25], [-90, 26], [-87, 25]] },
    { name: "Gulf of Alaska", cat: "C", tol: 250, water: true, pts: [[-145, 58], [-142, 57], [-148, 56]] },
    { name: "Cape Horn", cat: "C", tol: 60, water: true, pts: [[-67.27, -55.98]] },
    { name: "Gulf of Panamá", cat: "C", tol: 80, water: true, pts: [[-79.4, 8]] },
    { name: "Hudson Bay", cat: "C", tol: 300, water: true, pts: [[-88, 59], [-84, 60], [-82, 57]] },
    { name: "Alaska Peninsula", cat: "C", tol: 120, region: /ALASKA PENINSULA/, pts: [[-157.5, 57], [-160.5, 55.8], [-162.4, 55.2]] },
    { name: "California Peninsula", cat: "C", tol: 150, region: /BAJA CALIFORNIA/, pts: [[-115.5, 30], [-113, 27], [-110.8, 24.3]] },
    { name: "Labrador Peninsula", cat: "C", tol: 300, region: /UNGAVA/, pts: [[-72, 58.5], [-70, 57]] },
    { name: "Florida Peninsula", cat: "C", tol: 90, region: /^FLORIDA$/, pts: [[-82, 29.5], [-81.2, 27.5]] },
    { name: "Yucatán Peninsula", cat: "C", tol: 150, region: /YUCAT/, pts: [[-89.5, 20.5], [-88.5, 19]] },

    // Islas
    { name: "Groenlandia", cat: "I", tol: 400, region: /^GREENLAND$/, pts: [[-42, 75], [-40, 68], [-45, 64]] },
    { name: "Victoria Island", cat: "I", tol: 150, region: /VICTORIA ISLAND/, pts: [[-114, 71], [-106, 70.5], [-103, 69.8]] },
    { name: "Baffin Island", cat: "I", tol: 200, region: /BAFFIN ISLAND/, pts: [[-78, 71], [-72, 68.5], [-68, 65.5]] },
    { name: "Terranova", cat: "I", tol: 100, region: /NEWFOUNDLAND/, pts: [[-57.5, 49.3], [-55.7, 48.6]] },
    { name: "Long Island", cat: "I", tol: 45, pts: [[-73.4, 40.75], [-72.3, 40.95]] },
    { name: "Malvinas Islands", cat: "I", tol: 100, region: /FALKLAND/, pts: [[-60, -51.7], [-58.5, -51.8]] },
    { name: "Cuba", cat: "I", tol: 100, region: /^CUBA$/, pts: [[-82.4, 23], [-80, 22], [-77, 20.8]] },
    { name: "La Española", cat: "I", tol: 80, region: /HISPANIOLA/, pts: [[-72.5, 19.1], [-70.2, 19]] },
    { name: "Jamaica", cat: "I", tol: 60, region: /^Jamaica$/, pts: [[-77.3, 18.15]] },
    { name: "Galápagos Islands", cat: "I", tol: 150, pts: [[-91, -0.5], [-90.4, -0.6]] },

    // Otros
    { name: "Panama Canal", cat: "C", tol: 45, water: true, pts: [[-79.9, 9.35], [-79.55, 8.95]] },
    { name: "Atacama Desert", cat: "D", tol: 150, region: /ATACAMA/, pts: [[-69.5, -21], [-69.5, -25]] },
    { name: "Strait of Magellan", cat: "C", tol: 50, water: true, pts: [[-69.5, -52.5], [-70.8, -53.3], [-72, -53.6], [-74, -52.4]] },
  ],
};
