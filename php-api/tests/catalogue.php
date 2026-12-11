<?php
/**
 * Catalogue (Module 3) tests: GET /v1/catalogue against the fake Moodle,
 * plus the bin/check-catalogue.php rebuild trigger. Run via tests/run-tests.sh.
 */
declare(strict_types=1);

$api = getenv('API_URL') ?: 'http://127.0.0.1:8090';
$logDir = getenv('TEST_LOG_DIR') ?: sys_get_temp_dir() . '/aaemi-api-test-logs';
$checkScript = dirname(__DIR__) . '/app/bin/check-catalogue.php';

$passed = 0;
$failed = 0;
function check(string $name, bool $ok, string $detail = ''): void
{
    global $passed, $failed;
    $ok ? $passed++ : $failed++;
    echo ($ok ? '  ✓ ' : '  ✗ ') . $name . (!$ok && $detail !== '' ? " — {$detail}" : '') . "\n";
}

/** @return array{status:int, body:mixed, raw:string, headers:array<string,string>} */
function get(string $path): array
{
    global $api;
    $headers = [];
    $ch = curl_init($api . $path);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HEADERFUNCTION => static function ($ch, string $line) use (&$headers): int {
            if (str_contains($line, ':')) {
                [$k, $v] = explode(':', $line, 2);
                $headers[strtolower(trim($k))] = trim($v);
            }
            return strlen($line);
        },
    ]);
    $raw = (string) curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return ['status' => $status, 'body' => json_decode($raw, true), 'raw' => $raw, 'headers' => $headers];
}

function runCheck(string $args = ''): array
{
    global $checkScript;
    exec('php ' . escapeshellarg($checkScript) . ' ' . $args . ' 2>&1', $out, $code);
    return ['code' => $code, 'out' => implode("\n", $out)];
}

function hookCalls(): int
{
    global $logDir;
    $f = $logDir . '/hook-calls.log';
    return is_file($f) ? count(array_filter(explode("\n", (string) file_get_contents($f)))) : 0;
}

function clearCache(): void
{
    global $logDir;
    foreach (glob($logDir . '/cache/*') ?: [] as $f) {
        @unlink($f);
    }
}

clearCache();

echo "Catalogue endpoint\n";
$r = get('/v1/catalogue');
$c = $r['body'];
check('GET /v1/catalogue returns 200', $r['status'] === 200 && ($c['ok'] ?? false) === true, $r['raw']);
check('cache miss on first call', ($r['headers']['x-catalogue-cache'] ?? '') === 'miss');
check('cacheable for 60s', ($r['headers']['cache-control'] ?? '') === 'public, max-age=60');
check('contract version 1', ($c['version'] ?? null) === 1);
check('Moodle token never appears in the response', !str_contains($r['raw'], 'test-moodle-token') && !str_contains($r['raw'], 'SECRET'));
check('internal warnings are not exposed', !array_key_exists('warnings', $c));
check('online-only contract: no sessions or locations', !array_key_exists('sessions', $c) && !array_key_exists('locations', $c));

$cats = array_column($c['categories'], null, 'slug');
check('only categories with published courses', array_keys($cats) === ['mining-oil-and-gas', 'leadership-and-management'], implode(',', array_keys($cats)));
check('category slug from idnumber', isset($cats['mining-oil-and-gas']));
check('category slug from name with & decoded', isset($cats['leadership-and-management']) && $cats['leadership-and-management']['name'] === 'Leadership & Management');
check('category description is plain text', ($cats['mining-oil-and-gas']['description'] ?? '') === 'Resources sector courses.');

$courses = array_column($c['courses'], null, 'slug');
check('site course, hidden course and hidden category excluded', count($courses) === 3, implode(',', array_keys($courses)));
$iog = $courses['introduction-to-the-oil-and-gas-industry'] ?? [];
check('slug taken from custom field', $iog !== []);
check('HTML entities decoded in title', ($iog['title'] ?? '') === 'Introduction to the Oil & Gas Industry');
check('moodleId included for booking links', ($iog['moodleId'] ?? 0) === 11);
check('overview paragraphs from summary', ($iog['overview'] ?? []) === ['A clear overview of the oil & gas value chain.', 'Participants learn the language of the industry.']);
check('summary falls back to overview text', str_starts_with($iog['summary'] ?? '', 'A clear overview'));
check('learning outcomes from <li> items', ($iog['learningOutcomes'] ?? []) === ['Describe the value chain', 'Explain how licences work']);
check('course content split into modules', ($iog['modules'] ?? []) === [
    ['heading' => 'The industry at a glance', 'topics' => ['Supply & demand', 'Key organisations']],
    ['heading' => 'Commercial framework', 'topics' => ['Contracts']],
]);
check('audience from <br> lines', ($iog['audience'] ?? []) === ['New starters', 'Support staff in finance and HR']);
check('CPD hours and body', ($iog['cpd'] ?? null) === ['hours' => 21, 'accreditedBy' => 'Example CPD Body']);
check('token-bearing PDF link dropped', !isset($iog['overviewPdfUrl']));
check('trainer slugs normalised', ($iog['trainerSlugs'] ?? []) === ['amara-okafor', 'unknown-trainer']);
check('featured checkbox maps to featured: true', ($iog['featured'] ?? null) === true);

$mpf = $courses['mpf-101'] ?? [];
check('slug falls back to slugified shortname', $mpf !== []);
check('course with no custom fields gets safe defaults', ($mpf['modules'] ?? null) === [] && ($mpf['learningOutcomes'] ?? null) === [] && !isset($mpf['durationLabel']) && !isset($mpf['featured']));
check('long summary truncated to 200 chars', mb_strlen($mpf['summary'] ?? '') <= 200 && str_ends_with($mpf['summary'] ?? '', '…'));

$lhpt = $courses['mpf-101-15'] ?? [];
check('duplicate slug gets the course id appended', $lhpt !== [] && $lhpt['title'] === 'Leading High-Performing Teams');
check('card_summary used when set', ($lhpt['summary'] ?? '') === 'Practical tools to get the best from your team.');
check('public PDF link kept', ($lhpt['overviewPdfUrl'] ?? '') === 'https://www.example.com/lhpt-overview.pdf');

$r = get('/v1/catalogue');
check('second call served from cache', ($r['headers']['x-catalogue-cache'] ?? '') === 'hit');

echo "Moodle failures\n";
touch($logDir . '/moodle-down');
foreach (glob($logDir . '/cache/catalogue.json') ?: [] as $f) {
    touch($f, time() - 3600);
}
$r = get('/v1/catalogue');
check('Moodle down: last good copy served as stale', $r['status'] === 200 && ($r['headers']['x-catalogue-cache'] ?? '') === 'stale' && count($r['body']['courses'] ?? []) === 3);
clearCache();
$r = get('/v1/catalogue');
check('Moodle down and no cache: 502 with generic message', $r['status'] === 502 && ($r['body']['error']['code'] ?? '') === 'catalogue_unavailable');
check('error message does not leak details', !str_contains($r['raw'], '8092') && !str_contains($r['raw'], 'token'));
unlink($logDir . '/moodle-down');

echo "Rebuild trigger (bin/check-catalogue.php)\n";
clearCache();
@unlink($logDir . '/hook-calls.log');
$res = runCheck('--dry-run');
check('dry run reports a change without calling the hook', $res['code'] === 0 && str_contains($res['out'], 'would refresh') && hookCalls() === 0, $res['out']);
check('warnings are printed for staff', str_contains($res['out'], 'warning:') && str_contains($res['out'], 'duplicate'));
$res = runCheck();
check('first run triggers a rebuild', $res['code'] === 0 && str_contains($res['out'], 'Rebuild triggered') && hookCalls() === 1, $res['out']);
check('first run refreshes the API cache', is_file($logDir . '/cache/catalogue.json'));
$res = runCheck();
check('no change: no rebuild', $res['code'] === 0 && str_contains($res['out'], 'No changes') && hookCalls() === 1, $res['out']);

touch($logDir . '/moodle-rename');
touch($logDir . '/hook-fail');
$res = runCheck();
check('course change in Moodle detected; hook failure exits 1', $res['code'] === 1 && str_contains($res['out'], 'retry'), $res['out']);
unlink($logDir . '/hook-fail');
$res = runCheck();
check('failed trigger is retried on the next run', str_contains($res['out'], 'Rebuild triggered') && hookCalls() === 2, $res['out']);
unlink($logDir . '/moodle-rename');

$res = runCheck('--force');
check('--force triggers even without changes', hookCalls() === 3 && str_contains($res['out'], 'Rebuild triggered'), $res['out']);

touch($logDir . '/moodle-down');
$res = runCheck();
check('Moodle down: no rebuild, exits 1', $res['code'] === 1 && hookCalls() === 3, $res['out']);
unlink($logDir . '/moodle-down');

echo "\n{$passed} passed, {$failed} failed\n";
exit($failed === 0 ? 0 : 1);
