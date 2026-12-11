<?php
declare(strict_types=1);

namespace Aaemi\Api\Catalogue;

/** Turns Moodle HTML (summaries, textarea custom fields) into plain text lines. */
final class Text
{
    /** HTML to non-empty plain-text lines. Block tags and <br> become line breaks; bullets are removed. */
    public static function lines(string $html): array
    {
        $html = str_replace(["\r\n", "\r"], "\n", $html);
        $html = preg_replace('~<\s*br\s*/?>~i', "\n", $html) ?? '';
        $html = preg_replace('~</\s*(p|div|li|h[1-6]|tr|blockquote|ul|ol)\s*>~i', "\n", $html) ?? '';
        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = str_replace("\u{00A0}", ' ', $text);

        $lines = [];
        foreach (explode("\n", $text) as $line) {
            $line = trim(preg_replace('/\s+/u', ' ', $line) ?? '');
            $line = trim(preg_replace('/^(?:[-*•·▪◦]|\d+[.)])\s+/u', '', $line) ?? '');
            if ($line !== '') {
                $lines[] = $line;
            }
        }
        return $lines;
    }

    /** Plain single-line text (titles, text custom fields). */
    public static function plain(string $value): string
    {
        return implode(' ', self::lines($value));
    }

    /** Shortens to at most $max characters on a word boundary, adding an ellipsis. */
    public static function truncate(string $text, int $max = 200): string
    {
        if (mb_strlen($text) <= $max) {
            return $text;
        }
        $cut = mb_substr($text, 0, $max - 1);
        $space = mb_strrpos($cut, ' ');
        if ($space !== false && $space > $max * 0.6) {
            $cut = mb_substr($cut, 0, $space);
        }
        return rtrim($cut, " ,;:.-") . '…';
    }

    public static function slugify(string $value): string
    {
        $value = mb_strtolower(trim($value));
        $ascii = function_exists('iconv') ? @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value) : false;
        $value = $ascii !== false ? $ascii : $value;
        $value = preg_replace('/&/', ' and ', $value) ?? '';
        $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
        return trim($value, '-');
    }

    public static function isSlug(string $value): bool
    {
        return (bool) preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $value);
    }
}
