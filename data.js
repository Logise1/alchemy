const INITIAL_ELEMENTS = [
    { id: 'water', name: 'Water', emoji: '💧' },
    { id: 'fire', name: 'Fire', emoji: '🔥' },
    { id: 'earth', name: 'Earth', emoji: '🌍' },
    { id: 'wind', name: 'Wind', emoji: '💨' }
];

// Keys MUST be ids sorted alphabetically!
const RECIPES = {
    // Basic
    'earth+water': { id: 'mud', name: 'Mud', emoji: '💩' },
    'fire+water': { id: 'steam', name: 'Steam', emoji: '🌫️' },
    'earth+fire': { id: 'lava', name: 'Lava', emoji: '🌋' },
    'fire+wind': { id: 'smoke', name: 'Smoke', emoji: '💭' },
    'earth+wind': { id: 'dust', name: 'Dust', emoji: '🌫️' },
    'water+wind': { id: 'wave', name: 'Wave', emoji: '🌊' },

    // Level 2
    'lava+water': { id: 'stone', name: 'Stone', emoji: '🪨' },
    'fire+mud': { id: 'brick', name: 'Brick', emoji: '🧱' }, // f < m
    'smoke+water': { id: 'fog', name: 'Fog', emoji: '🌁' },
    'earth+steam': { id: 'geyser', name: 'Geyser', emoji: '⛲' },
    'dust+fire': { id: 'gunpowder', name: 'Gunpowder', emoji: '🧨' },

    // Level 3
    'stone+wind': { id: 'sand', name: 'Sand', emoji: '🏖️' },
    'brick+brick': { id: 'wall', name: 'Wall', emoji: '🧗' },
    'fire+sand': { id: 'glass', name: 'Glass', emoji: '🥃' }, // f < s
    'water+water': { id: 'lake', name: 'Lake', emoji: '🏞️' },
    'fire+fire': { id: 'energy', name: 'Energy', emoji: '⚡' }, // Changed from volcano for utility
    'wind+wind': { id: 'tornado', name: 'Tornado', emoji: '🌪️' },
    'earth+earth': { id: 'mountain', name: 'Mountain', emoji: '⛰️' },

    // Level 4+
    'lake+water': { id: 'ocean', name: 'Ocean', emoji: '🌊' },
    'fire+ocean': { id: 'salt', name: 'Salt', emoji: '🧂' }, // f < o
    'fire+steam': { id: 'engine', name: 'Engine', emoji: '🚂' }, // f < s
    'mud+sand': { id: 'clay', name: 'Clay', emoji: '🏺' }, // m < s
    'clay+fire': { id: 'pottery', name: 'Pottery', emoji: '⚱️' }, // c < f
    'stone+stone': { id: 'boulder', name: 'Boulder', emoji: '🪨' },

    // Life
    'earth+energy': { id: 'life', name: 'Life', emoji: '🧬' },
    'life+mud': { id: 'bacteria', name: 'Bacteria', emoji: '🦠' },
    'bacteria+water': { id: 'plankton', name: 'Plankton', emoji: '🦐' },
    'earth+life': { id: 'human', name: 'Human', emoji: '🧍' },

    // Complex
    'fire+stone': { id: 'metal', name: 'Metal', emoji: '🤘' }, // f < s
    'metal+steam': { id: 'train', name: 'Train', emoji: '🚆' },
    'lake+life': { id: 'fish', name: 'Fish', emoji: '🐟' },
    'fish+water': { id: 'aquarium', name: 'Aquarium', emoji: '🐠' },
    'human+metal': { id: 'tool', name: 'Tool', emoji: '🛠️' },
    'human+tool': { id: 'engineer', name: 'Engineer', emoji: '👷' },
};

const EXTRA_RECIPES = [
    { inputs: ['water', 'earth'], result: { id: 'plant', name: 'Plant', emoji: '🌱' } },
    { inputs: ['plant', 'water'], result: { id: 'algae', name: 'Algae', emoji: '🌿' } },
    { inputs: ['plant', 'fire'], result: { id: 'ash', name: 'Ash', emoji: '⚱️' } },
    { inputs: ['plant', 'wind'], result: { id: 'dandelion', name: 'Dandelion', emoji: '🌼' } },
    { inputs: ['plant', 'earth'], result: { id: 'tree', name: 'Tree', emoji: '🌳' } },
    { inputs: ['tree', 'tree'], result: { id: 'forest', name: 'Forest', emoji: '🌲' } },
    { inputs: ['forest', 'fire'], result: { id: 'charcoal', name: 'Charcoal', emoji: '🌑' } },
    { inputs: ['ash', 'water'], result: { id: 'lye', name: 'Lye', emoji: '🧪' } },
    { inputs: ['sand', 'glass'], result: { id: 'hourglass', name: 'Hourglass', emoji: '⏳' } },
    { inputs: ['glass', 'metal'], result: { id: 'mirror', name: 'Mirror', emoji: '🪞' } },
    { inputs: ['metal', 'energy'], result: { id: 'electricity', name: 'Electricity', emoji: '🔌' } },
    { inputs: ['stone', 'metal'], result: { id: 'blade', name: 'Blade', emoji: '🗡️' } },
    { inputs: ['blade', 'wood'], result: { id: 'sword', name: 'Sword', emoji: '⚔️' } },
    { inputs: ['tree', 'tool'], result: { id: 'wood', name: 'Wood', emoji: '🪵' } },
    { inputs: ['human', 'fire'], result: { id: 'fireman', name: 'Fireman', emoji: '👨‍🚒' } },
    { inputs: ['human', 'plant'], result: { id: 'farmer', name: 'Farmer', emoji: '👨‍🌾' } },
    { inputs: ['farmer', 'earth'], result: { id: 'field', name: 'Field', emoji: '🚜' } },
    { inputs: ['farmer', 'field'], result: { id: 'wheat', name: 'Wheat', emoji: '🌾' } },
    { inputs: ['wheat', 'stone'], result: { id: 'flour', name: 'Flour', emoji: '🥡' } },
    { inputs: ['flour', 'water'], result: { id: 'dough', name: 'Dough', emoji: '🥯' } },
    { inputs: ['dough', 'fire'], result: { id: 'bread', name: 'Bread', emoji: '🍞' } },
];

function getResult(id1, id2) {
    // 1. Check direct dictionary (sorted)
    const key = [id1, id2].sort().join('+');
    if (RECIPES[key]) return RECIPES[key];

    // 2. Check list (inputs unsorted in definition, but sorted for check)
    // The previous implementation of getResult for array was:
    // const rInputs = [...r.inputs].sort().join('+');
    // return rInputs === key;
    // This is robust.

    const match = EXTRA_RECIPES.find(r => {
        const rInputs = [...r.inputs].sort().join('+');
        return rInputs === key;
    });

    if (match) return match.result;

    return null;
}
