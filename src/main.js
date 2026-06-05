var canvas = document.getElementById("canvas");
var ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
var W = canvas.width;
var H = canvas.height;
// --- Peldošie horizonti ---
// Katrai ekrāna x kolonnai glabājam vienu ekrāna y vērtību.
// Ekrāna y ass aug uz leju, tāpēc:
//   "augstāk" = mazāks ekrāna y,  "zemāk" = lielāks ekrāna y.
//
// augšējais horizonts := visi pikseli no attēla apakšējās malas (ekrāna y = H - 1)
// apakšējais horizonts := visi pikseli no attēla augšējās malas (ekrāna y = 0)
var up = new Int32Array(W).fill(H - 1);
var down = new Int32Array(W).fill(0);
var surfaces = [
    function (x, y) {
        var r = Math.hypot(x, y);
        return 3 * Math.sin(r) / (r === 0 ? 1 : r);
    }
];
// --- Šķēluma plakņu sistēma: paralēlas plaknes y = const ---
var X_MIN = -5, X_MAX = 5; // virsmas apgabals pa x (platums)
var Y_MIN = -5, Y_MAX = 5; // virsmas apgabals pa y (dziļuma virziens)
var DY = 0.1; // solis starp šķēluma plaknēm
// Ekrāna kolonna sx (0..W-1) -> pasaules x (X_MIN..X_MAX).
// Lineāra interpolācija: sx = 0 atbilst X_MIN, sx = W-1 atbilst X_MAX.
function ekranaKolonnaUzPasaulesX(sx) {
    return X_MIN + (sx / (W - 1)) * (X_MAX - X_MIN);
}
// --- Projekcija uz ekrānu (slīpa paralēlā projekcija, skats no augšas) ---
var Z_SCALE = 60; // pikseļi uz vienu z vienību (augstuma mērogs)
var DEPTH_SCALE = 40; // par cik pikseļiem šķēle nobīdās augšup uz vienu y vienību
var BASE_Y = H - 80; // tuvākās šķēles (y = Y_MIN) z = 0 līmeņa ekrāna rinda
// Pasaules punkts (y, z) -> ekrāna rinda sy (kolonna jau ir zināma = sx).
// Lielāks z ceļ punktu augstāk (mazāks sy); lielāks dziļums y bīda
// visu šķēli augšup — tā rodas "skats no augšas".
function uzEkranaRindu(y, z) {
    return Math.round(BASE_Y - z * Z_SCALE - (y - Y_MIN) * DEPTH_SCALE);
}
function zimePikseli(sx, sy) {
    ctx.fillRect(sx, sy, 1, 1); // 1x1 pikselis
}
// Skats no augšas: skatītājs ir virs virsmas un skatās y pieaugšanas
// virzienā, tāpēc tuvākā plakne ir y = Y_MIN un plaknes apstaigā
// augošā secībā — no tuvākās uz tālāko.
function draw(surfaces) {
    ctx.clearRect(0, 0, W, H);
    up.fill(H - 1);
    down.fill(0);
    for (var y = Y_MIN; y <= Y_MAX; y += DY) {
        for (var i = 0; i < surfaces.length; i++) {
            var fn = surfaces[i];
            for (var x = 0; x < W; x++) {
                var xReal = ekranaKolonnaUzPasaulesX(x);
                var z = fn(xReal, y);
                var sy = uzEkranaRindu(y, z); // e = pikselis (x, sy)
                if (sy < up[x]) { // e ir augstāk par augšējo horizontu
                    zimePikseli(x, sy);
                    up[x] = sy;
                }
                if (sy > down[x]) { // e ir zemāk par apakšējo horizontu
                    zimePikseli(x, sy);
                    down[x] = sy;
                }
            }
        }
    }
}
draw(surfaces);
