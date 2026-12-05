"use strict";

/* Configuración de África para build-continent.js.
   Lugares de la hoja "Geographical features of Africa". Coordenadas [lon, lat]; tol = radio aceptado en km.
   Los ríos, cordilleras y mares se definen como líneas (varios puntos); lo puntual, con un solo punto. */

module.exports = {
  prefix: "africa",
  title: "África",
  center: [20, 2],
  view: [[-26, 62], [-37, 40]],
  width: 4400,
  // Solapamientos intencionados (el lago es el propio río embalsado): no cuentan como problema
  overlaps: [["Lake Nasser", "Nile River"]],
  places: [
    // Océanos y mares
    { name: "Atlantic Ocean", cat: "W", tol: 900, pts: [[-20, 22], [-16, 0], [-10, -18], [0, -33]] },
    { name: "Indian Ocean", cat: "W", tol: 500, pts: [[52, -30], [57, -32]] },
    { name: "Mediterranean Sea", cat: "W", tol: 400, pts: [[5, 38.5], [12, 36], [20, 34], [28, 33.5]] },
    { name: "Red Sea", cat: "W", tol: 150, pts: [[34, 27], [37, 22], [38.8, 18], [41.5, 14]] },

    // Lagos y ríos
    { name: "Niger River", cat: "R", tol: 110, pts: [[-10.7, 9.1], [-8.5, 11.7], [-7.5, 12.9], [-6.2, 13.5], [-4.5, 14.3], [-3.9, 15.2], [-3.2, 16.4], [-0.4, 16.9], [0.5, 15.5], [1.8, 13.7], [2.4, 13], [3.4, 11.9], [4.7, 10.6], [5.4, 8.9], [6.4, 8.5], [6.7, 7.8], [6.5, 5.5]] },
    { name: "Congo River", cat: "R", tol: 110, pts: [[26.9, -5.6], [26, -4.1], [25.9, -2.8], [25.5, -0.8], [25.5, 0.1], [24.3, 0.8], [23.2, 1.7], [21.5, 2.1], [19.1, 1.5], [18.2, 0.1], [17.2, -1], [16.4, -1.9], [16.2, -3], [15.5, -4.1], [14.5, -4.9], [13.8, -5.3], [13.1, -5.9]] },
    { name: "Orange River", cat: "R", tol: 90, pts: [[28.7, -29.6], [27.4, -30.35], [25.5, -30.6], [24.7, -29.95], [23.6, -29.1], [22, -28.9], [21.2, -28.45], [19.5, -28.55], [18.1, -28.87], [17.1, -28.1], [16.5, -28.6]] },
    { name: "Zambezi River", cat: "R", tol: 110, pts: [[24.3, -11.4], [22.7, -12.1], [22.9, -13.3], [23.2, -14], [23, -15.1], [23.3, -16.3], [24.1, -17.1], [24.7, -17.5], [25.9, -17.9], [27, -18], [28.2, -16.7], [28.9, -16], [30, -15.65], [31.5, -15.65], [32.7, -15.6], [33.6, -16.15], [34.5, -16.8], [35.3, -17.6], [36, -18.3], [36.25, -18.5]] },
    { name: "Nile River", cat: "R", tol: 110, pts: [[33.2, 0.4], [32, 3.6], [31.6, 4.2], [31.7, 5.4], [31.1, 6.8], [30.5, 7.6], [30.3, 8.5], [30.8, 9.5], [31.5, 9.4], [32.2, 10], [32.7, 11.4], [32.7, 12.5], [32.6, 13.8], [32.5, 15.6], [32.9, 16.5], [33.7, 17], [33.9, 18], [33.5, 19.2], [32.5, 19.1], [31.5, 18.1], [30.7, 18.4], [30.4, 19.9], [30.5, 20.7], [31.1, 21.6], [32, 22.7], [32.9, 23.9], [32.8, 25.2], [32.3, 26.1], [31.7, 26.6], [31.3, 27.1], [30.8, 28.3], [31.2, 29.3], [31.2, 30.1], [31, 31]] },
    { name: "Lake Chad", cat: "R", tol: 130, pts: [[14.5, 13.06]] },
    { name: "Lake Malawi", cat: "R", tol: 90, pts: [[34.25, -10], [34.5, -12], [34.86, -14]] },
    { name: "Lake Tanganyika", cat: "R", tol: 100, pts: [[29.27, -4], [29.49, -6], [30.68, -8]] },
    { name: "Lake Victoria", cat: "R", tol: 130, pts: [[32.96, -1.18]] },
    { name: "Lake Nasser", cat: "R", tol: 80, pts: [[31.87, 22.5], [32.9, 23.3]] },
    { name: "Lake Turkana", cat: "R", tol: 90, pts: [[35.95, 3.7], [36.2, 3.0]] },

    // Relieve
    { name: "Atlas Mountains", cat: "M", tol: 150, region: /ATLAS/, pts: [[-8.5, 30.8], [-5.5, 32], [-2.5, 33], [1.5, 34.4], [5.5, 35], [8.5, 35.7]] },
    { name: "Tibesti Mountains", cat: "M", tol: 180, region: /TIBESTI/, pts: [[18.2, 20.4]] },
    { name: "Drakensberg Mountains", cat: "M", tol: 100, region: /DRAKENSBERG/, pts: [[28.3, -30.9], [29.2, -29.3], [29.5, -28.5], [30, -27.2], [30.3, -25.5]] },
    { name: "Ethiopian Massif", cat: "M", tol: 230, region: /ETHIOPIAN HIGHLANDS/, pts: [[37.8, 12.5], [38.7, 10], [39.5, 8]] },
    { name: "Niger Basin", cat: "M", tol: 200, pts: [[-1.5, 14.7]] },
    { name: "Rift Valley", cat: "M", tol: 120, region: /GREAT RIFT VALLEY/, pts: [[36.4, 1], [36.1, -0.5], [36, -3]] },
    { name: "Mount Kilimanjaro", cat: "M", tol: 70, peak: "Kilimanjaro", pts: [[37.35, -3.08]] },
    { name: "Ahaggar Mountains", cat: "M", tol: 160, region: /AHAGGAR MTS/, pts: [[5.6, 23.3]] },
    { name: "Chad Basin", cat: "M", tol: 300, pts: [[17.5, 15.5]] },
    { name: "Congo Basin", cat: "M", tol: 300, region: /CONGO BASIN/, pts: [[22.5, -2.5]] },

    // Costas
    { name: "Mozambique Channel", cat: "C", tol: 300, water: true, pts: [[42.5, -15], [41, -18.5], [40, -22]] },
    { name: "Cape of Good Hope", cat: "C", tol: 80, pts: [[18.45, -34.25]] },
    { name: "Gulf of Guinea", cat: "C", tol: 300, water: true, pts: [[-3, 3.5], [3, 3], [7, 2]] },
    { name: "Gulf of Aden", cat: "C", tol: 150, water: true, pts: [[43.5, 12.2], [47, 12.5], [50, 12.5]] },
    { name: "Somali Peninsula", cat: "C", tol: 230, region: /SOMALI PENINSULA/, pts: [[46, 4], [47.5, 7.5], [49.5, 9.5]] },

    // Desiertos
    { name: "Namib Desert", cat: "D", tol: 140, region: /NAMIB/, pts: [[14, -19.5], [14.8, -23.5], [15.5, -26.8]] },
    { name: "Kalahari Desert", cat: "D", tol: 350, region: /KALAHARI/, pts: [[21.5, -22], [23.5, -24.5]] },
    { name: "Sahara Desert", cat: "D", tol: 600, region: /^SAHARA$/, pts: [[-9, 21], [-2, 24.5]] },
    { name: "Libyan Desert", cat: "D", tol: 350, region: /^LIBYAN DESERT/, pts: [[25.5, 26.5]] },

    // Islas
    { name: "Madagascar", cat: "I", tol: 230, region: /^MADAGASCAR$/, pts: [[49, -13.5], [48, -17.5], [46.5, -21.5], [45.5, -24.5]] },
    { name: "Mauritius", cat: "I", tol: 80, pts: [[57.55, -20.25]] },
    { name: "Seychelles", cat: "I", tol: 110, pts: [[55.5, -4.7]] },
  ],
};
