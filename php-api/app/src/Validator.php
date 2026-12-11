<?php
declare(strict_types=1);

namespace Aaemi\Api;

use Aaemi\Api\Http\HttpError;

/**
 * Collects field errors while cleaning input. Rules mirror the frontend
 * (lib/utils/validation.ts) so users see the same messages either way.
 */
final class Validator
{
    /** @var array<string, string> */
    private array $errors = [];

    /** @param array<string, mixed> $data */
    public function __construct(private readonly array $data)
    {
    }

    public function text(string $field, string $message, int $maxLength, bool $required = true, bool $multiline = false): ?string
    {
        $value = $this->data[$field] ?? null;
        if ($value !== null && !is_string($value)) {
            $this->errors[$field] = $message;
            return null;
        }
        $clean = self::clean((string) $value, $multiline);
        if ($clean === '') {
            if ($required) {
                $this->errors[$field] = $message;
            }
            return null;
        }
        if (mb_strlen($clean) > $maxLength) {
            $this->errors[$field] = "Please keep this under {$maxLength} characters.";
            return null;
        }
        return $clean;
    }

    public function email(string $field): ?string
    {
        $value = $this->text($field, 'Enter a valid email address, like name@example.com.', 254);
        if ($value === null) {
            return null;
        }
        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field] = 'Enter a valid email address, like name@example.com.';
            return null;
        }
        return strtolower($value);
    }

    public function phone(string $field): ?string
    {
        $message = 'Enter a valid phone number, including the country code if outside Australia.';
        $value = $this->text($field, $message, 40);
        if ($value === null) {
            return null;
        }
        $digits = preg_replace('/\D/', '', $value) ?? '';
        if (!preg_match('/^[+\d][\d\s\-()]*$/', $value) || strlen($digits) < 8 || strlen($digits) > 20) {
            $this->errors[$field] = $message;
            return null;
        }
        return $value;
    }

    public function mustBeTrue(string $field, string $message): void
    {
        if (($this->data[$field] ?? null) !== true) {
            $this->errors[$field] = $message;
        }
    }

    public function throwIfInvalid(): void
    {
        if ($this->errors !== []) {
            throw new HttpError(422, 'validation_failed', 'Please check the highlighted fields.', $this->errors);
        }
    }

    /** Removes control characters (and newlines unless multiline) and trims. */
    private static function clean(string $value, bool $multiline): string
    {
        $value = str_replace("\r\n", "\n", $value);
        $pattern = $multiline ? '/[\x00-\x09\x0B-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u';
        return trim(preg_replace($pattern, '', $value) ?? '');
    }
}
