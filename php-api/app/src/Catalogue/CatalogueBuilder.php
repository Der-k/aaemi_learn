<?php
declare(strict_types=1);

namespace Aaemi\Api\Catalogue;

use Aaemi\Api\Config;
use Aaemi\Api\Logger;
use Aaemi\Api\Moodle\MoodleClient;

/**
 * Builds the public catalogue (contract version 1) from Moodle.
 *
 * Moodle provides categories and courses; course detail comes from course
 * custom fields (see CUSTOM FIELDS below). All courses are online and
 * self-paced, so there are no dates or locations.
 *
 * Only public course information is ever returned.
 */
final class CatalogueBuilder
{
    public const VERSION = 1;

    /**
     * CUSTOM FIELDS — create these in Moodle (Site administration > Courses >
     * Course custom fields), all with visibility "Everyone".
     */
    public const FIELDS = [
        'slug' => 'slug',                                   // Short text. Stable URL slug, e.g. "mine-planning-fundamentals"
        'card_summary' => 'card_summary',                   // Short text. Optional one-line summary for course cards
        'duration_label' => 'duration_label',               // Short text: typical study time, e.g. "Approx. 12 hours"
        'cpd_hours' => 'cpd_hours',                         // Short text, number, e.g. "21"
        'cpd_accredited_by' => 'cpd_accredited_by',         // Short text, optional
        'learning_outcomes' => 'learning_outcomes',         // Text area: one outcome per line or bullet
        'course_content' => 'course_content',               // Text area: "## Heading" lines, topics underneath
        'audience' => 'audience',                           // Text area: one audience per line or bullet
        'overview_pdf_url' => 'overview_pdf_url',           // Short text: public https:// link to a PDF
        'trainer_slugs' => 'trainer_slugs',                 // Short text: comma-separated trainer slugs from the website
        'featured' => 'featured',                           // Checkbox: show on the home page "Featured courses"
    ];

    /** @var list<string> */
    private array $warnings = [];

    public function __construct(
        private readonly Config $config,
        private readonly MoodleClient $moodle,
        private readonly Logger $logger,
    ) {
    }

    /** @return array<string, mixed> */
    public function build(): array
    {
        $this->warnings = [];

        $categories = $this->categories();
        $courses = $this->courses($categories);

        // Only publish categories that contain at least one course.
        $used = array_flip(array_map(static fn (array $c) => $c['categorySlug'], $courses));
        $categories = array_values(array_filter($categories, static fn (array $c) => isset($used[$c['slug']])));

        if ($this->warnings !== []) {
            $this->logger->info('Catalogue built with warnings', ['count' => count($this->warnings), 'first' => $this->warnings[0]]);
        }

        return [
            'version' => self::VERSION,
            'generatedAt' => gmdate('c'),
            'categories' => array_map(static function (array $c): array {
                unset($c['moodleId']);
                return $c;
            }, $categories),
            'courses' => array_values($courses),
            // Internal only: CatalogueController strips this before responding.
            'warnings' => $this->warnings,
        ];
    }

    /** Stable hash of the content (ignores generatedAt), used to detect changes. */
    public static function contentHash(array $catalogue): string
    {
        unset($catalogue['generatedAt'], $catalogue['warnings']);
        return hash('sha256', json_encode($catalogue, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    }

    /** @return list<array<string, mixed>> */
    private function categories(): array
    {
        $raw = $this->moodle->call('core_course_get_categories', ['addsubcategories' => 0]);
        $only = array_map('intval', (array) $this->config->get('moodle.category_ids', []));

        $out = [];
        $seen = [];
        foreach ((array) $raw as $cat) {
            if (!is_array($cat) || (int) ($cat['visible'] ?? 1) !== 1) {
                continue;
            }
            $id = (int) $cat['id'];
            if ($only !== [] && !in_array($id, $only, true)) {
                continue;
            }
            $name = Text::plain((string) ($cat['name'] ?? ''));
            $idnumber = trim((string) ($cat['idnumber'] ?? ''));
            $slug = Text::isSlug($idnumber) ? $idnumber : Text::slugify($name);
            if ($slug === '' || isset($seen[$slug])) {
                $slug = ($slug === '' ? 'category' : $slug) . '-' . $id;
            }
            $seen[$slug] = true;

            $description = Text::plain((string) ($cat['description'] ?? ''));
            $out[] = array_filter([
                'moodleId' => $id,
                'slug' => $slug,
                'name' => $name,
                'description' => $description !== '' ? Text::truncate($description, 300) : null,
                'sortOrder' => (int) ($cat['sortorder'] ?? 0),
            ], static fn ($v) => $v !== null);
        }
        usort($out, static fn (array $a, array $b) => $a['sortOrder'] <=> $b['sortOrder']);
        return $out;
    }

    /**
     * @param list<array<string, mixed>> $categories
     * @return array<int, array<string, mixed>> keyed by Moodle course id
     */
    private function courses(array $categories): array
    {
        $byCategoryId = [];
        foreach ($categories as $c) {
            $byCategoryId[$c['moodleId']] = $c['slug'];
        }

        $raw = $this->moodle->call('core_course_get_courses_by_field');
        $list = is_array($raw) ? ($raw['courses'] ?? []) : [];

        $out = [];
        $slugs = [];
        foreach ((array) $list as $course) {
            if (!is_array($course)) {
                continue;
            }
            $id = (int) ($course['id'] ?? 0);
            // Skip the site "front page" course, hidden courses and courses outside published categories.
            if ($id <= 1 || ($course['format'] ?? '') === 'site' || (int) ($course['visible'] ?? 0) !== 1) {
                continue;
            }
            $categorySlug = $byCategoryId[(int) ($course['categoryid'] ?? 0)] ?? null;
            if ($categorySlug === null) {
                continue;
            }

            $f = $this->customFields($course);
            $title = Text::plain((string) ($course['fullname'] ?? $course['displayname'] ?? ''));
            if ($title === '') {
                continue;
            }

            $slug = trim($f['slug']['raw'] ?? '');
            if (!Text::isSlug($slug)) {
                if ($slug !== '') {
                    $this->warnings[] = "course {$id}: invalid slug field \"{$slug}\", using shortname";
                }
                $slug = Text::slugify((string) ($course['shortname'] ?? $title));
            }
            if ($slug === '' || isset($slugs[$slug])) {
                $this->warnings[] = "course {$id}: duplicate or empty slug \"{$slug}\", added course id";
                $slug = ($slug === '' ? 'course' : $slug) . '-' . $id;
            }
            $slugs[$slug] = true;

            $overview = Text::lines((string) ($course['summary'] ?? ''));
            $cardSummary = Text::plain($f['card_summary']['raw'] ?? '');
            $summary = $cardSummary !== '' ? $cardSummary : Text::truncate(implode(' ', $overview), 200);

            $cpdHours = (float) str_replace(',', '.', trim($f['cpd_hours']['raw'] ?? ''));
            $cpd = $cpdHours > 0 ? array_filter([
                'hours' => $cpdHours == (int) $cpdHours ? (int) $cpdHours : $cpdHours,
                'accreditedBy' => Text::plain($f['cpd_accredited_by']['raw'] ?? '') ?: null,
            ], static fn ($v) => $v !== null) : null;

            $pdf = trim($f['overview_pdf_url']['raw'] ?? '');
            if ($pdf !== '' && (!preg_match('~^https://~i', $pdf) || str_contains(strtolower($pdf), 'token='))) {
                $this->warnings[] = "course {$id}: overview_pdf_url ignored (must be a public https link)";
                $pdf = '';
            }

            $trainerSlugs = array_values(array_filter(array_map(
                static fn (string $s) => Text::slugify($s),
                explode(',', $f['trainer_slugs']['raw'] ?? ''),
            )));

            $out[$id] = array_filter([
                'moodleId' => $id,
                'slug' => $slug,
                'shortName' => Text::plain((string) ($course['shortname'] ?? '')),
                'title' => $title,
                'categorySlug' => $categorySlug,
                'summary' => $summary,
                'overview' => $overview,
                'durationLabel' => Text::plain($f['duration_label']['raw'] ?? '') ?: null,
                'cpd' => $cpd,
                'learningOutcomes' => Text::lines($f['learning_outcomes']['html'] ?? ''),
                'modules' => $this->modules($f['course_content']['html'] ?? ''),
                'audience' => Text::lines($f['audience']['html'] ?? ''),
                'overviewPdfUrl' => $pdf !== '' ? $pdf : null,
                'trainerSlugs' => $trainerSlugs,
                'featured' => ($f['featured']['raw'] ?? '') === '1' ? true : null,
            ], static fn ($v) => $v !== null);
        }
        return $out;
    }

    /**
     * Custom fields keyed by shortname: raw = stored value, html = formatted value.
     * @return array<string, array{raw: string, html: string}>
     */
    private function customFields(array $course): array
    {
        $out = [];
        foreach ((array) ($course['customfields'] ?? []) as $field) {
            if (!is_array($field) || !isset($field['shortname'])) {
                continue;
            }
            $raw = $field['valueraw'] ?? $field['value'] ?? '';
            $out[(string) $field['shortname']] = [
                'raw' => is_scalar($raw) ? (string) $raw : '',
                'html' => is_scalar($field['value'] ?? null) ? (string) $field['value'] : '',
            ];
        }
        return $out;
    }

    /** "## Heading" lines start a module; other lines are its topics. */
    private function modules(string $html): array
    {
        $modules = [];
        $current = null;
        foreach (Text::lines($html) as $line) {
            if (preg_match('/^#{1,3}\s*(.+)$/u', $line, $m)) {
                if ($current !== null) {
                    $modules[] = $current;
                }
                $current = ['heading' => trim($m[1]), 'topics' => []];
            } else {
                $current ??= ['heading' => 'Course content', 'topics' => []];
                $current['topics'][] = $line;
            }
        }
        if ($current !== null) {
            $modules[] = $current;
        }
        return $modules;
    }
}
