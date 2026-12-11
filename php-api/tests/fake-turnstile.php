<?php
// Stand-in for Cloudflare's siteverify endpoint, used only by the local tests.
// Tokens "pass-<action>" succeed with that action; anything else fails.
declare(strict_types=1);

header('Content-Type: application/json');
$token = (string) ($_POST['response'] ?? '');
$secret = (string) ($_POST['secret'] ?? '');

if ($secret !== 'test-secret' || !str_starts_with($token, 'pass-')) {
    echo json_encode(['success' => false, 'error-codes' => ['invalid-input-response']]);
    exit;
}
echo json_encode(['success' => true, 'action' => substr($token, 5), 'hostname' => 'localhost']);
