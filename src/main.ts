const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

ctx.fillStyle = "white";

const width = canvas.width;
const height = canvas.height;

type Surface = (x: number, y: number) => number;

// surface bounds and increment
const X_MIN = -5, X_MAX = 5;
const Y_MIN = -5, Y_MAX = 5;
let DY = 0.1;

// canvasX [0, width-1]
function columnToRangeX(canvasX: number): number {
    return X_MIN + (canvasX / (width - 1)) * (X_MAX - X_MIN);
}

let Z_SCALE = 160;
let DEPTH_SCALE = 40;
const BASE_Y = height - 80;

// calculate y coordinate in canvas
function toCanvasY(y: number, z: number): number {
    return Math.round(BASE_Y - z * Z_SCALE - (y - Y_MIN) * DEPTH_SCALE);
}

function drawPixel(sx: number, sy: number) {
    ctx.fillRect(sx, sy, 1, 1);
}

// main function
function draw(surfaces: Surface[]) {
    ctx.clearRect(0, 0, width, height);

    // upper and lower floating horizons
    const up = new Int32Array(width).fill(height - 1);
    const down = new Int32Array(width).fill(0);

    for (let y = Y_MIN; y <= Y_MAX; y += DY) {
        for (let i = 0; i < surfaces.length; i ++) {
            const fn = surfaces[i];
            for (let xCanvas = 0; xCanvas < width; xCanvas ++) {
                let x = columnToRangeX(xCanvas);
                let z = fn(x, y);
                let yCanvas = toCanvasY(y, z);
                if (yCanvas < up[xCanvas]) {
                    drawPixel(xCanvas, yCanvas);
                    up[xCanvas] = yCanvas;
                }
                if (yCanvas > down[xCanvas]) {
                    drawPixel(xCanvas, yCanvas);
                    down[xCanvas] = yCanvas;
                }
            }
        }
    }
}

// surfaces

const surface: Surface[] = [
    (x, y) => {
        return 2 * x * Math.sin(y);
    }
];

// generated
const surface2: Surface[] = [
    (x, y) => {
        const r = Math.hypot(x, y);
        return 3 * Math.sin(r) / (r === 0 ? 1 : r);
    }
];

const surface3: Surface[] = [
    (x, y) => 1.5 * Math.sin(x) * Math.cos(y)
]

const surface4: Surface[] = [
    (x, y) =>
        3 * Math.exp(-((x - 2) ** 2 + (y - 2) ** 2) / 3) +
        2 * Math.exp(-((x + 2) ** 2 + (y + 1) ** 2) / 2) -
        1.5 * Math.exp(-(x ** 2 + y ** 2) / 4)
]

const surface5: Surface[] = [
    (x, y) => (x * x - y * y) / 10
]

const surface6: Surface[] = [
    (x, y) => {
        const r = Math.hypot(x, y);
        return 2.5 * Math.cos(2 * r) * Math.exp(-r / 3);
    }
]
//


// user interface functions

const scene: Surface[] = [
    surface2[0],
    (x, y) => 0.3 * x + 0.2 * y - 0.5
]

const options: Surface[][] = [surface, surface2, surface3, surface4, surface5, surface6, scene];

const select = document.getElementById("options") as HTMLSelectElement;
const display = document.getElementById("show") as HTMLButtonElement;

let currentSurfaces: Surface[] = surface;

display.addEventListener("click", () => {
    const selectedOptions = Array.from(select.selectedOptions);

    const surfaces: Surface[] = [];
    selectedOptions.forEach(option => {
        surfaces.push(...options[Number(option.value)]);
    });

    currentSurfaces = surfaces;
    draw(currentSurfaces);
});

const formulaInput = document.getElementById("formula") as HTMLInputElement;
const addButton = document.getElementById("add") as HTMLButtonElement;

// add your own function
addButton.addEventListener("click", () => {
    const expr = formulaInput.value.trim();
    if (expr === "") return;

    let fn: Surface;
    try {
        fn = new Function("x", "y", `with (Math) { return ${expr}; }`) as Surface;

        const test = fn(0, 0);
        if (typeof test !== "number") throw new Error("rezultāts nav skaitlis");
    } catch (e) {
        alert("Nederīga formula: " + e);
        return;
    }
    // add to option
    const index = options.length;
    options.push([fn]);

    const opt = document.createElement("option");
    opt.value = String(index);
    opt.textContent = "z = " + expr;
    select.appendChild(opt);

    currentSurfaces = [fn];
    draw(currentSurfaces);
});


// scale changing
const zScaleInput = document.getElementById("zScale") as HTMLInputElement;
const depthScaleInput = document.getElementById("depthScale") as HTMLInputElement;
const zScaleValue = document.getElementById("zScaleValue")!;
const depthScaleValue = document.getElementById("depthScaleValue")!;

zScaleInput.addEventListener("input", () => {
    Z_SCALE = Number(zScaleInput.value);
    zScaleValue.textContent = zScaleInput.value;
    draw(currentSurfaces);
});

depthScaleInput.addEventListener("input", () => {
    DEPTH_SCALE = Number(depthScaleInput.value);
    depthScaleValue.textContent = depthScaleInput.value;
    draw(currentSurfaces);
});

draw(currentSurfaces);
