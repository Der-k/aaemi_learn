<?php
/**
 * Stand-in for Moodle's REST web service (tests only).
 * Response shapes follow core_course_get_categories and
 * core_course_get_courses_by_field. Errors use Moodle's convention:
 * HTTP 200 with an "exception" object.
 */
declare(strict_types=1);

header('Content-Type: application/json');
$logDir = getenv('TEST_LOG_DIR') ?: sys_get_temp_dir();

if (is_file($logDir . '/moodle-down')) {
    http_response_code(500);
    echo '<html>Internal Server Error</html>';
    exit;
}

$token = $_POST['wstoken'] ?? '';
$function = $_POST['wsfunction'] ?? '';
file_put_contents($logDir . '/moodle-calls.log', $function . PHP_EOL, FILE_APPEND);

if ($token !== 'test-moodle-token') {
    echo json_encode(['exception' => 'moodle_exception', 'errorcode' => 'invalidtoken', 'message' => 'Invalid token - token not found']);
    exit;
}

$cf = static fn (string $shortname, string $type, string $raw, ?string $value = null): array => [
    'name' => ucfirst(str_replace('_', ' ', $shortname)),
    'shortname' => $shortname,
    'type' => $type,
    'valueraw' => $raw,
    'value' => $value ?? $raw,
];

$course = static fn (int $id, string $fullname, string $shortname, int $categoryid, int $visible, string $summary, array $customfields, string $format = 'topics'): array => [
    'id' => $id,
    'fullname' => $fullname,
    'displayname' => $fullname,
    'shortname' => $shortname,
    'categoryid' => $categoryid,
    'categoryname' => 'x',
    'sortorder' => 10000 + $id,
    'summary' => $summary,
    'summaryformat' => 1,
    'summaryfiles' => [],
    'overviewfiles' => [],
    'contacts' => [],
    'enrollmentmethods' => ['self'],
    'customfields' => $customfields,
    'idnumber' => '',
    'format' => $format,
    'startdate' => 1767225600,
    'enddate' => 0,
    'visible' => $visible,
    'timecreated' => 1767225600,
    'timemodified' => 1767225600,
];

switch ($function) {
    case 'core_course_get_categories':
        echo json_encode([
            ['id' => 1, 'name' => 'Miscellaneous', 'idnumber' => '', 'description' => '', 'descriptionformat' => 1, 'parent' => 0, 'sortorder' => 10000, 'coursecount' => 0, 'visible' => 1, 'visibleold' => 1, 'timemodified' => 0, 'depth' => 1, 'path' => '/1', 'theme' => ''],
            ['id' => 3, 'name' => 'Mining, Oil and Gas', 'idnumber' => 'mining-oil-and-gas', 'description' => '<p>Resources sector courses.</p>', 'descriptionformat' => 1, 'parent' => 0, 'sortorder' => 20000, 'coursecount' => 3, 'visible' => 1, 'visibleold' => 1, 'timemodified' => 0, 'depth' => 1, 'path' => '/3', 'theme' => ''],
            ['id' => 5, 'name' => 'Leadership &amp; Management', 'idnumber' => '', 'description' => '', 'descriptionformat' => 1, 'parent' => 0, 'sortorder' => 30000, 'coursecount' => 1, 'visible' => 1, 'visibleold' => 1, 'timemodified' => 0, 'depth' => 1, 'path' => '/5', 'theme' => ''],
            ['id' => 99, 'name' => 'Staff only', 'idnumber' => 'staff', 'description' => '', 'descriptionformat' => 1, 'parent' => 0, 'sortorder' => 40000, 'coursecount' => 1, 'visible' => 0, 'visibleold' => 0, 'timemodified' => 0, 'depth' => 1, 'path' => '/99', 'theme' => ''],
        ]);
        break;

    case 'core_course_get_courses_by_field':
        $title = is_file($logDir . '/moodle-rename') ? 'Introduction to the Oil &amp; Gas Industry (2027 edition)' : 'Introduction to the Oil &amp; Gas Industry';
        echo json_encode(['courses' => [
            $course(1, 'AAEMI Moodle', 'AAEMI', 0, 1, '', [], 'site'),
            $course(11, $title, 'IOG-101', 3, 1, '<p>A clear overview of the oil &amp; gas value chain.</p><p>Participants learn the language of the industry.</p>', [
                $cf('slug', 'text', 'introduction-to-the-oil-and-gas-industry'),
                $cf('duration_label', 'text', 'Approx. 12 hours'),
                $cf('cpd_hours', 'text', '21'),
                $cf('cpd_accredited_by', 'text', 'Example CPD Body'),
                $cf('learning_outcomes', 'textarea', '<ul><li>Describe the value chain</li><li>Explain how licences work</li></ul>'),
                $cf('course_content', 'textarea', '<p>## The industry at a glance</p><p>Supply &amp; demand</p><p>Key organisations</p><p>## Commercial framework</p><p>Contracts</p>'),
                $cf('audience', 'textarea', '<p>New starters<br>Support staff in finance and HR</p>'),
                $cf('overview_pdf_url', 'text', 'https://aaemi.com.au/moodle/webservice/pluginfile.php/1/overview.pdf?token=SECRET'),
                $cf('trainer_slugs', 'text', 'amara-okafor, Unknown Trainer'),
                $cf('featured', 'checkbox', '1', 'Yes'),
            ]),
            $course(12, 'Mine Planning Fundamentals', 'MPF-101', 3, 1, '<p>Core principles of open-pit and underground mine planning, from the resource model to a practical production schedule that operations teams can actually follow day to day, with worked examples throughout.</p>', []),
            $course(13, 'Draft course (hidden)', 'DRAFT', 3, 0, '<p>Not ready.</p>', []),
            $course(14, 'Staff induction', 'STAFF', 99, 1, '<p>Internal.</p>', []),
            $course(15, 'Leading High-Performing Teams', 'LHPT', 5, 1, '<p>Build trust and set direction.</p>', [
                $cf('slug', 'text', 'mpf-101'),
                $cf('card_summary', 'text', 'Practical tools to get the best from your team.'),
                $cf('overview_pdf_url', 'text', 'https://www.example.com/lhpt-overview.pdf'),
            ]),
        ], 'warnings' => []]);
        break;

    default:
        echo json_encode(['exception' => 'invalid_parameter_exception', 'errorcode' => 'invalidrecord', 'message' => 'Can not find data record in database table external_functions.']);
}
