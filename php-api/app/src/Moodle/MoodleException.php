<?php
declare(strict_types=1);

namespace Aaemi\Api\Moodle;

use RuntimeException;

/** A failed Moodle web service call. Messages never include the token. */
final class MoodleException extends RuntimeException
{
    public function __construct(public readonly string $moodleCode, string $message)
    {
        parent::__construct($message);
    }
}
