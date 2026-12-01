<?php
/**
 * AISPN Multi-Visitor Cloud Binder & Global Pull Feed API
 * Persists each visitor's ripped card binder across sessions & devices,
 * supports smart cross-device merging, and tracks global community pulls.
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$storageDir = __DIR__ . '/binders';
if (!is_dir($storageDir)) {
    @mkdir($storageDir, 0755, true);
}

$rarityRank = [
    'BASE CHROME' => 1,
    'CYBER REFRACTOR' => 2,
    '1/1 SUPERFRACTOR' => 3
];

function sanitize_vault_id($raw) {
    $clean = preg_replace('/[^A-Z0-9_-]/', '', strtoupper(trim((string)$raw)));
    if (strlen($clean) < 3) {
        return '';
    }
    return substr($clean, 0, 32);
}

function load_json_file($path, $default = []) {
    if (!file_exists($path)) {
        return $default;
    }
    $raw = @file_get_contents($path);
    if (!$raw) {
        return $default;
    }
    $data = @json_decode($raw, true);
    return is_array($data) ? $data : $default;
}

function save_json_file($path, $data) {
    $fp = @fopen($path, 'c+');
    if (!$fp) {
        return false;
    }
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return true;
}

$globalPath = $storageDir . '/_global_stats.json';
$globalStats = load_json_file($globalPath, [
    'totalPacksGlobal' => 0,
    'totalSuperfractorsGlobal' => 0,
    'totalCollectors' => 0,
    'recentPulls' => []
]);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $vaultId = sanitize_vault_id($_GET['vault'] ?? '');
    $vaultData = [
        'vaultId' => $vaultId,
        'packsOpened' => 0,
        'binder' => new stdClass(),
        'updatedAt' => null
    ];

    if ($vaultId !== '') {
        $vaultFile = $storageDir . '/vault_' . $vaultId . '.json';
        if (file_exists($vaultFile)) {
            $loaded = load_json_file($vaultFile, []);
            $vaultData['packsOpened'] = (int)($loaded['packsOpened'] ?? 0);
            $vaultData['binder'] = !empty($loaded['binder']) ? $loaded['binder'] : new stdClass();
            $vaultData['updatedAt'] = $loaded['updatedAt'] ?? null;
        }
    }

    echo json_encode([
        'ok' => true,
        'vault' => $vaultData,
        'global' => $globalStats
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid JSON body']);
        exit;
    }

    $vaultId = sanitize_vault_id($input['vaultId'] ?? '');
    if ($vaultId === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Vault ID must be 3-32 alphanumeric characters']);
        exit;
    }

    $mode = $input['mode'] ?? 'sync'; // 'rip' or 'sync'
    $clientBinder = is_array($input['binder'] ?? null) ? $input['binder'] : [];
    $clientPacks = max(0, (int)($input['packsOpened'] ?? 0));
    $recentPullsInput = is_array($input['newPulls'] ?? null) ? $input['newPulls'] : [];

    $vaultFile = $storageDir . '/vault_' . $vaultId . '.json';
    $isNewCollector = !file_exists($vaultFile);
    $existing = load_json_file($vaultFile, [
        'vaultId' => $vaultId,
        'packsOpened' => 0,
        'binder' => [],
        'updatedAt' => null
    ]);

    $serverBinder = is_array($existing['binder'] ?? null) ? $existing['binder'] : [];
    $serverPacks = (int)($existing['packsOpened'] ?? 0);

    // Smart merge: preserve highest count or add new pulls
    $mergedBinder = $serverBinder;
    foreach ($clientBinder as $cardId => $entry) {
        if (!is_string($cardId) || !is_array($entry)) continue;
        $cleanCardId = preg_replace('/[^a-zA-Z0-9_-]/', '', $cardId);
        if ($cleanCardId === '') continue;

        $cCount = max(1, (int)($entry['count'] ?? 1));
        $cRarity = $entry['bestRarity'] ?? 'BASE CHROME';
        if (!isset($rarityRank[$cRarity])) {
            $cRarity = 'BASE CHROME';
        }

        if (!isset($mergedBinder[$cleanCardId])) {
            $mergedBinder[$cleanCardId] = [
                'count' => $cCount,
                'bestRarity' => $cRarity
            ];
        } else {
            $sCount = (int)($mergedBinder[$cleanCardId]['count'] ?? 1);
            $sRarity = $mergedBinder[$cleanCardId]['bestRarity'] ?? 'BASE CHROME';
            $bestRarity = ($rarityRank[$cRarity] > ($rarityRank[$sRarity] ?? 1)) ? $cRarity : $sRarity;

            $mergedBinder[$cleanCardId] = [
                'count' => max($sCount, $cCount),
                'bestRarity' => $bestRarity
            ];
        }
    }

    $mergedPacks = ($mode === 'rip') ? max($serverPacks + 1, $clientPacks) : max($serverPacks, $clientPacks);

    $savedVault = [
        'vaultId' => $vaultId,
        'packsOpened' => $mergedPacks,
        'binder' => $mergedBinder,
        'updatedAt' => gmdate('c')
    ];
    save_json_file($vaultFile, $savedVault);

    // Update global community stats
    if ($isNewCollector) {
        $globalStats['totalCollectors'] = (int)($globalStats['totalCollectors'] ?? 0) + 1;
    }
    if ($mode === 'rip') {
        $globalStats['totalPacksGlobal'] = (int)($globalStats['totalPacksGlobal'] ?? 0) + 1;
        foreach ($recentPullsInput as $p) {
            $r = $p['rarity'] ?? 'BASE CHROME';
            $cName = substr(strip_tags((string)($p['cardName'] ?? 'Contender')), 0, 48);
            if ($r === '1/1 SUPERFRACTOR') {
                $globalStats['totalSuperfractorsGlobal'] = (int)($globalStats['totalSuperfractorsGlobal'] ?? 0) + 1;
            }
            if ($r === '1/1 SUPERFRACTOR' || $r === 'CYBER REFRACTOR') {
                array_unshift($globalStats['recentPulls'], [
                    'vaultTag' => substr($vaultId, 0, 10),
                    'cardName' => $cName,
                    'rarity' => $r,
                    'serial' => substr(strip_tags((string)($p['serial'] ?? '')), 0, 16),
                    'timestamp' => gmdate('H:i:s') . ' UTC'
                ]);
            }
        }
        $globalStats['recentPulls'] = array_slice($globalStats['recentPulls'], 0, 12);
    }
    save_json_file($globalPath, $globalStats);

    echo json_encode([
        'ok' => true,
        'vault' => [
            'vaultId' => $vaultId,
            'packsOpened' => $mergedPacks,
            'binder' => !empty($mergedBinder) ? $mergedBinder : new stdClass(),
            'updatedAt' => $savedVault['updatedAt']
        ],
        'global' => $globalStats
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);

