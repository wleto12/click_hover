$('.hilang').click(function() {
    $('#target').fadeOut('normal');
});

$('.muncul').click(function() {
    $('#target').fadeIn('normal');
});

$('.fd-to').click(function() {
    $('#target').fadeTo('fast', 0.5);
});

$('.fd-to1').click(function() {
    $('#target').fadeTo(1000, 1);
});

let tetrisMergeBackground = null;

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function generateRandomPieces(cols, rows) {
    const minSize = 2;
    const maxPieces = randomInt(12, 18);
    let regions = [{ col: 1, row: 1, w: cols, h: rows }];

    while (regions.length < maxPieces) {
        const splittable = regions
            .map((region, index) => ({ region, index }))
            .filter(({ region }) => region.w >= minSize * 2 || region.h >= minSize * 2);

        if (!splittable.length) break;

        const { region, index } = splittable[randomInt(0, splittable.length - 1)];
        const canSplitVertically = region.w >= minSize * 2;
        const canSplitHorizontally = region.h >= minSize * 2;

        let splitDirection = null;
        if (canSplitVertically && canSplitHorizontally) {
            splitDirection = Math.random() > 0.5 ? 'vertical' : 'horizontal';
        } else if (canSplitVertically) {
            splitDirection = 'vertical';
        } else {
            splitDirection = 'horizontal';
        }

        let first;
        let second;

        if (splitDirection === 'vertical') {
            const splitAt = randomInt(minSize, region.w - minSize);
            first = {
                col: region.col,
                row: region.row,
                w: splitAt,
                h: region.h,
            };
            second = {
                col: region.col + splitAt,
                row: region.row,
                w: region.w - splitAt,
                h: region.h,
            };
        } else {
            const splitAt = randomInt(minSize, region.h - minSize);
            first = {
                col: region.col,
                row: region.row,
                w: region.w,
                h: splitAt,
            };
            second = {
                col: region.col,
                row: region.row + splitAt,
                w: region.w,
                h: region.h - splitAt,
            };
        }

        regions.splice(index, 1, first, second);
    }

    return shuffle(regions).map((region, index) => ({
        ...region,
        type: ['i', 'o', 'j', 't', 's', 'z', 'l'][index % 7],
    }));
}

function initTetrisGrid() {
    const grid = document.querySelector('.tetris-grid[data-tetris]');
    if (!grid) return;

    // Reset any previous content and merge state.
    grid.innerHTML = '';
    tetrisMergeBackground = null;

    const COLS = 10;
    const ROWS = 20;

    // Fill background grid (200 cells).
    const frag = document.createDocumentFragment();
    for (let i = 0; i < COLS * ROWS; i += 1) {
        const cell = document.createElement('div');
        cell.className = 'tetris-cell';
        frag.appendChild(cell);
    }
    grid.appendChild(frag);

    // Random color palette for this init.
    const palette = [
        '#f97316', '#22c55e', '#0ea5e9',
        '#eab308', '#10b981', '#7c3aed',
        '#ef4444', '#14b8a6', '#ec4899',
    ];
    const randomColor = () => palette[Math.floor(Math.random() * palette.length)];

    // Generate a new full-board layout on every init/restart.
    const pieces = generateRandomPieces(COLS, ROWS);

    for (const p of pieces) {
        const el = document.createElement('div');
        el.className = `piece piece-${p.type}`;
        el.style.gridColumn = `${p.col} / span ${p.w}`;
        el.style.gridRow = `${p.row} / span ${p.h}`;
        // Assign a random solid color on each init/restart.
        el.style.backgroundColor = randomColor();

        el.addEventListener('click', () => {
            if (!tetrisMergeBackground) {
                const cs = window.getComputedStyle(el);
                tetrisMergeBackground = cs.backgroundColor;
            }

            // Only change the color of pieces the mouse actually passes over.
            el.style.backgroundColor = tetrisMergeBackground;
        });

        grid.appendChild(el);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initTetrisGrid();

    const restartButton = document.querySelector('.tetris-restart');
    if (restartButton) {
        restartButton.addEventListener('click', () => {
            initTetrisGrid();
        });
    }
});
