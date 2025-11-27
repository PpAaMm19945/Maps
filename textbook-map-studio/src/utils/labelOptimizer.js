// Simple simulated annealing / greedy approach to label placement
// We only have 4 discrete positions: top, bottom, left, right

const POSITIONS = ['top', 'bottom', 'left', 'right'];

// Approximate dimensions in degrees (very rough, assumes small area)
// In a real app we'd project to pixels, but for this MVP we'll work in lat/lng
// assuming a standard zoom level.
const LABEL_OFFSET = 0.002; // Distance from point
const LABEL_WIDTH = 0.015;  // Approx width of label
const LABEL_HEIGHT = 0.005; // Approx height of label

const getLabelRect = (feature, position) => {
    const [lng, lat] = feature.geometry.coordinates;

    let cx = lng;
    let cy = lat;

    switch (position) {
        case 'top': cy += LABEL_OFFSET; break;
        case 'bottom': cy -= LABEL_OFFSET; break;
        case 'left': cx -= LABEL_OFFSET; break;
        case 'right': cx += LABEL_OFFSET; break;
    }

    return {
        minX: cx - LABEL_WIDTH / 2,
        maxX: cx + LABEL_WIDTH / 2,
        minY: cy - LABEL_HEIGHT / 2,
        maxY: cy + LABEL_HEIGHT / 2
    };
};

const intersect = (r1, r2) => {
    return !(r2.minX > r1.maxX ||
        r2.maxX < r1.minX ||
        r2.minY > r1.maxY ||
        r2.maxY < r1.minY);
};

export const optimizeLabels = (features) => {
    // Clone features to avoid mutating state directly
    const optimized = JSON.parse(JSON.stringify(features));

    // Sort by importance? For now just random or input order

    for (let i = 0; i < optimized.length; i++) {
        const f1 = optimized[i];
        let bestPos = f1.properties.labelPosition || 'top';
        let minCollisions = Infinity;

        // Try all positions for this feature
        for (const pos of POSITIONS) {
            let collisions = 0;
            const rect1 = getLabelRect(f1, pos);

            // Check against all other features (optimized so far or original)
            for (let j = 0; j < optimized.length; j++) {
                if (i === j) continue;
                const f2 = optimized[j];
                // Use f2's current assigned position
                const rect2 = getLabelRect(f2, f2.properties.labelPosition || 'top');

                if (intersect(rect1, rect2)) {
                    collisions++;
                }
            }

            if (collisions < minCollisions) {
                minCollisions = collisions;
                bestPos = pos;
            }

            // If 0 collisions, take it immediately
            if (collisions === 0) break;
        }

        f1.properties.labelPosition = bestPos;
    }

    return optimized;
};
